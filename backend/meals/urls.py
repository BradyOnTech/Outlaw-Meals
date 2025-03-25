from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# We'll register viewsets here later

urlpatterns = [
    # Add URL patterns here
]

urlpatterns += router.urls
