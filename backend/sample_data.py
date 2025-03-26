"""
Script to populate the Outlaw Meal Prep database with sample data.
Run this script with: python manage.py shell < sample_data.py
"""

import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'outlaw_meal_prep.settings')
django.setup()

from django.utils import timezone
from django.utils.text import slugify
from meals.models import (
    MealCategory, DietaryTag, Meal, CustomizationCategory, 
    CustomizationOption, MealBase, MealPlan, MealPlanItem
)
from taggit.models import Tag
from wagtail.models import Page
from cms.models import Testimonial
from django.core.files.images import ImageFile

# Clear existing data
print("Clearing existing data...")
MealCategory.objects.all().delete()
CustomizationCategory.objects.all().delete()
CustomizationOption.objects.all().delete()
MealBase.objects.all().delete()
Meal.objects.all().delete()
MealPlan.objects.all().delete()
Testimonial.objects.all().delete()
Tag.objects.filter(name__in=['gluten-free', 'dairy-free', 'vegan', 'keto', 'paleo']).delete()

# Create meal categories
print("Creating meal categories...")
categories = [
    {
        'name': 'Keto',
        'description': 'Low-carb, high-fat meals perfect for the ketogenic diet.',
        'icon': 'fa-bacon',
        'display_order': 1,
    },
    {
        'name': 'Vegan',
        'description': 'Plant-based meals with no animal products.',
        'icon': 'fa-leaf',
        'display_order': 2,
    },
    {
        'name': 'Low-Carb',
        'description': 'Meals with reduced carbohydrate content.',
        'icon': 'fa-drumstick-bite',
        'display_order': 3,
    },
    {
        'name': 'High-Protein',
        'description': 'Meals packed with protein for muscle building and recovery.',
        'icon': 'fa-dumbbell',
        'display_order': 4,
    },
    {
        'name': 'Family Meals',
        'description': 'Larger portions designed to feed the whole family.',
        'icon': 'fa-users',
        'display_order': 5,
    },
]

for category_data in categories:
    category = MealCategory(
        name=category_data['name'],
        slug=slugify(category_data['name']),
        description=category_data['description'],
        icon=category_data['icon'],
        display_order=category_data['display_order'],
    )
    category.save()
    print(f"Created category: {category.name}")

# Create dietary tags
print("Creating dietary tags...")
dietary_tags = ['gluten-free', 'dairy-free', 'vegan', 'keto', 'paleo']
for tag_name in dietary_tags:
    Tag.objects.get_or_create(name=tag_name, slug=slugify(tag_name))
    print(f"Created tag: {tag_name}")

# Create customization categories
print("Creating customization categories...")
customization_categories = [
    {
        'name': 'Protein',
        'description': 'Choose your protein source',
        'display_order': 1,
    },
    {
        'name': 'Base',
        'description': 'Choose your meal base',
        'display_order': 2,
    },
    {
        'name': 'Toppings',
        'description': 'Add extra toppings to your meal',
        'display_order': 3,
    },
    {
        'name': 'Sauce',
        'description': 'Choose your sauce',
        'display_order': 4,
    },
    {
        'name': 'Sides',
        'description': 'Add a side to your meal',
        'display_order': 5,
    },
]

for category_data in customization_categories:
    category = CustomizationCategory(
        name=category_data['name'],
        slug=slugify(category_data['name']),
        description=category_data['description'],
        display_order=category_data['display_order'],
    )
    category.save()
    print(f"Created customization category: {category.name}")

# Create customization options
print("Creating customization options...")
protein_category = CustomizationCategory.objects.get(name='Protein')
base_category = CustomizationCategory.objects.get(name='Base')
toppings_category = CustomizationCategory.objects.get(name='Toppings')
sauce_category = CustomizationCategory.objects.get(name='Sauce')
sides_category = CustomizationCategory.objects.get(name='Sides')

protein_options = [
    {
        'name': 'Grilled Chicken',
        'description': 'Tender, seasoned grilled chicken breast',
        'price_adjustment': 0.00,
        'calories': 150,
        'protein': 25,
        'carbs': 0,
        'fat': 3,
        'is_default': True,
    },
    {
        'name': 'Steak',
        'description': 'Marinated and grilled flank steak',
        'price_adjustment': 2.50,
        'calories': 200,
        'protein': 26,
        'carbs': 0,
        'fat': 12,
        'is_default': False,
    },
    {
        'name': 'Ground Turkey',
        'description': 'Lean ground turkey with southwestern seasoning',
        'price_adjustment': 0.00,
        'calories': 170,
        'protein': 22,
        'carbs': 0,
        'fat': 8,
        'is_default': False,
    },
    {
        'name': 'Tofu',
        'description': 'Firm tofu marinated and grilled',
        'price_adjustment': 0.00,
        'calories': 120,
        'protein': 14,
        'carbs': 3,
        'fat': 7,
        'is_default': False,
    },
]

for option_data in protein_options:
    option = CustomizationOption(
        name=option_data['name'],
        category=protein_category,
        description=option_data['description'],
        price_adjustment=option_data['price_adjustment'],
        calories=option_data['calories'],
        protein=option_data['protein'],
        carbs=option_data['carbs'],
        fat=option_data['fat'],
        is_default=option_data['is_default'],
    )
    option.save()
    print(f"Created protein option: {option.name}")

base_options = [
    {
        'name': 'Brown Rice',
        'description': 'Whole grain brown rice',
        'price_adjustment': 0.00,
        'calories': 150,
        'protein': 3,
        'carbs': 32,
        'fat': 1,
        'is_default': True,
    },
    {
        'name': 'Quinoa',
        'description': 'Protein-rich ancient grain',
        'price_adjustment': 0.50,
        'calories': 120,
        'protein': 4,
        'carbs': 21,
        'fat': 2,
        'is_default': False,
    },
    {
        'name': 'Cauliflower Rice',
        'description': 'Low-carb rice alternative',
        'price_adjustment': 1.00,
        'calories': 50,
        'protein': 2,
        'carbs': 10,
        'fat': 0,
        'is_default': False,
    },
    {
        'name': 'Mixed Greens',
        'description': 'Fresh mixed greens',
        'price_adjustment': 0.00,
        'calories': 30,
        'protein': 1,
        'carbs': 5,
        'fat': 0,
        'is_default': False,
    },
]

for option_data in base_options:
    option = CustomizationOption(
        name=option_data['name'],
        category=base_category,
        description=option_data['description'],
        price_adjustment=option_data['price_adjustment'],
        calories=option_data['calories'],
        protein=option_data['protein'],
        carbs=option_data['carbs'],
        fat=option_data['fat'],
        is_default=option_data['is_default'],
    )
    option.save()
    print(f"Created base option: {option.name}")

topping_options = [
    {
        'name': 'Avocado',
        'description': 'Fresh sliced avocado',
        'price_adjustment': 1.50,
        'calories': 80,
        'protein': 1,
        'carbs': 4,
        'fat': 8,
        'is_default': False,
    },
    {
        'name': 'Cheese',
        'description': 'Shredded cheddar and monterey jack blend',
        'price_adjustment': 0.75,
        'calories': 110,
        'protein': 7,
        'carbs': 1,
        'fat': 9,
        'is_default': False,
    },
    {
        'name': 'Black Beans',
        'description': 'Seasoned black beans',
        'price_adjustment': 0.50,
        'calories': 120,
        'protein': 7,
        'carbs': 20,
        'fat': 0,
        'is_default': False,
    },
    {
        'name': 'Roasted Vegetables',
        'description': 'Seasonal vegetables roasted with herbs',
        'price_adjustment': 1.00,
        'calories': 70,
        'protein': 2,
        'carbs': 12,
        'fat': 2,
        'is_default': False,
    },
]

for option_data in topping_options:
    option = CustomizationOption(
        name=option_data['name'],
        category=toppings_category,
        description=option_data['description'],
        price_adjustment=option_data['price_adjustment'],
        calories=option_data['calories'],
        protein=option_data['protein'],
        carbs=option_data['carbs'],
        fat=option_data['fat'],
        is_default=option_data['is_default'],
    )
    option.save()
    print(f"Created topping option: {option.name}")

sauce_options = [
    {
        'name': 'Chipotle Ranch',
        'description': 'Smoky and spicy ranch dressing',
        'price_adjustment': 0.00,
        'calories': 120,
        'protein': 0,
        'carbs': 2,
        'fat': 12,
        'is_default': True,
    },
    {
        'name': 'Salsa Verde',
        'description': 'Tangy tomatillo salsa',
        'price_adjustment': 0.00,
        'calories': 25,
        'protein': 0,
        'carbs': 5,
        'fat': 0,
        'is_default': False,
    },
    {
        'name': 'Buffalo',
        'description': 'Classic spicy buffalo sauce',
        'price_adjustment': 0.00,
        'calories': 45,
        'protein': 0,
        'carbs': 1,
        'fat': 4,
        'is_default': False,
    },
    {
        'name': 'Teriyaki',
        'description': 'Sweet and savory teriyaki sauce',
        'price_adjustment': 0.00,
        'calories': 70,
        'protein': 1,
        'carbs': 15,
        'fat': 0,
        'is_default': False,
    },
]

for option_data in sauce_options:
    option = CustomizationOption(
        name=option_data['name'],
        category=sauce_category,
        description=option_data['description'],
        price_adjustment=option_data['price_adjustment'],
        calories=option_data['calories'],
        protein=option_data['protein'],
        carbs=option_data['carbs'],
        fat=option_data['fat'],
        is_default=option_data['is_default'],
    )
    option.save()
    print(f"Created sauce option: {option.name}")

side_options = [
    {
        'name': 'Sweet Potato',
        'description': 'Roasted sweet potato cubes',
        'price_adjustment': 2.00,
        'calories': 150,
        'protein': 2,
        'carbs': 35,
        'fat': 0,
        'is_default': False,
    },
    {
        'name': 'Side Salad',
        'description': 'Fresh mixed greens with vinaigrette',
        'price_adjustment': 2.50,
        'calories': 70,
        'protein': 1,
        'carbs': 8,
        'fat': 4,
        'is_default': False,
    },
    {
        'name': 'Fruit Cup',
        'description': 'Seasonal fresh fruit',
        'price_adjustment': 2.00,
        'calories': 80,
        'protein': 1,
        'carbs': 20,
        'fat': 0,
        'is_default': False,
    },
]

for option_data in side_options:
    option = CustomizationOption(
        name=option_data['name'],
        category=sides_category,
        description=option_data['description'],
        price_adjustment=option_data['price_adjustment'],
        calories=option_data['calories'],
        protein=option_data['protein'],
        carbs=option_data['carbs'],
        fat=option_data['fat'],
        is_default=option_data['is_default'],
    )
    option.save()
    print(f"Created side option: {option.name}")

# Create meal bases
print("Creating meal bases...")
meal_bases = [
    {
        'name': 'Burrito Bowl',
        'description': 'A hearty bowl with your choice of protein, base, and toppings',
        'base_price': 10.99,
    },
    {
        'name': 'Burrito',
        'description': 'A flour tortilla wrapped around your favorite ingredients',
        'base_price': 9.99,
    },
    {
        'name': 'Tacos',
        'description': 'Three soft corn tortillas with your choice of fillings',
        'base_price': 11.99,
    },
    {
        'name': 'Protein Plate',
        'description': 'A simple plate with your protein and two sides',
        'base_price': 12.99,
    },
    {
        'name': 'Salad',
        'description': 'Fresh greens topped with your choice of protein and toppings',
        'base_price': 10.99,
    },
]

for base_data in meal_bases:
    base = MealBase(
        name=base_data['name'],
        slug=slugify(base_data['name']),
        description=base_data['description'],
        base_price=base_data['base_price'],
        is_active=True,
    )
    base.save()
    print(f"Created meal base: {base.name}")

# Create sample meals
print("Creating sample meals...")
keto_category = MealCategory.objects.get(name='Keto')
vegan_category = MealCategory.objects.get(name='Vegan')
low_carb_category = MealCategory.objects.get(name='Low-Carb')
high_protein_category = MealCategory.objects.get(name='High-Protein')
family_category = MealCategory.objects.get(name='Family Meals')

meals = [
    {
        'name': 'Keto Steak Bowl',
        'description': 'Grilled steak with cauliflower rice, avocado, and cheese',
        'ingredients': 'Grass-fed steak, cauliflower rice, avocado, cheddar cheese, bell peppers, onions, cilantro, lime',
        'nutritional_info': 'High in protein and healthy fats, low in carbs',
        'calories': 450,
        'protein': 35,
        'carbs': 10,
        'fat': 30,
        'fiber': 5,
        'sugar': 2,
        'price': 13.99,
        'categories': [keto_category, low_carb_category],
        'tags': ['keto', 'gluten-free'],
        'is_featured': True,
    },
    {
        'name': 'Vegan Buddha Bowl',
        'description': 'Plant-based bowl with tofu, quinoa, and roasted vegetables',
        'ingredients': 'Organic tofu, quinoa, roasted sweet potatoes, broccoli, carrots, tahini dressing, sesame seeds',
        'nutritional_info': 'Rich in plant protein, fiber, and essential nutrients',
        'calories': 380,
        'protein': 18,
        'carbs': 45,
        'fat': 15,
        'fiber': 12,
        'sugar': 8,
        'price': 11.99,
        'categories': [vegan_category],
        'tags': ['vegan', 'gluten-free', 'dairy-free'],
        'is_featured': True,
    },
    {
        'name': 'High-Protein Chicken Bowl',
        'description': 'Grilled chicken with brown rice, black beans, and vegetables',
        'ingredients': 'Grilled chicken breast, brown rice, black beans, bell peppers, onions, corn, cilantro-lime dressing',
        'nutritional_info': 'High in protein and complex carbs for muscle recovery',
        'calories': 520,
        'protein': 42,
        'carbs': 60,
        'fat': 10,
        'fiber': 8,
        'sugar': 4,
        'price': 12.99,
        'categories': [high_protein_category],
        'tags': ['gluten-free'],
        'is_featured': False,
    },
    {
        'name': 'Family Taco Kit',
        'description': 'Build-your-own taco kit for the whole family',
        'ingredients': 'Seasoned ground beef, corn tortillas, lettuce, tomatoes, cheese, sour cream, salsa',
        'nutritional_info': 'Serves 4-6 people',
        'calories': 1800,
        'protein': 120,
        'carbs': 180,
        'fat': 90,
        'fiber': 24,
        'sugar': 15,
        'price': 39.99,
        'categories': [family_category],
        'tags': [],
        'is_featured': True,
    },
    {
        'name': 'Low-Carb Turkey Bowl',
        'description': 'Ground turkey with cauliflower rice and vegetables',
        'ingredients': 'Lean ground turkey, cauliflower rice, zucchini, bell peppers, onions, avocado, lime',
        'nutritional_info': 'Low in carbs, high in protein and vegetables',
        'calories': 380,
        'protein': 30,
        'carbs': 15,
        'fat': 22,
        'fiber': 6,
        'sugar': 5,
        'price': 12.99,
        'categories': [low_carb_category],
        'tags': ['gluten-free', 'dairy-free'],
        'is_featured': False,
    },
]

for meal_data in meals:
    meal = Meal(
        name=meal_data['name'],
        slug=slugify(meal_data['name']),
        description=meal_data['description'],
        ingredients=meal_data['ingredients'],
        nutritional_info=meal_data['nutritional_info'],
        calories=meal_data['calories'],
        protein=meal_data['protein'],
        carbs=meal_data['carbs'],
        fat=meal_data['fat'],
        fiber=meal_data['fiber'],
        sugar=meal_data['sugar'],
        price=meal_data['price'],
        is_featured=meal_data['is_featured'],
        is_active=True,
        preparation_time=15,
        serving_size='1 bowl',
    )
    meal.save()
    
    # Add categories
    for category in meal_data['categories']:
        meal.categories.add(category)
    
    # Add tags
    for tag_name in meal_data['tags']:
        meal.dietary_tags.add(tag_name)
    
    print(f"Created meal: {meal.name}")

# Create a sample meal plan
print("Creating sample meal plan...")
today = timezone.now().date()
next_week = today + timezone.timedelta(days=7)

meal_plan = MealPlan(
    name="This Week's Meal Plan",
    slug="this-weeks-meal-plan",
    description="A balanced selection of meals for the current week",
    start_date=today,
    end_date=next_week,
    is_active=True,
)
meal_plan.save()
print(f"Created meal plan: {meal_plan.name}")

# Create testimonials
print("Creating testimonials...")
testimonials = [
    {
        'name': 'Sarah J.',
        'quote': 'Outlaw Meal Prep has completely changed my meal routine. The food is delicious, and I love the convenience of having healthy meals ready to go!',
    },
    {
        'name': 'Mike T.',
        'quote': 'As someone who works out regularly, the high-protein options are perfect for my lifestyle. Great taste and perfect portions.',
    },
    {
        'name': 'Lisa R.',
        'quote': 'The family meal kits are a lifesaver on busy weeknights. My kids love the food, and I love not having to cook!',
    },
]

for testimonial_data in testimonials:
    testimonial = Testimonial(
        name=testimonial_data['name'],
        quote=testimonial_data['quote'],
    )
    testimonial.save()
    print(f"Created testimonial from: {testimonial.name}")

print("Sample data creation complete!")
