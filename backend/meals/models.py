from django.db import models
from django import forms
from django.utils.text import slugify
from wagtail.models import Page, Orderable
from wagtail.fields import RichTextField, StreamField
from wagtail.admin.panels import FieldPanel, InlinePanel, MultiFieldPanel
from wagtail.images.blocks import ImageChooserBlock
from wagtail.blocks import CharBlock, TextBlock, RichTextBlock, StructBlock, ListBlock
from wagtail.snippets.models import register_snippet
from modelcluster.fields import ParentalKey
from modelcluster.models import ClusterableModel
from modelcluster.contrib.taggit import ClusterTaggableManager
from taggit.models import TaggedItemBase


@register_snippet
class MealCategory(models.Model):
    """Category for meals (e.g., Keto, Vegan, Low-Carb, etc.)"""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=100)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True, help_text="Font Awesome icon class")
    display_order = models.PositiveIntegerField(default=0, help_text="Order to display categories in")
    
    panels = [
        FieldPanel('name'),
        FieldPanel('slug'),
        FieldPanel('description'),
        FieldPanel('icon'),
        FieldPanel('display_order'),
    ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    class Meta:
        verbose_name = "Meal Category"
        verbose_name_plural = "Meal Categories"
        ordering = ['display_order', 'name']


@register_snippet
class DietaryTag(TaggedItemBase):
    """Dietary restriction tags for meals (gluten-free, dairy-free, etc.)"""
    content_object = ParentalKey(
        'Meal',
        related_name='tagged_items',
        on_delete=models.CASCADE
    )


@register_snippet
class Meal(ClusterableModel):
    """Individual meal that can be part of a meal plan"""
    WEIGHT_UNIT_CHOICES = [
        ('oz', 'Ounces'),
        ('g', 'Grams'),
        ('lb', 'Pounds'),
        ('kg', 'Kilograms'),
        ('serving', 'Serving'),
    ]
    
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, max_length=200)
    description = models.TextField()
    ingredients = models.TextField(help_text="List of ingredients")
    
    # Weight information for nutrition calculation
    total_weight = models.DecimalField(max_digits=6, decimal_places=2, default=0.00, help_text="Total weight of the meal")
    weight_unit = models.CharField(max_length=10, choices=WEIGHT_UNIT_CHOICES, default='oz', help_text="Unit of measurement for weight")
    use_auto_calculation = models.BooleanField(default=True, help_text="Use automatic nutrition calculation based on component ingredients")
    
    # These fields can be auto-calculated or manually entered
    nutritional_info = models.TextField(blank=True, help_text="Additional nutritional information")
    calories = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    protein = models.PositiveIntegerField(null=True, blank=True, help_text="Protein in grams. Auto-calculated if left blank and auto-calculation is enabled")
    carbs = models.PositiveIntegerField(null=True, blank=True, help_text="Carbohydrates in grams. Auto-calculated if left blank and auto-calculation is enabled")
    fat = models.PositiveIntegerField(null=True, blank=True, help_text="Fat in grams. Auto-calculated if left blank and auto-calculation is enabled")
    fiber = models.PositiveIntegerField(null=True, blank=True, help_text="Fiber in grams. Auto-calculated if left blank and auto-calculation is enabled")
    sugar = models.PositiveIntegerField(null=True, blank=True, help_text="Sugar in grams. Auto-calculated if left blank and auto-calculation is enabled")
    price = models.DecimalField(max_digits=6, decimal_places=2)
    image = models.ImageField(upload_to='meals/', blank=True, null=True)
    categories = models.ManyToManyField(MealCategory, related_name='meals')
    dietary_tags = ClusterTaggableManager(through=DietaryTag, blank=True)
    is_featured = models.BooleanField(default=False, help_text="Feature this meal on the homepage")
    is_active = models.BooleanField(default=True)
    available_from = models.DateField(null=True, blank=True, help_text="Date when this meal becomes available")
    available_until = models.DateField(null=True, blank=True, help_text="Date until this meal is available")
    preparation_time = models.PositiveIntegerField(default=0, help_text="Preparation time in minutes")
    serving_size = models.CharField(max_length=100, blank=True, help_text="e.g., '1 bowl', '2 tacos'")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    panels = [
        MultiFieldPanel([
            FieldPanel('name'),
            FieldPanel('slug'),
            FieldPanel('description'),
            FieldPanel('image'),
            FieldPanel('is_featured'),
            FieldPanel('is_active'),
        ], heading="Basic Information"),
        MultiFieldPanel([
            FieldPanel('ingredients'),
            FieldPanel('preparation_time'),
            FieldPanel('serving_size'),
        ], heading="Meal Details"),
        MultiFieldPanel([
            FieldPanel('total_weight'),
            FieldPanel('weight_unit'),
            FieldPanel('use_auto_calculation'),
        ], heading="Weight Information"),
        MultiFieldPanel([
            FieldPanel('calories'),
            FieldPanel('protein'),
            FieldPanel('carbs'),
            FieldPanel('fat'),
            FieldPanel('fiber'),
            FieldPanel('sugar'),
            FieldPanel('nutritional_info'),
        ], heading="Nutritional Information"),
        MultiFieldPanel([
            FieldPanel('price'),
            FieldPanel('categories', widget=forms.CheckboxSelectMultiple),
            FieldPanel('dietary_tags'),
            FieldPanel('available_from'),
            FieldPanel('available_until'),
        ], heading="Categorization & Availability"),
        InlinePanel('customization_options', label="Customization Options"),
        InlinePanel('related_meals', label="Related Meals"),
        InlinePanel('meal_images', label="Additional Images"),
    ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
        
    class Meta:
        ordering = ['-is_featured', 'name']


class MealImage(Orderable):
    """Additional images for a meal"""
    meal = ParentalKey('Meal', on_delete=models.CASCADE, related_name='meal_images')
    image = models.ForeignKey(
        'wagtailimages.Image',
        on_delete=models.CASCADE,
        related_name='+'
    )
    caption = models.CharField(max_length=250, blank=True)
    
    panels = [
        FieldPanel('image'),
        FieldPanel('caption'),
    ]


class RelatedMeal(Orderable):
    """Related meals that might complement this meal"""
    meal = ParentalKey('Meal', on_delete=models.CASCADE, related_name='related_meals')
    related_meal = models.ForeignKey(
        'Meal',
        on_delete=models.CASCADE,
        related_name='+'
    )
    
    panels = [
        FieldPanel('related_meal'),
    ]
    
    def __str__(self):
        return f"{self.meal.name} -> {self.related_meal.name}"


@register_snippet
class CustomizationCategory(models.Model):
    """Category for customization options (e.g., Protein, Base, Toppings)"""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=100)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    
    panels = [
        FieldPanel('name'),
        FieldPanel('slug'),
        FieldPanel('description'),
        FieldPanel('display_order'),
    ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    class Meta:
        verbose_name = "Customization Category"
        verbose_name_plural = "Customization Categories"
        ordering = ['display_order', 'name']


@register_snippet
class CustomizationOption(models.Model):
    """Individual customization option (e.g., Chicken, Rice, Guacamole)"""
    WEIGHT_UNIT_CHOICES = [
        ('oz', 'Ounces'),
        ('g', 'Grams'),
        ('lb', 'Pounds'),
        ('kg', 'Kilograms'),
        ('cup', 'Cups'),
        ('tbsp', 'Tablespoons'),
        ('tsp', 'Teaspoons'),
    ]
    
    name = models.CharField(max_length=100)
    category = models.ForeignKey(CustomizationCategory, on_delete=models.CASCADE, related_name='options')
    description = models.TextField(blank=True)
    price_adjustment = models.DecimalField(max_digits=6, decimal_places=2, default=0.00)
    
    # Weight information for nutrition calculation
    weight = models.DecimalField(max_digits=6, decimal_places=2, default=0.00, help_text="Weight of the ingredient")
    weight_unit = models.CharField(max_length=10, choices=WEIGHT_UNIT_CHOICES, default='oz', help_text="Unit of measurement for weight")
    food_type = models.CharField(max_length=100, blank=True, help_text="Type of food for API lookup (e.g., 'chicken breast', 'brown rice')")
    use_auto_calculation = models.BooleanField(default=True, help_text="Use automatic nutrition calculation based on weight and food type")
    
    # These fields can be auto-calculated or manually entered
    calories = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    protein = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    carbs = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    fat = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    
    image = models.ImageField(upload_to='customization_options/', blank=True, null=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    panels = [
        FieldPanel('name'),
        FieldPanel('category'),
        FieldPanel('description'),
        FieldPanel('price_adjustment'),
        MultiFieldPanel([
            FieldPanel('weight'),
            FieldPanel('weight_unit'),
            FieldPanel('food_type'),
            FieldPanel('use_auto_calculation'),
        ], heading='Weight Information'),
        MultiFieldPanel([
            FieldPanel('calories'),
            FieldPanel('protein'),
            FieldPanel('carbs'),
            FieldPanel('fat'),
        ], heading='Nutritional Information'),
        FieldPanel('image'),
        FieldPanel('is_default'),
        FieldPanel('is_active'),
    ]
    
    def __str__(self):
        return f"{self.name} ({self.category.name})"
    
    class Meta:
        ordering = ['category__display_order', 'name']


class MealCustomizationOption(Orderable):
    """Link between a meal and its available customization options"""
    meal = ParentalKey('Meal', on_delete=models.CASCADE, related_name='customization_options')
    category = models.ForeignKey(CustomizationCategory, on_delete=models.CASCADE)
    available_options = models.ManyToManyField(CustomizationOption)
    min_selections = models.PositiveIntegerField(default=0)
    max_selections = models.PositiveIntegerField(default=1)
    
    panels = [
        FieldPanel('category'),
        FieldPanel('available_options', widget=forms.CheckboxSelectMultiple),
        FieldPanel('min_selections'),
        FieldPanel('max_selections'),
    ]
    
    def __str__(self):
        return f"{self.meal.name} - {self.category.name} Options"


@register_snippet
class MealBase(models.Model):
    """Base for a la carte meals (e.g., Burrito, Bowl, Tacos)"""
    WEIGHT_UNIT_CHOICES = [
        ('oz', 'Ounces'),
        ('g', 'Grams'),
        ('lb', 'Pounds'),
        ('kg', 'Kilograms'),
        ('serving', 'Serving'),
    ]
    
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=100)
    description = models.TextField()
    base_price = models.DecimalField(max_digits=6, decimal_places=2)
    
    # Weight information for nutrition calculation
    weight = models.DecimalField(max_digits=6, decimal_places=2, default=8.00, help_text="Default weight of the base")
    weight_unit = models.CharField(max_length=10, choices=WEIGHT_UNIT_CHOICES, default='oz', help_text="Unit of measurement for weight")
    food_type = models.CharField(max_length=100, blank=True, help_text="Type of food for API lookup (e.g., 'tortilla', 'rice bowl')")
    use_auto_calculation = models.BooleanField(default=True, help_text="Use automatic nutrition calculation based on weight and food type")
    
    # These fields can be auto-calculated or manually entered
    calories = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    protein = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    carbs = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    fat = models.PositiveIntegerField(null=True, blank=True, help_text="Auto-calculated if left blank and auto-calculation is enabled")
    
    image = models.ImageField(upload_to='meal_bases/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    
    panels = [
        FieldPanel('name'),
        FieldPanel('slug'),
        FieldPanel('description'),
        FieldPanel('base_price'),
        MultiFieldPanel([
            FieldPanel('weight'),
            FieldPanel('weight_unit'),
            FieldPanel('food_type'),
            FieldPanel('use_auto_calculation'),
        ], heading='Weight Information'),
        MultiFieldPanel([
            FieldPanel('calories'),
            FieldPanel('protein'),
            FieldPanel('carbs'),
            FieldPanel('fat'),
        ], heading='Nutritional Information'),
        FieldPanel('image'),
        FieldPanel('is_active'),
    ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    class Meta:
        verbose_name = "Meal Base"
        verbose_name_plural = "Meal Bases"


@register_snippet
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
    
    panels = [
        FieldPanel('name'),
        FieldPanel('slug'),
        FieldPanel('description'),
        FieldPanel('start_date'),
        FieldPanel('end_date'),
        FieldPanel('is_active'),
        InlinePanel('meal_items', label="Meal Items"),
    ]
    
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
    featured_section_title = models.CharField(max_length=200, default="Featured Meals")
    category_section_title = models.CharField(max_length=200, default="Browse by Category")
    
    content_panels = Page.content_panels + [
        FieldPanel('intro'),
        FieldPanel('featured_section_title'),
        FieldPanel('category_section_title'),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        
        # Get all active meals
        meals = Meal.objects.filter(is_active=True)
        
        # Get featured meals
        featured_meals = meals.filter(is_featured=True)[:6]
        
        # Get all categories with active meals
        categories = MealCategory.objects.filter(meals__is_active=True).distinct()
        
        # Add to context
        context['meals'] = meals
        context['featured_meals'] = featured_meals
        context['categories'] = categories
        
        return context
    
    class Meta:
        verbose_name = "Meals Page"


class MealDetailPage(Page):
    """Detailed page for a specific meal"""
    meal = models.ForeignKey(
        Meal,
        null=True,
        on_delete=models.SET_NULL,
        related_name='+'
    )
    
    content_panels = Page.content_panels + [
        FieldPanel('meal'),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        context['meal'] = self.meal
        return context
    
    class Meta:
        verbose_name = "Meal Detail Page"


class ALaCartePage(Page):
    """Page for a la carte meal customization"""
    intro = RichTextField(blank=True)
    bases_section_title = models.CharField(max_length=200, default="Choose Your Base")
    customization_section_title = models.CharField(max_length=200, default="Customize Your Meal")
    
    content_panels = Page.content_panels + [
        FieldPanel('intro'),
        FieldPanel('bases_section_title'),
        FieldPanel('customization_section_title'),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        
        # Get all active meal bases
        bases = MealBase.objects.filter(is_active=True)
        
        # Get all customization categories
        categories = CustomizationCategory.objects.all()
        
        # Add to context
        context['bases'] = bases
        context['categories'] = categories
        
        return context
    
    class Meta:
        verbose_name = "A La Carte Page"


class MealPlanIndexPage(Page):
    """Index page for displaying all meal plans"""
    intro = RichTextField(blank=True)
    current_plan_title = models.CharField(max_length=200, default="This Week's Meal Plan")
    upcoming_plans_title = models.CharField(max_length=200, default="Upcoming Meal Plans")
    
    content_panels = Page.content_panels + [
        FieldPanel('intro'),
        FieldPanel('current_plan_title'),
        FieldPanel('upcoming_plans_title'),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        
        # Get active meal plans
        active_plans = MealPlan.objects.filter(is_active=True)
        
        # Get current meal plan (the one that's currently active)
        from django.utils import timezone
        today = timezone.now().date()
        current_plan = active_plans.filter(start_date__lte=today, end_date__gte=today).first()
        
        # Get upcoming meal plans
        upcoming_plans = active_plans.filter(start_date__gt=today).order_by('start_date')
        
        # Add to context
        context['meal_plans'] = active_plans
        context['current_plan'] = current_plan
        context['upcoming_plans'] = upcoming_plans
        
        return context
    
    class Meta:
        verbose_name = "Meal Plans Page"


class MealPlanDetailPage(Page):
    """Detailed page for a specific meal plan"""
    meal_plan = models.ForeignKey(
        MealPlan,
        null=True,
        on_delete=models.SET_NULL,
        related_name='+'
    )
    
    content_panels = Page.content_panels + [
        FieldPanel('meal_plan'),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        context['meal_plan'] = self.meal_plan
        
        # Group meal plan items by day
        meal_items_by_day = {}
        for day in range(7):  # 0-6 for Monday-Sunday
            day_items = self.meal_plan.meal_items.filter(day_of_week=day).order_by('meal_time')
            meal_items_by_day[day] = day_items
        
        context['meal_items_by_day'] = meal_items_by_day
        
        return context
    
    class Meta:
        verbose_name = "Meal Plan Detail Page"
