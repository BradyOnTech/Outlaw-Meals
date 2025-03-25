from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'payments', views.PaymentViewSet, basename='payment')
router.register(r'refund-requests', views.RefundRequestViewSet, basename='refund-request')

urlpatterns = [
    # Add URL patterns here
]

urlpatterns += router.urls
