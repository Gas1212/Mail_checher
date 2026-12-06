from django.contrib import admin
from django.urls import path, include
from wagtail import urls as wagtail_urls
from wagtail.admin import urls as wagtailadmin_urls

urlpatterns = [
    path('admin/', admin.site.urls),
    path('wagtail-admin/', include(wagtailadmin_urls)),
    path('api/blog/', include('sugesto_blog.urls')),
    path('api/directory/', include('directory.urls')),
    path('api/tts/', include('tts.urls')),
    path('api/translator/', include('translator.urls')),
    path('api/stt/', include('stt.urls')),
    path('api/bgremover/', include('bgremover.urls')),
    path('api/upscaler/', include('upscaler.urls')),
    path('api/marketing/', include('marketing_ai.urls')),
    path('api/', include('email_checker.urls')),
    path('api/', include('seo_tools.urls')),
    path('api/', include('content_generator.urls')),
    path('wagtail/', include(wagtail_urls)),
]
