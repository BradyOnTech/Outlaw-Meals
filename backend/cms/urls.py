from django.urls import path, include
from .api import api_router

urlpatterns = [
    path('api/cms/', api_router.urls),
]
