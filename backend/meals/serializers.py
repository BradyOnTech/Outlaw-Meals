from rest_framework import serializers
from .models import MealCategory, Meal, MealPlan, MealPlanItem


class MealCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MealCategory
        fields = ['id', 'name', 'slug', 'description']


class MealSerializer(serializers.ModelSerializer):
    categories = MealCategorySerializer(many=True, read_only=True)
    
    class Meta:
        model = Meal
        fields = [
            'id', 'name', 'slug', 'description', 'ingredients', 
            'nutritional_info', 'calories', 'protein', 'carbs', 'fat',
            'price', 'image', 'categories', 'is_active'
        ]


class MealPlanItemSerializer(serializers.ModelSerializer):
    meal = MealSerializer(read_only=True)
    
    class Meta:
        model = MealPlanItem
        fields = ['id', 'meal', 'day_of_week', 'meal_time']


class MealPlanSerializer(serializers.ModelSerializer):
    meal_items = MealPlanItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = MealPlan
        fields = [
            'id', 'name', 'slug', 'description', 
            'start_date', 'end_date', 'is_active', 'meal_items'
        ]
