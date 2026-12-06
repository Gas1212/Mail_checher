"""
MongoDB-based user authentication system
All user data stored in MongoDB
"""

from .db import get_db
from datetime import datetime, timedelta
import hashlib
import secrets
import uuid
import jwt
from decouple import config
from django.contrib.auth.hashers import check_password, make_password


def _sha256(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def hash_password(password: str) -> str:
    """Salted, slow hash (PBKDF2). The inner SHA256 let the old hashes be protected without the passwords."""
    return make_password(_sha256(password))


def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    if '$' not in hashed:  # old unsalted SHA256
        return secrets.compare_digest(_sha256(password), hashed)
    return check_password(_sha256(password), hashed)


def generate_tokens(user_id: str) -> dict:
    """Generate JWT access and refresh tokens"""
    secret = config('SECRET_KEY', default='your-secret-key-change-in-production')

    # Access token (15 minutes)
    access_payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(minutes=15),
        'type': 'access'
    }
    access_token = jwt.encode(access_payload, secret, algorithm='HS256')

    # Refresh token (7 days)
    refresh_payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(days=7),
        'type': 'refresh'
    }
    refresh_token = jwt.encode(refresh_payload, secret, algorithm='HS256')

    return {
        'access': access_token,
        'refresh': refresh_token
    }


def verify_token(token: str) -> dict:
    """Verify JWT token and return payload"""
    try:
        secret = config('SECRET_KEY', default='your-secret-key-change-in-production')
        payload = jwt.decode(token, secret, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        raise Exception('Token has expired')
    except jwt.InvalidTokenError:
        raise Exception('Invalid token')


# Monthly credits per plan
PLAN_CREDITS = {'free': 100, 'pro': 10000}


class MongoUserManager:
    """MongoDB user management"""

    def __init__(self):
        self.db = get_db()
        self.users = self.db['users']
        self.profiles = self.db['user_profiles']

        # Create indexes
        self.users.create_index('email', unique=True)
        self.users.create_index('google_id', unique=True, sparse=True)

    def create_user(self, email: str, password: str = None, **kwargs) -> dict:
        """
        Create a new user

        Args:
            email: User email
            password: User password (optional for OAuth)
            **kwargs: Additional user fields (first_name, last_name, etc.)

        Returns:
            Created user document
        """
        # Check if user exists
        if self.users.find_one({'email': email}):
            raise Exception('User with this email already exists')

        user_id = str(uuid.uuid4())

        user_doc = {
            '_id': user_id,
            'email': email,
            'first_name': kwargs.get('first_name', ''),
            'last_name': kwargs.get('last_name', ''),
            'job_title': kwargs.get('job_title', ''),
            'company': kwargs.get('company', ''),
            'industry': kwargs.get('industry', ''),
            'profile_picture': kwargs.get('profile_picture', ''),
            'is_active': True,
            'is_verified': kwargs.get('is_verified', False),
            'date_joined': datetime.utcnow(),
            'last_login': None
        }

        # Only add google_id if it exists
        if kwargs.get('google_id'):
            user_doc['google_id'] = kwargs.get('google_id')

        if password:
            user_doc['password'] = hash_password(password)

        self.users.insert_one(user_doc)

        # Create user profile
        now = datetime.utcnow()
        profile_doc = {
            '_id': str(uuid.uuid4()),
            'user_id': user_id,
            'total_checks': 0,
            'checks_this_month': 0,
            'api_calls': 0,
            'plan_type': 'free',
            'credits_remaining': 100,
            'credits_used': 0,
            'last_credit_reset': now,
            'timezone': 'UTC',
            'language': 'en',
            'notifications_enabled': True,
            'created_at': now,
            'updated_at': now
        }

        self.profiles.insert_one(profile_doc)

        # Remove password from return
        user_doc.pop('password', None)
        return user_doc

    def authenticate(self, email: str, password: str) -> dict:
        """
        Authenticate user with email and password

        Args:
            email: User email
            password: User password

        Returns:
            User document if authenticated

        Raises:
            Exception if authentication fails
        """
        user = self.users.find_one({'email': email})

        if not user:
            raise Exception('Invalid credentials')

        if 'password' not in user:
            raise Exception('Please sign in with Google')

        if not verify_password(password, user['password']):
            raise Exception('Invalid credentials')

        if not user.get('is_active', True):
            raise Exception('Account is disabled')

        # Update last login
        self.users.update_one(
            {'_id': user['_id']},
            {'$set': {'last_login': datetime.utcnow()}}
        )

        # Remove password from return
        user.pop('password', None)
        return user

    def get_user_by_id(self, user_id: str) -> dict:
        """Get user by ID"""
        user = self.users.find_one({'_id': user_id})
        if user:
            user.pop('password', None)
        return user

    def get_user_by_email(self, email: str) -> dict:
        """Get user by email"""
        user = self.users.find_one({'email': email})
        if user:
            user.pop('password', None)
        return user

    def get_user_by_google_id(self, google_id: str) -> dict:
        """Get user by Google ID"""
        user = self.users.find_one({'google_id': google_id})
        if user:
            user.pop('password', None)
        return user

    def update_user(self, user_id: str, **kwargs) -> dict:
        """Update user fields"""
        allowed_fields = ['first_name', 'last_name', 'job_title', 'company', 'industry', 'profile_picture']
        update_data = {k: v for k, v in kwargs.items() if k in allowed_fields}

        if update_data:
            self.users.update_one(
                {'_id': user_id},
                {'$set': update_data}
            )

        return self.get_user_by_id(user_id)

    def link_google_account(self, user_id: str, google_id: str, profile_picture: str = '') -> dict:
        """Link Google account to existing user"""
        self.users.update_one(
            {'_id': user_id},
            {'$set': {
                'google_id': google_id,
                'profile_picture': profile_picture,
                'is_verified': True
            }}
        )
        return self.get_user_by_id(user_id)

    def create_reset_token(self, email: str):
        """Return a one-hour reset token, or None (unknown account, or one sent less than 2 minutes ago)"""
        token = secrets.token_urlsafe(32)
        now = datetime.utcnow()
        result = self.users.update_one(
            {
                'email': email,
                'is_active': {'$ne': False},
                '$or': [
                    {'reset_sent_at': {'$exists': False}},
                    {'reset_sent_at': {'$lt': now - timedelta(minutes=2)}},
                ],
            },
            {'$set': {
                'reset_token_hash': hashlib.sha256(token.encode()).hexdigest(),
                'reset_expires_at': now + timedelta(hours=1),
                'reset_sent_at': now,
            }}
        )
        return token if result.modified_count else None

    def reset_password(self, token: str, password: str) -> bool:
        """Set a new password. The token is removed in the same operation, so it works only once."""
        result = self.users.update_one(
            {
                'reset_token_hash': hashlib.sha256(token.encode()).hexdigest(),
                'reset_expires_at': {'$gt': datetime.utcnow()},
                'is_active': {'$ne': False},
            },
            {
                '$set': {'password': hash_password(password)},
                '$unset': {'reset_token_hash': '', 'reset_expires_at': '', 'reset_sent_at': ''},
            }
        )
        return result.modified_count == 1

    def get_user_profile(self, user_id: str) -> dict:
        """Get user profile"""
        return self.profiles.find_one({'user_id': user_id})

    def update_user_profile(self, user_id: str, **kwargs) -> dict:
        """Update user profile"""
        update_data = kwargs.copy()
        update_data['updated_at'] = datetime.utcnow()

        self.profiles.update_one(
            {'user_id': user_id},
            {'$set': update_data}
        )

        return self.get_user_profile(user_id)

    def increment_checks(self, user_id: str):
        """Increment user check counters"""
        self.profiles.update_one(
            {'user_id': user_id},
            {
                '$inc': {
                    'total_checks': 1,
                    'checks_this_month': 1,
                    'credits_used': 1
                },
                '$set': {'updated_at': datetime.utcnow()}
            }
        )

    def deduct_credits(self, user_id: str, amount: int = 1):
        """Deduct credits from user"""
        self.profiles.update_one(
            {'user_id': user_id},
            {
                '$inc': {'credits_remaining': -amount},
                '$set': {'updated_at': datetime.utcnow()}
            }
        )

    def downgrade_to_free(self, user_id: str):
        """Back to the free plan: free monthly credits at most"""
        profile = self.get_user_profile(user_id) or {}
        self.profiles.update_one(
            {'user_id': user_id},
            {
                '$set': {
                    'plan_type': 'free',
                    'credits_remaining': min(profile.get('credits_remaining', 0), PLAN_CREDITS['free']),
                    'updated_at': datetime.utcnow(),
                },
                '$unset': {'pro_until': ''},
            }
        )

    def reset_monthly_credits(self, user_id: str):
        """Reset credits at the beginning of each month, to the amount of the user's plan"""
        now = datetime.utcnow()
        profile = self.get_user_profile(user_id)

        if not profile:
            return

        # Cancelled subscription whose paid period has ended
        if (profile.get('plan_type') == 'pro' and profile.get('subscription_status') == 'cancelled'
                and profile.get('pro_until') and profile['pro_until'] <= now):
            self.downgrade_to_free(user_id)
            profile = self.get_user_profile(user_id)

        # Get last reset date
        last_reset = profile.get('last_credit_reset', profile.get('created_at', now))

        # Check if it's a new month
        if last_reset.month != now.month or last_reset.year != now.year:
            self.profiles.update_one(
                {'user_id': user_id},
                {
                    '$set': {
                        'credits_remaining': PLAN_CREDITS.get(profile.get('plan_type'), PLAN_CREDITS['free']),
                        'credits_used': 0,
                        'checks_this_month': 0,
                        'last_credit_reset': now,
                        'updated_at': now
                    }
                }
            )

    def check_and_reset_monthly_credits(self, user_id: str) -> dict:
        """Check if credits need to be reset and return profile"""
        self.reset_monthly_credits(user_id)
        return self.get_user_profile(user_id)
