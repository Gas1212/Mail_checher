"""
Pro subscription through Dodo Payments (Merchant of Record).

- POST /api/billing/checkout/  (signed in) -> {"checkout_url"}: Dodo payment page
- POST /api/billing/portal/    (signed in) -> {"url"}: Dodo page to manage or cancel
- POST /api/billing/webhook/   (Dodo only, signed) -> updates the user's plan

The plan lives in the user's profile (collection user_profiles):
plan_type 'free'|'pro', subscription_id, subscription_status, dodo_customer_id, pro_until.
"""
import base64
import hashlib
import hmac
import json
import logging
import time
from datetime import datetime, timezone

import requests
from django.conf import settings
from pymongo.errors import DuplicateKeyError
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .auth_views import IsAuthenticatedMongo
from .mongo_auth import MongoUserManager, PLAN_CREDITS

logger = logging.getLogger(__name__)

# The key says which environment it belongs to: dodo_test_... or dodo_live_...
def _base_url():
    key = settings.DODO_API_KEY
    return 'https://live.dodopayments.com' if key.startswith('dodo_live_') else 'https://test.dodopayments.com'


def _dodo(method, path, **kwargs):
    if not settings.DODO_API_KEY:
        raise RuntimeError('DODO_API_KEY is not configured')
    r = requests.request(
        method, _base_url() + path,
        headers={'Authorization': f'Bearer {settings.DODO_API_KEY}'},
        timeout=20, **kwargs,
    )
    if not r.ok:
        logger.error('Dodo %s %s -> %s %s', method, path, r.status_code, r.text[:500])
        raise RuntimeError(f'Dodo error {r.status_code}')
    return r.json()


def _parse_date(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(str(value).replace('Z', '+00:00')).astimezone(timezone.utc).replace(tzinfo=None)
    except ValueError:
        return None


@api_view(['POST'])
@permission_classes([IsAuthenticatedMongo])
def create_checkout(request):
    manager = MongoUserManager()
    user = manager.get_user_by_id(request.user_id)
    profile = manager.get_user_profile(request.user_id) or {}
    if not user:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    if profile.get('plan_type') == 'pro' and profile.get('subscription_status') == 'active':
        return Response({'error': 'You already have the Pro plan.'}, status=status.HTTP_409_CONFLICT)

    name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()
    customer = ({'customer_id': profile['dodo_customer_id']} if profile.get('dodo_customer_id')
                else {'email': user['email'], 'name': name or user['email'].split('@')[0]})
    try:
        data = _dodo('POST', '/checkouts', json={
            'product_cart': [{'product_id': settings.DODO_PRODUCT_ID, 'quantity': 1}],
            'customer': customer,
            'return_url': f'{settings.APP_URL}/dashboard?checkout=done',
            'cancel_url': f'{settings.APP_URL}/dashboard',
            'metadata': {'user_id': request.user_id},
        })
    except Exception:
        return Response({'error': 'Payment service unavailable. Please try again later.'},
                        status=status.HTTP_503_SERVICE_UNAVAILABLE)
    return Response({'checkout_url': data.get('checkout_url')})


@api_view(['POST'])
@permission_classes([IsAuthenticatedMongo])
def customer_portal(request):
    profile = MongoUserManager().get_user_profile(request.user_id) or {}
    customer_id = profile.get('dodo_customer_id')
    if not customer_id:
        return Response({'error': 'No subscription found for this account.'}, status=status.HTTP_404_NOT_FOUND)
    try:
        data = _dodo('POST', f'/customers/{customer_id}/customer-portal/session',
                     params={'return_url': f'{settings.APP_URL}/dashboard'})
    except Exception:
        return Response({'error': 'Payment service unavailable. Please try again later.'},
                        status=status.HTTP_503_SERVICE_UNAVAILABLE)
    return Response({'url': data.get('link')})


def verify_signature(body: bytes, headers) -> bool:
    """Standard Webhooks: HMAC-SHA256 of "id.timestamp.body", base64, header "v1,<sig> ..."."""
    msg_id = headers.get('webhook-id', '')
    timestamp = headers.get('webhook-timestamp', '')
    signatures = headers.get('webhook-signature', '')
    secret = settings.DODO_WEBHOOK_SECRET
    if not (msg_id and timestamp and signatures and secret):
        return False
    try:
        if abs(time.time() - int(timestamp)) > 300:
            return False
    except ValueError:
        return False
    raw = secret[len('whsec_'):] if secret.startswith('whsec_') else secret
    try:
        key = base64.b64decode(raw, validate=True)
    except ValueError:
        key = raw.encode()
    expected = base64.b64encode(
        hmac.new(key, f'{msg_id}.{timestamp}.'.encode() + body, hashlib.sha256).digest()
    ).decode()
    for part in signatures.split():
        version, _, sig = part.partition(',')
        if version == 'v1' and hmac.compare_digest(sig, expected):
            return True
    return False


ACTIVE_EVENTS = {'subscription.active', 'subscription.renewed', 'subscription.updated',
                 'subscription.plan_changed', 'subscription.unpaused'}
ENDED_EVENTS = {'subscription.expired', 'subscription.failed', 'subscription.on_hold', 'subscription.paused'}


def apply_subscription_event(event_type: str, sub: dict):
    """Update the plan of the user the subscription belongs to. Returns the user_id or None."""
    manager = MongoUserManager()
    user_id = (sub.get('metadata') or {}).get('user_id')
    if not user_id or not manager.get_user_by_id(user_id):
        email = (sub.get('customer') or {}).get('email')
        user = manager.get_user_by_email(email) if email else None
        user_id = user['_id'] if user else None
    if not user_id:
        logger.warning('Dodo %s: no matching user for subscription %s', event_type, sub.get('subscription_id'))
        return None

    now = datetime.utcnow()
    sub_status = sub.get('status', '')
    fields = {
        'subscription_id': sub.get('subscription_id'),
        'subscription_status': sub_status,
        'dodo_customer_id': (sub.get('customer') or {}).get('customer_id'),
        'pro_until': _parse_date(sub.get('next_billing_date')),
        'updated_at': now,
    }
    fields = {k: v for k, v in fields.items() if v is not None}
    profile = manager.get_user_profile(user_id) or {}

    if event_type in ACTIVE_EVENTS and sub_status == 'active':
        fields['plan_type'] = 'pro'
        # New subscription or new paid month: full Pro credits
        if event_type == 'subscription.renewed' or profile.get('plan_type') != 'pro':
            fields.update(credits_remaining=PLAN_CREDITS['pro'], credits_used=0,
                          checks_this_month=0, last_credit_reset=now)
    elif event_type == 'subscription.cancelled' or sub_status == 'cancelled':
        # Paid period still running: Pro until its end (checked in reset_monthly_credits)
        if not (fields.get('pro_until') and fields['pro_until'] > now):
            manager.downgrade_to_free(user_id)
            fields.pop('pro_until', None)
    elif event_type in ENDED_EVENTS or sub_status in ('expired', 'failed', 'on_hold', 'paused'):
        manager.downgrade_to_free(user_id)
        fields.pop('pro_until', None)

    manager.profiles.update_one({'user_id': user_id}, {'$set': fields})
    return user_id


@api_view(['POST'])
@permission_classes([AllowAny])
def webhook(request):
    body = request.body
    if not verify_signature(body, request.headers):
        return Response({'error': 'Invalid signature'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        event = json.loads(body)
    except ValueError:
        return Response({'error': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)
    event_type = event.get('type', '')
    manager = MongoUserManager()
    events = manager.db['billing_events']
    # Dodo retries: handle each event only once
    try:
        events.insert_one({'_id': request.headers.get('webhook-id'), 'type': event_type,
                           'received_at': datetime.utcnow()})
    except DuplicateKeyError:
        return Response({'ok': True, 'duplicate': True})

    try:
        if event_type.startswith('subscription.'):
            user_id = apply_subscription_event(event_type, event.get('data') or {})
            events.update_one({'_id': request.headers.get('webhook-id')}, {'$set': {'user_id': user_id}})
    except Exception:
        # Let Dodo retry later
        events.delete_one({'_id': request.headers.get('webhook-id')})
        logger.exception('Dodo webhook %s failed', event_type)
        return Response({'error': 'Processing failed'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return Response({'ok': True})
