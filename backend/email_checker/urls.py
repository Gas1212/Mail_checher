from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EmailValidationViewSet
from .tool_views import SecurityToolsViewSet
from .auth_views import AuthViewSet
from .contact import send_contact_email
from . import billing

router = DefaultRouter()
router.register(r'emails', EmailValidationViewSet, basename='email-validation')
router.register(r'tools', SecurityToolsViewSet, basename='security-tools')
router.register(r'auth', AuthViewSet, basename='auth')

urlpatterns = [
    path('', include(router.urls)),
    path('contact/', send_contact_email, name='contact'),
    path('billing/checkout/', billing.create_checkout, name='billing-checkout'),
    path('billing/portal/', billing.customer_portal, name='billing-portal'),
    path('billing/webhook/', billing.webhook, name='billing-webhook'),
]
