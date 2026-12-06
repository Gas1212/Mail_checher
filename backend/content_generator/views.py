from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.throttling import UserRateThrottle
from django.core.cache import cache
from django.utils import timezone
from datetime import timedelta
import hashlib
import jwt
from datetime import datetime
from decouple import config

from .groq_service import GroqService
from email_checker.mongo_auth import MongoUserManager


# Each generation costs 25 credits for signed-in users.
# Visitors without an account get 3 free tries (counted per IP on the server).
AI_TOOL_CREDITS = 25
FREE_TRIES = 3
FREE_TRIES_TOOL = 'content-generator'


class ContentGeneratorThrottle(UserRateThrottle):
    """3 requests per minute for content generation"""
    rate = '3/min'


class ContentGeneratorViewSet(viewsets.ViewSet):
    """
    ViewSet for AI Content Generation using Groq API (ultra-fast)
    Rate limit: 3 requests per minute
    """
    permission_classes = [AllowAny]
    throttle_classes = [ContentGeneratorThrottle]

    def _get_user_from_token(self, request):
        """Extract user from JWT token"""
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header.startswith('Bearer '):
            return None

        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, config('SECRET_KEY'), algorithms=['HS256'])
            user_id = payload.get('user_id')
            if user_id:
                user_manager = MongoUserManager()
                return user_manager.get_user_by_id(user_id)
        except:
            pass
        return None

    def _consume_credits(self, user):
        """Take AI_TOOL_CREDITS from the user in one atomic step. False if the balance is too low."""
        user_manager = MongoUserManager()
        user_manager.check_and_reset_monthly_credits(user['_id'])
        result = user_manager.profiles.update_one(
            {'user_id': user['_id'], 'credits_remaining': {'$gte': AI_TOOL_CREDITS}},
            {
                '$inc': {'credits_remaining': -AI_TOOL_CREDITS, 'credits_used': AI_TOOL_CREDITS},
                '$set': {'updated_at': datetime.utcnow()},
            },
        )
        return result.modified_count == 1

    def _refund_credits(self, user):
        """Give the credits back when the generation failed"""
        MongoUserManager().profiles.update_one(
            {'user_id': user['_id']},
            {'$inc': {'credits_remaining': AI_TOOL_CREDITS, 'credits_used': -AI_TOOL_CREDITS}},
        )

    def _visitor_key(self, request):
        """Anonymous visitor id: hashed IP, so no raw IP is stored"""
        forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
        ip = forwarded.split(',')[0].strip() if forwarded else request.META.get('REMOTE_ADDR', '')
        digest = hashlib.sha256((config('SECRET_KEY') + ip).encode()).hexdigest()
        return f'{FREE_TRIES_TOOL}:{digest}'

    def _free_tries_used(self, key):
        doc = MongoUserManager().db['free_trials'].find_one({'_id': key})
        return doc.get('count', 0) if doc else 0

    def _record_free_try(self, key):
        MongoUserManager().db['free_trials'].update_one(
            {'_id': key},
            {'$inc': {'count': 1}, '$set': {'last_used': datetime.utcnow()}},
            upsert=True,
        )

    @action(detail=False, methods=['post'], url_path='generate')
    def generate_content(self, request):
        """
        Generate content using Groq AI

        POST /api/content-generator/generate/
        Headers: Authorization: Bearer <token> (required for authenticated users)

        Body:
        {
            "content_type": "product-title",  // required
            "product_name": "Email Validator", // required for most types
            "product_features": "Real-time validation...", // optional
            "target_audience": "Digital marketers", // optional
            "tone": "professional", // optional: professional|casual|enthusiastic|formal
            "language": "en", // optional: en|fr
            "additional_context": "..." // optional
        }

        Response:
        {
            "success": true,
            "content": "Generated content here...",
            "model": "llama-3.1-8b-instant",
            "metadata": {
                "content_type": "product-title",
                "tone": "professional",
                "language": "en",
                "character_count": 45
            }
        }
        """
        charged_user = None
        try:
            user = self._get_user_from_token(request)
            visitor_key = None

            # Validate required fields
            content_type = request.data.get('content_type')
            if not content_type:
                return Response(
                    {
                        'success': False,
                        'error': 'content_type is required'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Valid content types
            valid_content_types = [
                'product-title',
                'meta-description',
                'product-description',
                'linkedin-post',
                'facebook-post',
                'instagram-post',
                'tiktok-post',
                'email-subject',
                'email-body',
            ]

            if content_type not in valid_content_types:
                return Response(
                    {
                        'success': False,
                        'error': f'Invalid content_type. Must be one of: {", ".join(valid_content_types)}'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Validate product_name (required for most content types)
            product_name = request.data.get('product_name')
            if not product_name and content_type != 'email-body':
                return Response(
                    {
                        'success': False,
                        'error': 'product_name is required for this content type'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Get optional parameters
            product_features = request.data.get('product_features')
            target_audience = request.data.get('target_audience')
            tone = request.data.get('tone', 'professional')
            language = request.data.get('language', 'en')
            additional_context = request.data.get('additional_context')

            # Validate tone
            valid_tones = ['professional', 'casual', 'enthusiastic', 'formal']
            if tone not in valid_tones:
                tone = 'professional'

            # Validate language
            valid_languages = ['en', 'fr']
            if language not in valid_languages:
                language = 'en'

            # Pay for the generation: 25 credits, or one of the 3 free tries
            if user:
                if not self._consume_credits(user):
                    return Response(
                        {
                            'success': False,
                            'code': 'insufficient_credits',
                            'error': f'Not enough credits. Each generation uses {AI_TOOL_CREDITS} credits. Your credits reset next month.'
                        },
                        status=status.HTTP_402_PAYMENT_REQUIRED
                    )
                charged_user = user
            else:
                visitor_key = self._visitor_key(request)
                if self._free_tries_used(visitor_key) >= FREE_TRIES:
                    return Response(
                        {
                            'success': False,
                            'code': 'free_tries_used',
                            'error': f'You have used your {FREE_TRIES} free tries. Sign in to continue: each generation uses {AI_TOOL_CREDITS} credits.'
                        },
                        status=status.HTTP_402_PAYMENT_REQUIRED
                    )

            # Initialize Groq service
            try:
                content_service = GroqService()
            except ValueError as e:
                if charged_user:
                    self._refund_credits(charged_user)
                    charged_user = None
                return Response(
                    {
                        'success': False,
                        'error': 'Groq API not configured'
                    },
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # Generate content using Groq
            result = content_service.generate_content(
                content_type=content_type,
                product_name=product_name,
                product_features=product_features,
                target_audience=target_audience,
                tone=tone,
                language=language,
                additional_context=additional_context
            )

            if not result['success']:
                if charged_user:
                    self._refund_credits(charged_user)
                    charged_user = None
                return Response(
                    {
                        'success': False,
                        'error': result.get('error', 'Failed to generate content')
                    },
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            if visitor_key:
                self._record_free_try(visitor_key)

            # Return successful response
            response_data = {
                'success': True,
                'credits_used': AI_TOOL_CREDITS if charged_user else 0,
                'free_tries_left': max(0, FREE_TRIES - self._free_tries_used(visitor_key)) if visitor_key else None,
                'content': result['content'],
                'model': result['model'],
                'provider': 'groq',
                'metadata': {
                    'content_type': content_type,
                    'tone': tone,
                    'language': language,
                    'character_count': len(result['content'])
                }
            }

            return Response(
                response_data,
                status=status.HTTP_200_OK
            )

        except Exception as e:
            if charged_user:
                self._refund_credits(charged_user)
            return Response(
                {
                    'success': False,
                    'error': str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'], url_path='types')
    def get_content_types(self, request):
        """
        Get list of available content types

        GET /api/content-generator/types/

        Response:
        {
            "content_types": [
                {
                    "id": "product-title",
                    "name": "Product Title",
                    "description": "SEO-optimized product title (max 60 chars)"
                },
                ...
            ]
        }
        """
        content_types = [
            {
                'id': 'product-title',
                'name': 'Product Title',
                'description': 'SEO-optimized product title (max 60 characters)',
                'category': 'product'
            },
            {
                'id': 'meta-description',
                'name': 'Meta Description',
                'description': 'Meta description for SEO (150-160 characters)',
                'category': 'product'
            },
            {
                'id': 'product-description',
                'name': 'Product Description',
                'description': 'Detailed product description (150-200 words)',
                'category': 'product'
            },
            {
                'id': 'linkedin-post',
                'name': 'LinkedIn Post',
                'description': 'Professional LinkedIn post with hashtags',
                'category': 'social'
            },
            {
                'id': 'facebook-post',
                'name': 'Facebook Post',
                'description': 'Engaging Facebook post',
                'category': 'social'
            },
            {
                'id': 'instagram-post',
                'name': 'Instagram Post',
                'description': 'Instagram caption with emojis and hashtags',
                'category': 'social'
            },
            {
                'id': 'tiktok-post',
                'name': 'TikTok Post',
                'description': 'TikTok video caption with trending hashtags',
                'category': 'social'
            },
            {
                'id': 'email-subject',
                'name': 'Email Subject',
                'description': 'Email subject line (max 50 characters)',
                'category': 'email'
            },
            {
                'id': 'email-body',
                'name': 'Email Body',
                'description': 'Email body content (150-200 words)',
                'category': 'email'
            },
        ]

        return Response({
            'content_types': content_types,
            'tones': ['professional', 'casual', 'enthusiastic', 'formal'],
            'languages': ['en', 'fr']
        })
