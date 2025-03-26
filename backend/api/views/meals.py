"""
API views for the meals app models.
"""
from django.utils import timezone
from django.db import models
from rest_framework import viewsets, filters, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from api.views.permissions import IsAdminOrReadOnly

from meals.models import (
    MealCategory, Meal, CustomizationCategory, 
    CustomizationOption, MealBase, MealPlan
)
from api.serializers.meals import (
    MealCategorySerializer, MealSerializer, MealDetailSerializer,
    CustomizationCategorySerializer, CustomizationOptionSerializer,
    MealBaseSerializer, MealPlanSerializer, CustomMealSerializer
)


class MealCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for meal categories.
    """
    queryset = MealCategory.objects.all().order_by('display_order')
    serializer_class = MealCategorySerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']


class MealViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for meals.
    """
    queryset = Meal.objects.filter(is_active=True)
    serializer_class = MealSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categories__slug', 'is_featured', 'dietary_tags__name']
    search_fields = ['name', 'description', 'ingredients']
    ordering_fields = ['name', 'price', 'calories', 'protein', 'carbs', 'fat']
    
    def get_queryset(self):
        """
        Filter meals based on availability dates.
        """
        queryset = super().get_queryset()
        today = timezone.now().date()
        
        # Filter by availability dates
        queryset = queryset.filter(
            # Either no start date or start date has passed
            (models.Q(available_from__isnull=True) | models.Q(available_from__lte=today)) &
            # Either no end date or end date has not passed
            (models.Q(available_until__isnull=True) | models.Q(available_until__gte=today))
        )
        
        return queryset
    
    def get_serializer_class(self):
        """
        Return different serializers for list and detail views.
        """
        if self.action == 'retrieve':
            return MealDetailSerializer
        return MealSerializer
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """
        Return featured meals.
        """
        featured_meals = self.get_queryset().filter(is_featured=True)
        serializer = self.get_serializer(featured_meals, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_category(self, request, category_slug=None):
        """
        Return meals by category.
        """
        category_slug = request.query_params.get('category_slug')
        if not category_slug:
            return Response(
                {"error": "category_slug parameter is required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        meals = self.get_queryset().filter(categories__slug=category_slug)
        serializer = self.get_serializer(meals, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_dietary_tag(self, request):
        """
        Return meals by dietary tag.
        """
        tag_name = request.query_params.get('tag_name')
        if not tag_name:
            return Response(
                {"error": "tag_name parameter is required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        meals = self.get_queryset().filter(dietary_tags__name=tag_name)
        serializer = self.get_serializer(meals, many=True)
        return Response(serializer.data)


class CustomizationCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for customization categories.
    """
    queryset = CustomizationCategory.objects.all().order_by('display_order')
    serializer_class = CustomizationCategorySerializer
    permission_classes = [permissions.AllowAny]


class CustomizationOptionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for customization options.
    """
    queryset = CustomizationOption.objects.all()
    serializer_class = CustomizationOptionSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['category__slug', 'is_default']


class MealBaseViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for meal bases.
    """
    queryset = MealBase.objects.filter(is_active=True)
    serializer_class = MealBaseSerializer
    permission_classes = [permissions.AllowAny]


class MealPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for meal plans.
    """
    queryset = MealPlan.objects.filter(is_active=True)
    serializer_class = MealPlanSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        """
        Filter meal plans based on current date.
        """
        queryset = super().get_queryset()
        today = timezone.now().date()
        
        # Filter by date range
        queryset = queryset.filter(
            start_date__lte=today,
            end_date__gte=today
        )
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def current(self, request):
        """
        Return the current active meal plan.
        """
        meal_plan = self.get_queryset().first()
        if meal_plan:
            serializer = self.get_serializer(meal_plan)
            return Response(serializer.data)
        return Response(
            {"message": "No active meal plan found for the current date."},
            status=status.HTTP_404_NOT_FOUND
        )


class CustomMealViewSet(viewsets.ViewSet):
    """
    API endpoint for custom meal creation.
    """
    serializer_class = CustomMealSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request):
        """
        Create a custom meal based on user selections.
        """
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            # Return the validated data with calculated price
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def options(self, request):
        """
        Return all options needed for custom meal creation.
        """
        meal_bases = MealBase.objects.filter(is_active=True)
        customization_categories = CustomizationCategory.objects.all().order_by('display_order')
        
        return Response({
            'meal_bases': MealBaseSerializer(meal_bases, many=True).data,
            'customization_categories': CustomizationCategorySerializer(
                customization_categories, many=True
            ).data
        })
