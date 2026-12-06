from django.urls import path
from . import views

urlpatterns = [
    path('subject-ideas/', views.subject_ideas, name='subject_ideas'),
]
