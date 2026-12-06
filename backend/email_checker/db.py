from pymongo import MongoClient
from django.conf import settings
from datetime import datetime

# MongoDB client singleton
_client = None
_db = None
_collection = None


def get_mongo_client():
    """Get or create MongoDB client"""
    global _client, _db, _collection

    if _client is None:
        _client = MongoClient(settings.MONGODB_URI)
        _db = _client[settings.MONGODB_NAME]
        _collection = _db[settings.MONGODB_COLLECTION]

    return _client, _db, _collection


def get_db():
    """Get MongoDB database instance"""
    _, db, _ = get_mongo_client()
    return db


def save_validation(validation_result):
    """Save what the statistics need. The checked email and visitor IP are never stored."""
    _, _, collection = get_mongo_client()

    document = {
        'is_valid_syntax': validation_result['is_valid_syntax'],
        'is_valid_dns': validation_result['is_valid_dns'],
        'is_valid_smtp': validation_result['is_valid_smtp'],
        'is_disposable': validation_result['is_disposable'],
        'created_at': datetime.utcnow()
    }

    collection.insert_one(document)
    return document


def get_validation_stats():
    """Get validation statistics from MongoDB"""
    _, _, collection = get_mongo_client()

    total = collection.count_documents({})
    valid = collection.count_documents({
        'is_valid_syntax': True,
        'is_valid_dns': True
    })
    disposable = collection.count_documents({'is_disposable': True})

    return {
        'total_validations': total,
        'valid_emails': valid,
        'invalid_emails': total - valid,
        'success_rate': round((valid / total * 100) if total > 0 else 0, 2)
    }
