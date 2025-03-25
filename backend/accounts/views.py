from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import UserProfile, FavoriteMeal, FavoriteMealPlan
from .serializers import UserSerializer, UserProfileSerializer, FavoriteMealSerializer, FavoriteMealPlanSerializer
from meals.models import Meal, MealPlan

User = get_user_model()


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Custom permission to only allow owners of an object to edit it"""
    
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
            
        # Write permissions are only allowed to the owner
        return obj.user == request.user


class UserProfileViewSet(viewsets.ModelViewSet):
    """API endpoint for user profiles"""
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        # Users can only see and edit their own profile
        return UserProfile.objects.filter(user=user)
    
    def get_object(self):
        # Always return the profile of the authenticated user
        return self.request.user.profile


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoint for users"""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        # Users can only see their own user object
        return User.objects.filter(id=user.id)
    
    def get_object(self):
        # Always return the authenticated user
        return self.request.user
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Return the authenticated user's details"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)


class FavoriteMealViewSet(viewsets.ModelViewSet):
    """API endpoint for favorite meals"""
    serializer_class = FavoriteMealSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return FavoriteMeal.objects.filter(user=user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def toggle(self, request):
        """Toggle a meal as favorite/unfavorite"""
        meal_id = request.data.get('meal_id')
        
        if not meal_id:
            return Response(
                {"detail": "meal_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            meal = Meal.objects.get(id=meal_id)
        except Meal.DoesNotExist:
            return Response(
                {"detail": "Meal not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        favorite, created = FavoriteMeal.objects.get_or_create(
            user=request.user,
            meal=meal
        )
        
        if not created:
            # If it already existed, remove it
            favorite.delete()
            return Response(
                {"detail": "Meal removed from favorites"},
                status=status.HTTP_200_OK
            )
        
        serializer = self.get_serializer(favorite)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class FavoriteMealPlanViewSet(viewsets.ModelViewSet):
    """API endpoint for favorite meal plans"""
    serializer_class = FavoriteMealPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return FavoriteMealPlan.objects.filter(user=user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def toggle(self, request):
        """Toggle a meal plan as favorite/unfavorite"""
        meal_plan_id = request.data.get('meal_plan_id')
        
        if not meal_plan_id:
            return Response(
                {"detail": "meal_plan_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            meal_plan = MealPlan.objects.get(id=meal_plan_id)
        except MealPlan.DoesNotExist:
            return Response(
                {"detail": "Meal plan not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        favorite, created = FavoriteMealPlan.objects.get_or_create(
            user=request.user,
            meal_plan=meal_plan
        )
        
        if not created:
            # If it already existed, remove it
            favorite.delete()
            return Response(
                {"detail": "Meal plan removed from favorites"},
                status=status.HTTP_200_OK
            )
        
        serializer = self.get_serializer(favorite)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
