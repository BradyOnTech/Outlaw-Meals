from django.db import models
from django.conf import settings
from meals.models import Meal, MealPlan


class Order(models.Model):
    """Order model for customer meal plan orders"""
    ORDER_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('prepping', 'Prepping'),
        ('awaiting_delivery', 'Awaiting Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='orders',
        null=True, 
        blank=True
    )
    email = models.EmailField()
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    address_line1 = models.CharField(max_length=255)
    address_line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    delivery_instructions = models.TextField(blank=True)
    
    meal_plan = models.ForeignKey(
        MealPlan, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='orders'
    )
    
    status = models.CharField(
        max_length=20, 
        choices=ORDER_STATUS_CHOICES, 
        default='pending'
    )
    
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_id = models.CharField(max_length=255, blank=True)
    is_paid = models.BooleanField(default=False)
    
    delivery_date = models.DateField(null=True, blank=True)
    delivery_time_estimate = models.CharField(max_length=100, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Order #{self.id} - {self.email}"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def full_address(self):
        address = f"{self.address_line1}"
        if self.address_line2:
            address += f", {self.address_line2}"
        address += f", {self.city}, {self.state} {self.postal_code}"
        return address


class OrderItem(models.Model):
    """Individual meal items in an order"""
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='items'
    )
    meal = models.ForeignKey(
        Meal, 
        on_delete=models.CASCADE,
        related_name='order_items'
    )
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    
    def __str__(self):
        return f"{self.quantity}x {self.meal.name}"
    
    @property
    def total_price(self):
        return self.price * self.quantity


class OrderModification(models.Model):
    """Tracks modifications to orders"""
    MODIFICATION_TYPE_CHOICES = [
        ('update', 'Update Details'),
        ('cancel', 'Cancellation'),
        ('reschedule', 'Reschedule Delivery'),
        ('other', 'Other'),
    ]
    
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='modifications'
    )
    modification_type = models.CharField(
        max_length=20, 
        choices=MODIFICATION_TYPE_CHOICES
    )
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_modification_type_display()} for Order #{self.order.id}"
