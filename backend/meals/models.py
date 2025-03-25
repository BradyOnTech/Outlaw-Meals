from django.db import models
from django.utils.text import slugify
from wagtail.models import Page
from wagtail.fields import RichTextField
from wagtail.admin.panels import FieldPanel, InlinePanel, MultiFieldPanel
from modelcluster.fields import ParentalKey
from modelcluster.models import ClusterableModel


class MealCategory(models.Model):
    """Category for meals (e.g., Keto, Vegan, Low-Carb, etc.)"""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=100)
    description = models.TextField(blank=True)
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    class Meta:
        verbose_name = "Meal Category"
        verbose_name_plural = "Meal Categories"


class Meal(models.Model):
    """Individual meal that can be part of a meal plan"""
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, max_length=200)
    description = models.TextField()
    ingredients = models.TextField(help_text="List of ingredients")
    nutritional_info = models.TextField(help_text="Nutritional information")
    calories = models.PositiveIntegerField(default=0)
    protein = models.PositiveIntegerField(default=0, help_text="Protein in grams")
    carbs = models.PositiveIntegerField(default=0, help_text="Carbohydrates in grams")
    fat = models.PositiveIntegerField(default=0, help_text="Fat in grams")
    price = models.DecimalField(max_digits=6, decimal_places=2)
    image = models.ImageField(upload_to='meals/', blank=True, null=True)
    categories = models.ManyToManyField(MealCategory, related_name='meals')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class MealPlan(ClusterableModel):
    """Weekly meal plan offering"""
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, max_length=200)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=True)
    meals = models.ManyToManyField(Meal, through='MealPlanItem')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class MealPlanItem(models.Model):
    """Association between MealPlan and Meal with additional metadata"""
    meal_plan = models.ForeignKey(MealPlan, on_delete=models.CASCADE, related_name='meal_items')
    meal = models.ForeignKey(Meal, on_delete=models.CASCADE)
    day_of_week = models.IntegerField(choices=[
        (0, 'Monday'),
        (1, 'Tuesday'),
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    ])
    meal_time = models.CharField(max_length=20, choices=[
        ('breakfast', 'Breakfast'),
        ('lunch', 'Lunch'),
        ('dinner', 'Dinner'),
        ('snack', 'Snack'),
    ])
    
    class Meta:
        unique_together = ('meal_plan', 'day_of_week', 'meal_time')
        ordering = ['day_of_week', 'meal_time']
    
    def __str__(self):
        return f"{self.meal.name} - {self.get_day_of_week_display()} {self.get_meal_time_display()}"


# Wagtail Page Models
class MealIndexPage(Page):
    """Index page for displaying all meals"""
    intro = RichTextField(blank=True)
    
    content_panels = Page.content_panels + [
        FieldPanel('intro')
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        context['meals'] = Meal.objects.filter(is_active=True)
        return context


class MealPlanIndexPage(Page):
    """Index page for displaying all meal plans"""
    intro = RichTextField(blank=True)
    
    content_panels = Page.content_panels + [
        FieldPanel('intro')
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        context['meal_plans'] = MealPlan.objects.filter(is_active=True)
        return context
