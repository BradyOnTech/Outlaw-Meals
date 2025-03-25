from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import UserProfile, FavoriteMeal, FavoriteMealPlan
from meals.serializers import MealSerializer, MealPlanSerializer

User = get_user_model()


class UserProfileSerializer(serializers.ModelSerializer):
    full_address = serializers.ReadOnlyField()
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'phone', 'address_line1', 'address_line2', 'city', 
            'state', 'postal_code', 'full_address', 'delivery_instructions',
            'dietary_preferences', 'receive_promotions', 'receive_order_updates'
        ]


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'profile']
        read_only_fields = ['email']


class FavoriteMealSerializer(serializers.ModelSerializer):
    meal = MealSerializer(read_only=True)
    meal_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        source='meal',
        queryset=MealSerializer.Meta.model.objects.all()
    )
    
    class Meta:
        model = FavoriteMeal
        fields = ['id', 'meal', 'meal_id', 'created_at']
        read_only_fields = ['created_at']


class FavoriteMealPlanSerializer(serializers.ModelSerializer):
    meal_plan = MealPlanSerializer(read_only=True)
    meal_plan_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        source='meal_plan',
        queryset=MealPlanSerializer.Meta.model.objects.all()
    )
    
    class Meta:
        model = FavoriteMealPlan
        fields = ['id', 'meal_plan', 'meal_plan_id', 'created_at']
        read_only_fields = ['created_at']
