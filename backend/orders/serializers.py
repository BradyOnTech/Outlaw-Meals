from rest_framework import serializers
from .models import Order, OrderItem, OrderModification
from meals.serializers import MealSerializer, MealPlanSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    meal = MealSerializer(read_only=True)
    meal_id = serializers.PrimaryKeyRelatedField(
        write_only=True, 
        source='meal', 
        queryset=MealSerializer.Meta.model.objects.all()
    )
    
    class Meta:
        model = OrderItem
        fields = ['id', 'meal', 'meal_id', 'quantity', 'price', 'total_price']
        read_only_fields = ['total_price']


class OrderModificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderModification
        fields = ['id', 'modification_type', 'description', 'created_at']
        read_only_fields = ['created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    modifications = OrderModificationSerializer(many=True, read_only=True)
    meal_plan = MealPlanSerializer(read_only=True)
    meal_plan_id = serializers.PrimaryKeyRelatedField(
        write_only=True, 
        source='meal_plan', 
        queryset=MealPlanSerializer.Meta.model.objects.all(),
        required=False,
        allow_null=True
    )
    full_name = serializers.ReadOnlyField()
    full_address = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'user', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'address_line1', 'address_line2', 'city', 'state', 
            'postal_code', 'full_address', 'delivery_instructions',
            'meal_plan', 'meal_plan_id', 'status', 'total_amount', 
            'payment_id', 'is_paid', 'delivery_date', 'delivery_time_estimate',
            'items', 'modifications', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'user']
    
    def create(self, validated_data):
        # Extract items data if present
        items_data = self.context.get('items', [])
        
        # Create order
        order = Order.objects.create(**validated_data)
        
        # Create order items
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        
        return order
