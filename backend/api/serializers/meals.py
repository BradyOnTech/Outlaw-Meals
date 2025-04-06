"""
Serializers for the meals app models.
"""
from rest_framework import serializers
from taggit.serializers import TaggitSerializer, TagListSerializerField
from meals.models import (
    MealCategory, Meal, CustomizationCategory, 
    CustomizationOption, MealBase, MealPlan, MealPlanItem
)


class MealCategorySerializer(serializers.ModelSerializer):
    """Serializer for the MealCategory model."""
    
    class Meta:
        model = MealCategory
        fields = ['id', 'name', 'slug', 'description', 'icon', 'display_order']


class CustomizationOptionSerializer(serializers.ModelSerializer):
    """Serializer for the CustomizationOption model."""
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = CustomizationOption
        fields = [
            'id', 'name', 'description', 'price_adjustment', 
            'weight', 'weight_unit', 'food_type', 'use_auto_calculation',
            'calories', 'protein', 'carbs', 'fat', 'is_default', 'is_active', 'image'
        ]
    
    def get_image(self, obj):
        """Return the URL of the customization option image."""
        if obj.image:
            return obj.image.url
        return None


class CustomizationCategorySerializer(serializers.ModelSerializer):
    """Serializer for the CustomizationCategory model."""
    options = CustomizationOptionSerializer(many=True, read_only=True, source='customizationoption_set')
    
    class Meta:
        model = CustomizationCategory
        fields = ['id', 'name', 'slug', 'description', 'display_order', 'options']


class MealBaseSerializer(serializers.ModelSerializer):
    """Serializer for the MealBase model."""
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = MealBase
        fields = [
            'id', 'name', 'slug', 'description', 'base_price', 
            'weight', 'weight_unit', 'food_type', 'use_auto_calculation',
            'calories', 'protein', 'carbs', 'fat',
            'is_active', 'image'
        ]
    
    def get_image(self, obj):
        """Return the URL of the meal base image."""
        if obj.image:
            return obj.image.url
        return None


class MealSerializer(TaggitSerializer, serializers.ModelSerializer):
    """Serializer for the Meal model."""
    categories = MealCategorySerializer(many=True, read_only=True)
    dietary_tags = TagListSerializerField()
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Meal
        fields = [
            'id', 'name', 'slug', 'description', 'ingredients', 
            'total_weight', 'weight_unit', 'use_auto_calculation',
            'nutritional_info', 'calories', 'protein', 'carbs', 
            'fat', 'fiber', 'sugar', 'price', 'image_url', 
            'categories', 'dietary_tags', 'is_featured', 'is_active',
            'available_from', 'available_until', 'preparation_time',
            'serving_size'
        ]
    
    def get_image_url(self, obj):
        """Return the URL of the meal image."""
        if obj.image:
            return obj.image.url
        return None


class MealPlanItemSerializer(serializers.ModelSerializer):
    """Serializer for the MealPlanItem model."""
    meal = MealSerializer(read_only=True)
    
    class Meta:
        model = MealPlanItem
        fields = ['id', 'meal', 'day_of_week', 'display_order']


class MealPlanSerializer(serializers.ModelSerializer):
    """Serializer for the MealPlan model."""
    meal_items = MealPlanItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = MealPlan
        fields = [
            'id', 'name', 'slug', 'description', 'start_date', 
            'end_date', 'is_active', 'meal_items'
        ]


class MealDetailSerializer(MealSerializer):
    """Detailed serializer for the Meal model."""
    related_meals = serializers.SerializerMethodField()
    
    class Meta(MealSerializer.Meta):
        fields = MealSerializer.Meta.fields + ['related_meals']
    
    def get_related_meals(self, obj):
        """Return related meals based on categories."""
        # Get meals that share at least one category with this meal
        related = Meal.objects.filter(
            categories__in=obj.categories.all()
        ).exclude(id=obj.id).distinct()[:4]
        
        return MealSerializer(related, many=True, context=self.context).data


class CustomMealSerializer(serializers.Serializer):
    """Serializer for custom meal creation."""
    meal_base = serializers.PrimaryKeyRelatedField(queryset=MealBase.objects.all())
    protein = serializers.PrimaryKeyRelatedField(queryset=CustomizationOption.objects.filter(
        category__name='Protein'), required=False)
    base = serializers.PrimaryKeyRelatedField(queryset=CustomizationOption.objects.filter(
        category__name='Base'), required=False)
    toppings = serializers.PrimaryKeyRelatedField(
        queryset=CustomizationOption.objects.filter(category__name='Toppings'),
        many=True, required=False
    )
    sauce = serializers.PrimaryKeyRelatedField(queryset=CustomizationOption.objects.filter(
        category__name='Sauce'), required=False)
    sides = serializers.PrimaryKeyRelatedField(
        queryset=CustomizationOption.objects.filter(category__name='Sides'),
        many=True, required=False
    )
    quantity = serializers.IntegerField(min_value=1, default=1)
    special_instructions = serializers.CharField(max_length=500, required=False, allow_blank=True)
    
    def validate(self, data):
        """Validate that at least one customization option is selected."""
        if not any([
            data.get('protein'), data.get('base'), 
            data.get('toppings'), data.get('sauce'), data.get('sides')
        ]):
            raise serializers.ValidationError(
                "At least one customization option must be selected."
            )
        return data
    
    def to_representation(self, instance):
        """Custom representation of the custom meal."""
        representation = super().to_representation(instance)
        
        # Add serialized objects for better frontend display
        if instance.get('meal_base'):
            representation['meal_base_obj'] = MealBaseSerializer(instance['meal_base']).data
        
        if instance.get('protein'):
            representation['protein_obj'] = CustomizationOptionSerializer(instance['protein']).data
        
        if instance.get('base'):
            representation['base_obj'] = CustomizationOptionSerializer(instance['base']).data
        
        if instance.get('toppings'):
            representation['toppings_obj'] = CustomizationOptionSerializer(
                instance['toppings'], many=True
            ).data
        
        if instance.get('sauce'):
            representation['sauce_obj'] = CustomizationOptionSerializer(instance['sauce']).data
        
        if instance.get('sides'):
            representation['sides_obj'] = CustomizationOptionSerializer(
                instance['sides'], many=True
            ).data
        
        # Calculate total price
        total_price = instance['meal_base'].base_price
        
        for field in ['protein', 'base', 'sauce']:
            if instance.get(field):
                total_price += instance[field].price_adjustment
        
        for field in ['toppings', 'sides']:
            if instance.get(field):
                for item in instance[field]:
                    total_price += item.price_adjustment
        
        representation['total_price'] = total_price * instance.get('quantity', 1)
        
        return representation
