"""
Authentication views using MongoDB
"""

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import serializers
from rest_framework.throttling import AnonRateThrottle
from django.conf import settings
from django.core.mail import send_mail
from .mongo_auth import MongoUserManager, generate_tokens, verify_token
from datetime import datetime
import logging
import threading
import jwt
from decouple import config

logger = logging.getLogger(__name__)


# Google public keys, kept in memory between requests
google_keys = jwt.PyJWKClient('https://www.googleapis.com/oauth2/v3/certs', timeout=10)


def verify_google_credential(credential):
    """Return the claims of a Google ID token, after checking it was signed by Google for this site"""
    key = google_keys.get_signing_key_from_jwt(credential).key
    claims = jwt.decode(
        credential, key, algorithms=['RS256'], audience=config('GOOGLE_CLIENT_ID'), leeway=30,
        options={'require': ['exp', 'iat', 'iss', 'aud', 'sub']},
    )
    if claims['iss'] not in ('accounts.google.com', 'https://accounts.google.com'):
        raise jwt.InvalidIssuerError('Invalid issuer')
    if not claims.get('email') or claims.get('email_verified') is not True:
        raise jwt.InvalidTokenError('Email not verified by Google')
    return claims


class PasswordResetThrottle(AnonRateThrottle):
    scope = 'password_reset'
    rate = '5/min'


def send_reset_email(email):
    """Runs in a thread, so the response time does not reveal whether the account exists"""
    try:
        token = MongoUserManager().create_reset_token(email)
        if not token:
            return
        # The token is after '#': it is never sent to web servers or analytics referrers
        link = f'{settings.APP_URL}/auth/reset-password#token={token}'
        send_mail(
            subject='Reset your Sugesto password',
            message=(
                'Hello,\n\n'
                'Someone asked to reset the password of your Sugesto account.\n'
                'To choose a new password, open this link (valid for 1 hour):\n\n'
                f'{link}\n\n'
                'If it was not you, ignore this email: your password does not change.\n\n'
                'Sugesto'
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
        )
    except Exception:
        logger.exception('Password reset email failed')


# Serializers
class UserRegistrationSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, min_length=8, write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    job_title = serializers.CharField(required=False, allow_blank=True)
    company = serializers.CharField(required=False, allow_blank=True)
    industry = serializers.CharField(required=False, allow_blank=True)


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)


class GoogleAuthSerializer(serializers.Serializer):
    credential = serializers.CharField(required=True, max_length=5000)


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField(required=True, max_length=200)
    password = serializers.CharField(required=True, min_length=8, write_only=True)


class UserUpdateSerializer(serializers.Serializer):
    first_name = serializers.CharField(required=False)
    last_name = serializers.CharField(required=False)
    job_title = serializers.CharField(required=False)
    company = serializers.CharField(required=False)
    industry = serializers.CharField(required=False)


def serialize_user(user: dict) -> dict:
    """Serialize user document for API response"""
    if not user:
        return None

    return {
        'id': user['_id'],
        'email': user['email'],
        'first_name': user.get('first_name', ''),
        'last_name': user.get('last_name', ''),
        'job_title': user.get('job_title', ''),
        'company': user.get('company', ''),
        'industry': user.get('industry', ''),
        'profile_picture': user.get('profile_picture', ''),
        'is_verified': user.get('is_verified', False),
        'date_joined': user.get('date_joined').isoformat() if user.get('date_joined') else None
    }


def serialize_profile(profile: dict) -> dict:
    """Serialize profile document for API response"""
    if not profile:
        return None

    return {
        'total_checks': profile.get('total_checks', 0),
        'checks_this_month': profile.get('checks_this_month', 0),
        'api_calls': profile.get('api_calls', 0),
        'plan_type': profile.get('plan_type', 'free'),
        'credits_remaining': profile.get('credits_remaining', 0),
        'credits_used': profile.get('credits_used', 0),
        'subscription_status': profile.get('subscription_status'),
        'pro_until': profile['pro_until'].isoformat() if profile.get('pro_until') else None,
        'can_manage_subscription': bool(profile.get('dodo_customer_id')),
    }


# Custom permission for authenticated users
class IsAuthenticatedMongo:
    """
    Custom permission to check MongoDB JWT authentication
    """
    def has_permission(self, request, view):
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')

        if not auth_header.startswith('Bearer '):
            return False

        token = auth_header.split(' ')[1]

        try:
            payload = verify_token(token)
            request.user_id = payload['user_id']
            return True
        except Exception:
            return False


# ViewSet
class AuthViewSet(viewsets.ViewSet):
    """
    Authentication endpoints using MongoDB
    """
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'], url_path='register')
    def register(self, request):
        """
        Register a new user
        POST /api/auth/register/
        """
        serializer = UserRegistrationSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {'error': 'Invalid data', 'details': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data
        user_manager = MongoUserManager()

        try:
            user = user_manager.create_user(
                email=data['email'],
                password=data['password'],
                first_name=data.get('first_name', ''),
                last_name=data.get('last_name', ''),
                job_title=data.get('job_title', ''),
                company=data.get('company', ''),
                industry=data.get('industry', ''),
            )

            tokens = generate_tokens(user['_id'])

            return Response({
                'user': serialize_user(user),
                'tokens': tokens
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        """
        Login user
        POST /api/auth/login/
        """
        serializer = UserLoginSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {'error': 'Invalid data', 'details': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        user_manager = MongoUserManager()

        try:
            user = user_manager.authenticate(email, password)
            tokens = generate_tokens(user['_id'])

            return Response({
                'user': serialize_user(user),
                'tokens': tokens
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_401_UNAUTHORIZED
            )

    @action(detail=False, methods=['post'], url_path='forgot-password', throttle_classes=[PasswordResetThrottle])
    def forgot_password(self, request):
        """
        Send a password reset link. Same answer whether or not the account exists.
        POST /api/auth/forgot-password/
        """
        serializer = ForgotPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'error': 'Invalid email address'}, status=status.HTTP_400_BAD_REQUEST)

        threading.Thread(target=send_reset_email, args=(serializer.validated_data['email'],)).start()
        return Response({'message': 'If an account exists for this email, a reset link has been sent.'})

    @action(detail=False, methods=['post'], url_path='reset-password', throttle_classes=[PasswordResetThrottle])
    def reset_password(self, request):
        """
        Set a new password from a reset link
        POST /api/auth/reset-password/
        """
        serializer = ResetPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'error': 'The password must contain at least 8 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not MongoUserManager().reset_password(**serializer.validated_data):
            return Response(
                {'error': 'This link is invalid or has expired. Please request a new one.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return Response({'message': 'Password changed'})

    @action(detail=False, methods=['post'], url_path='google')
    def google_auth(self, request):
        """
        Google OAuth authentication
        POST /api/auth/google/
        """
        serializer = GoogleAuthSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {'error': 'Invalid data', 'details': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            claims = verify_google_credential(serializer.validated_data['credential'])
        except jwt.PyJWKClientConnectionError:
            logger.exception('Google keys unavailable')
            return Response(
                {'error': 'Google sign-in is temporarily unavailable. Please try again.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        except jwt.PyJWTError as e:
            logger.warning('Google sign-in refused: %s', e)
            return Response(
                {'error': 'Google sign-in could not be verified. Please try again.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Only use data signed by Google, never values sent by the browser
        data = {
            'google_id': claims['sub'],
            'email': claims['email'],
            'first_name': claims.get('given_name', ''),
            'last_name': claims.get('family_name', ''),
            'profile_picture': claims.get('picture', ''),
        }
        user_manager = MongoUserManager()

        try:
            # Check if user exists with this Google ID
            user = user_manager.get_user_by_google_id(data['google_id'])

            if user:
                # Update last login
                user_manager.users.update_one(
                    {'_id': user['_id']},
                    {'$set': {'last_login': datetime.utcnow()}}
                )
            else:
                # Check if user exists with this email
                user = user_manager.get_user_by_email(data['email'])

                if user:
                    # Link Google account to existing user
                    user = user_manager.link_google_account(
                        user['_id'],
                        data['google_id'],
                        data.get('profile_picture', '')
                    )
                else:
                    # Create new user
                    user = user_manager.create_user(
                        email=data['email'],
                        first_name=data.get('first_name', ''),
                        last_name=data.get('last_name', ''),
                        google_id=data['google_id'],
                        profile_picture=data.get('profile_picture', ''),
                        is_verified=True,  # Google accounts are pre-verified
                    )

            tokens = generate_tokens(user['_id'])

            return Response({
                'user': serialize_user(user),
                'tokens': tokens
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=['get'], url_path='me', permission_classes=[IsAuthenticatedMongo])
    def get_current_user(self, request):
        """
        Get current user info
        GET /api/auth/me/
        Requires: Authorization: Bearer <token>
        """
        user_manager = MongoUserManager()

        try:
            user = user_manager.get_user_by_id(request.user_id)

            # Check and reset monthly credits if needed
            profile = user_manager.check_and_reset_monthly_credits(request.user_id)

            if not user:
                return Response(
                    {'error': 'User not found'},
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response({
                'user': serialize_user(user),
                'profile': serialize_profile(profile),
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=['put'], url_path='update-profile', permission_classes=[IsAuthenticatedMongo])
    def update_profile(self, request):
        """
        Update user profile
        PUT /api/auth/update-profile/
        Requires: Authorization: Bearer <token>
        """
        serializer = UserUpdateSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {'error': 'Invalid data', 'details': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_manager = MongoUserManager()

        try:
            user = user_manager.update_user(request.user_id, **serializer.validated_data)

            return Response({
                'user': serialize_user(user),
                'message': 'Profile updated successfully'
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
