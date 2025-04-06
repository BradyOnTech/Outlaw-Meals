"""
Nutrition calculation service for Outlaw Meals.
This service calculates nutritional information based on weight and food type using an external API.
"""
import os
import requests
import logging
import json
from decimal import Decimal
from django.conf import settings

logger = logging.getLogger(__name__)

# We'll use the Open Food Facts API for nutritional data
# Open Food Facts is a free, open-source food database with a comprehensive API
# No API key is required, and it's available for commercial use
OPEN_FOOD_FACTS_API_URL = 'https://world.openfoodfacts.org/api/v0'

# Weight conversion factors
WEIGHT_CONVERSIONS = {
    'oz': {
        'g': Decimal('28.3495'),
        'lb': Decimal('0.0625'),
        'kg': Decimal('0.0283495'),
    },
    'g': {
        'oz': Decimal('0.035274'),
        'lb': Decimal('0.00220462'),
        'kg': Decimal('0.001'),
    },
    'lb': {
        'oz': Decimal('16'),
        'g': Decimal('453.592'),
        'kg': Decimal('0.453592'),
    },
    'kg': {
        'oz': Decimal('35.274'),
        'g': Decimal('1000'),
        'lb': Decimal('2.20462'),
    },
    'cup': {
        'oz': Decimal('8'),  # Approximate, depends on the ingredient
        'g': Decimal('240'),  # Approximate, depends on the ingredient
    },
    'tbsp': {
        'oz': Decimal('0.5'),  # Approximate, depends on the ingredient
        'g': Decimal('15'),  # Approximate, depends on the ingredient
    },
    'tsp': {
        'oz': Decimal('0.166667'),  # Approximate, depends on the ingredient
        'g': Decimal('5'),  # Approximate, depends on the ingredient
    },
}

def convert_weight(weight, from_unit, to_unit):
    """
    Convert weight from one unit to another.
    
    Args:
        weight (Decimal): Weight value to convert
        from_unit (str): Unit to convert from (oz, g, lb, kg, cup, tbsp, tsp)
        to_unit (str): Unit to convert to (oz, g, lb, kg)
        
    Returns:
        Decimal: Converted weight value
    """
    if from_unit == to_unit:
        return weight
    
    if from_unit in WEIGHT_CONVERSIONS and to_unit in WEIGHT_CONVERSIONS[from_unit]:
        return weight * WEIGHT_CONVERSIONS[from_unit][to_unit]
    
    # If direct conversion not available, convert to grams first then to target unit
    if from_unit in WEIGHT_CONVERSIONS and 'g' in WEIGHT_CONVERSIONS[from_unit]:
        grams = weight * WEIGHT_CONVERSIONS[from_unit]['g']
        if to_unit in WEIGHT_CONVERSIONS['g']:
            return grams * WEIGHT_CONVERSIONS['g'][to_unit]
    
    # If we can't convert, return original weight and log warning
    logger.warning(f"Could not convert from {from_unit} to {to_unit}")
    return weight

def get_nutrition_data(food_type, weight, weight_unit='oz'):
    """
    Get nutrition data for a food item based on weight using Open Food Facts API.
    
    Args:
        food_type (str): Type of food (e.g., 'chicken breast', 'brown rice')
        weight (Decimal): Weight of the food
        weight_unit (str): Unit of weight measurement (default: 'oz')
        
    Returns:
        dict: Nutritional information including calories, protein, carbs, and fat
    """
    # Convert weight to grams for API call
    weight_in_grams = convert_weight(weight, weight_unit, 'g')
    
    # Search for the food item in Open Food Facts
    try:
        # Clean up the food type for search
        search_term = food_type.lower().strip()
        
        # Search for products matching the food type
        search_url = f"{OPEN_FOOD_FACTS_API_URL}/search"
        search_params = {
            'search_terms': search_term,
            'page_size': 5,  # Get a few results to find the best match
            'json': 1
        }
        
        search_response = requests.get(search_url, params=search_params)
        
        if search_response.status_code != 200:
            logger.error(f"Error searching for food: {search_response.status_code} - {search_response.text}")
            return default_nutrition_values()
        
        search_data = search_response.json()
        products = search_data.get('products', [])
        
        if not products:
            logger.warning(f"No products found for '{food_type}'")
            return default_nutrition_values()
        
        # Find the first product with nutrition data
        product = None
        for p in products:
            if 'nutriments' in p and p.get('product_name'):
                product = p
                break
        
        if not product:
            logger.warning(f"No products with nutrition data found for '{food_type}'")
            return default_nutrition_values()
        
        # Extract nutrition data from the product
        nutriments = product.get('nutriments', {})
        
        # Open Food Facts provides nutrition per 100g by default
        calories = float(nutriments.get('energy-kcal_100g', 0) or nutriments.get('energy_100g', 0) or 0)
        protein = float(nutriments.get('proteins_100g', 0) or 0)
        carbs = float(nutriments.get('carbohydrates_100g', 0) or 0)
        fat = float(nutriments.get('fat_100g', 0) or 0)
        fiber = float(nutriments.get('fiber_100g', 0) or 0)
        sugar = float(nutriments.get('sugars_100g', 0) or 0)
        
        # Calculate based on weight (Open Food Facts data is per 100g)
        weight_factor = weight_in_grams / 100.0
        
        return {
            'calories': int(calories * weight_factor),
            'protein': int(protein * weight_factor),
            'carbs': int(carbs * weight_factor),
            'fat': int(fat * weight_factor),
            'fiber': int(fiber * weight_factor),
            'sugar': int(sugar * weight_factor),
        }
        
    except Exception as e:
        logger.error(f"Exception getting nutrition data: {str(e)}")
        return default_nutrition_values()
    
def default_nutrition_values():
    """Return default nutrition values when API calls fail"""
    return {
        'calories': 0,
        'protein': 0,
        'carbs': 0,
        'fat': 0,
        'fiber': 0,
        'sugar': 0,
    }

def calculate_meal_nutrition(meal):
    """
    Calculate nutrition for a complete meal based on its components.
    
    Args:
        meal: Meal model instance
        
    Returns:
        dict: Aggregated nutritional information
    """
    total_nutrition = {
        'calories': 0,
        'protein': 0,
        'carbs': 0,
        'fat': 0,
        'fiber': 0,
        'sugar': 0,
    }
    
    # Get all customization options for this meal
    for customization in meal.customization_options.all():
        for option in customization.available_options.all():
            if option.is_default:
                # For default options, add their nutrition to the total
                if option.use_auto_calculation and option.food_type:
                    # Calculate nutrition based on weight and food type
                    nutrition = get_nutrition_data(
                        option.food_type, 
                        option.weight, 
                        option.weight_unit
                    )
                    total_nutrition['calories'] += nutrition['calories']
                    total_nutrition['protein'] += nutrition['protein']
                    total_nutrition['carbs'] += nutrition['carbs']
                    total_nutrition['fat'] += nutrition['fat']
                else:
                    # Use manually entered nutrition values
                    total_nutrition['calories'] += option.calories or 0
                    total_nutrition['protein'] += option.protein or 0
                    total_nutrition['carbs'] += option.carbs or 0
                    total_nutrition['fat'] += option.fat or 0
    
    return total_nutrition

def update_customization_option_nutrition(option):
    """
    Update the nutrition information for a customization option based on its weight and food type.
    
    Args:
        option: CustomizationOption model instance
        
    Returns:
        bool: True if update was successful, False otherwise
    """
    if not option.use_auto_calculation or not option.food_type:
        return False
    
    nutrition = get_nutrition_data(option.food_type, option.weight, option.weight_unit)
    
    option.calories = nutrition['calories']
    option.protein = nutrition['protein']
    option.carbs = nutrition['carbs']
    option.fat = nutrition['fat']
    option.save()
    
    return True


def update_meal_base_nutrition(meal_base):
    """
    Update the nutrition information for a meal base based on its weight and food type.
    
    Args:
        meal_base: MealBase model instance
        
    Returns:
        bool: True if update was successful, False otherwise
    """
    if not meal_base.use_auto_calculation or not meal_base.food_type:
        return False
    
    try:
        nutrition = get_nutrition_data(meal_base.food_type, meal_base.weight, meal_base.weight_unit)
        
        # Update the meal base with the calculated nutrition values
        meal_base.calories = nutrition['calories']
        meal_base.protein = nutrition['protein']
        meal_base.carbs = nutrition['carbs']
        meal_base.fat = nutrition['fat']
        meal_base.save()
        
        return True
    except Exception as e:
        logger.error(f"Error updating nutrition for meal base {meal_base.id}: {str(e)}")
        return False
