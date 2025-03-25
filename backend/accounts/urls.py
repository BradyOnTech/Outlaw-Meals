from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .auth import CustomTokenObtainPairView, GuestTokenView, LogoutView, RegisterView

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'profiles', views.UserProfileViewSet, basename='profile')
router.register(r'favorite-meals', views.FavoriteMealViewSet, basename='favorite-meal')
router.register(r'favorite-meal-plans', views.FavoriteMealPlanViewSet, basename='favorite-meal-plan')

urlpatterns = [
    # Authentication endpoints
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('guest-token/', GuestTokenView.as_view(), name='guest-token'),
    path('logout/', LogoutView.as_view(), name='logout'),
]

urlpatterns += router.urls
