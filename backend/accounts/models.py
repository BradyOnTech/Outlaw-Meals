from django.db import models
from django.conf import settings
from django.db.models.signals import post_save
from django.dispatch import receiver
from meals.models import Meal, MealPlan


class UserProfile(models.Model):
    """Extended user profile for Outlaw Meal Prep customers"""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    phone = models.CharField(max_length=20, blank=True)
    address_line1 = models.CharField(max_length=255, blank=True)
    address_line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    delivery_instructions = models.TextField(blank=True)
    
    # Preferences
    dietary_preferences = models.TextField(blank=True, help_text="User's dietary preferences or restrictions")
    
    # Email preferences
    receive_promotions = models.BooleanField(default=True)
    receive_order_updates = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.email}'s Profile"
    
    @property
    def full_address(self):
        if not self.address_line1:
            return ""
            
        address = f"{self.address_line1}"
        if self.address_line2:
            address += f", {self.address_line2}"
        address += f", {self.city}, {self.state} {self.postal_code}"
        return address


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_user_profile(sender, instance, created, **kwargs):
    """Create a UserProfile instance when a new User is created"""
    if created:
        UserProfile.objects.create(user=instance)


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def save_user_profile(sender, instance, **kwargs):
    """Save the UserProfile instance when the User is saved"""
    instance.profile.save()


class FavoriteMeal(models.Model):
    """User's favorite meals"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorite_meals'
    )
    meal = models.ForeignKey(
        Meal,
        on_delete=models.CASCADE,
        related_name='favorited_by'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'meal')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.meal.name}"


class FavoriteMealPlan(models.Model):
    """User's favorite meal plans"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorite_meal_plans'
    )
    meal_plan = models.ForeignKey(
        MealPlan,
        on_delete=models.CASCADE,
        related_name='favorited_by'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'meal_plan')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.meal_plan.name}"
