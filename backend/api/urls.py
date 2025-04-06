"""
URL patterns for the API app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from api.views.meals import (
    MealCategoryViewSet, MealViewSet, CustomizationCategoryViewSet,
    CustomizationOptionViewSet, MealBaseViewSet, MealPlanViewSet,
    CustomMealViewSet
)
from api.views.nutrition import (
    food_nutrition, calculate_nutrition, update_customization_option
)

# Create a router for our viewsets
router = DefaultRouter()
router.register(r'meal-categories', MealCategoryViewSet)
router.register(r'meals', MealViewSet)
router.register(r'customization-categories', CustomizationCategoryViewSet)
router.register(r'customization-options', CustomizationOptionViewSet)
router.register(r'meal-bases', MealBaseViewSet)
router.register(r'meal-plans', MealPlanViewSet)
router.register(r'custom-meals', CustomMealViewSet, basename='custom-meals')

# API URL patterns
urlpatterns = [
    path('', include(router.urls)),
    
    # Nutrition endpoints
    path('food-nutrition/', food_nutrition, name='food-nutrition'),
    path('calculate-nutrition/', calculate_nutrition, name='calculate-nutrition'),
    path('customization-options/<int:option_id>/update-weight/', update_customization_option, name='update-customization-option'),
]
