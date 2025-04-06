"""
API views for nutrition calculation.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from meals.models import CustomizationOption, MealBase
from meals.services.nutrition_service import get_nutrition_data, convert_weight, default_nutrition_values, update_meal_base_nutrition


@api_view(['GET'])
def food_nutrition(request):
    """
    Get nutrition information for a food item based on weight and food type.
    
    Query parameters:
    - food_type: Type of food (e.g., 'chicken breast', 'brown rice')
    - weight: Weight of the food
    - weight_unit: Unit of weight measurement (default: 'oz')
    """
    food_type = request.query_params.get('food_type', '')
    weight = request.query_params.get('weight', '0')
    weight_unit = request.query_params.get('weight_unit', 'oz')
    
    try:
        weight = float(weight)
    except ValueError:
        return Response(
            {'error': 'Weight must be a number'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not food_type:
        return Response(
            {'error': 'Food type is required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        nutrition = get_nutrition_data(food_type, weight, weight_unit)
        return Response(nutrition)
    except Exception as e:
        return Response(
            {'error': str(e), 'nutrition': default_nutrition_values()},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def calculate_nutrition(request):
    """
    Calculate nutrition for multiple food items.
    
    Request body:
    {
        "foodItems": [
            {
                "id": 1,
                "weight": 4,
                "weightUnit": "oz",
                "foodType": "chicken breast"
            },
            ...
        ]
    }
    """
    food_items = request.data.get('foodItems', [])
    
    if not food_items:
        return Response(
            {'error': 'Food items are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    total_nutrition = {
        'calories': 0,
        'protein': 0,
        'carbs': 0,
        'fat': 0,
        'fiber': 0,
        'sugar': 0,
    }
    
    for item in food_items:
        food_type = item.get('foodType', '')
        weight = item.get('weight', 0)
        weight_unit = item.get('weightUnit', 'oz')
        
        # Skip items without food type or weight
        if not food_type or not weight:
            continue
        
        try:
            # Get nutrition for this item
            nutrition = get_nutrition_data(food_type, weight, weight_unit)
            
            # Add to total
            total_nutrition['calories'] += nutrition['calories']
            total_nutrition['protein'] += nutrition['protein']
            total_nutrition['carbs'] += nutrition['carbs']
            total_nutrition['fat'] += nutrition['fat']
            
            # Add fiber and sugar if available
            if 'fiber' in nutrition:
                total_nutrition['fiber'] += nutrition.get('fiber', 0)
            if 'sugar' in nutrition:
                total_nutrition['sugar'] += nutrition.get('sugar', 0)
        except Exception as e:
            logger.error(f"Error calculating nutrition for {food_type}: {str(e)}")
    
    return Response(total_nutrition)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_customization_option(request, option_id):
    """
    Update a customization option with new weight and recalculate nutrition.
    Only staff users can update customization options.
    
    Request body:
    {
        "weight": 4,
        "weight_unit": "oz"
    }
    """
    if not request.user.is_staff:
        return Response(
            {'error': 'Only staff users can update customization options'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        option = CustomizationOption.objects.get(pk=option_id)
    except CustomizationOption.DoesNotExist:
        return Response(
            {'error': 'Customization option not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    weight = request.data.get('weight')
    weight_unit = request.data.get('weight_unit')
    
    if weight is not None:
        try:
            option.weight = float(weight)
        except ValueError:
            return Response(
                {'error': 'Weight must be a number'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    if weight_unit:
        option.weight_unit = weight_unit
    
    # Only recalculate nutrition if auto-calculation is enabled and food type is set
    if option.use_auto_calculation and option.food_type:
        nutrition = get_nutrition_data(option.food_type, option.weight, option.weight_unit)
        option.calories = nutrition['calories']
        option.protein = nutrition['protein']
        option.carbs = nutrition['carbs']
        option.fat = nutrition['fat']
    
    option.save()
    
    return Response({
        'id': option.id,
        'name': option.name,
        'weight': option.weight,
        'weight_unit': option.weight_unit,
        'calories': option.calories,
        'protein': option.protein,
        'carbs': option.carbs,
        'fat': option.fat,
    })
