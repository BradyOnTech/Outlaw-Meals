from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import MealCategory, Meal, MealPlan
from .serializers import MealCategorySerializer, MealSerializer, MealPlanSerializer


class MealCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoint for meal categories"""
    queryset = MealCategory.objects.all()
    serializer_class = MealCategorySerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']


class MealViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoint for meals"""
    queryset = Meal.objects.filter(is_active=True)
    serializer_class = MealSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categories', 'price']
    search_fields = ['name', 'description', 'ingredients']
    ordering_fields = ['name', 'price', 'calories', 'protein', 'carbs', 'fat']
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Return featured meals"""
        # For now, just return the most recent meals as featured
        # In the future, this could be based on a 'featured' flag or other criteria
        featured_meals = self.get_queryset().order_by('-created_at')[:6]
        serializer = self.get_serializer(featured_meals, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Return meals grouped by category"""
        categories = MealCategory.objects.all()
        result = []
        
        for category in categories:
            meals = self.get_queryset().filter(categories=category)
            if meals.exists():
                result.append({
                    'category': MealCategorySerializer(category).data,
                    'meals': MealSerializer(meals, many=True).data
                })
        
        return Response(result)


class MealPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoint for meal plans"""
    queryset = MealPlan.objects.filter(is_active=True)
    serializer_class = MealPlanSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['start_date', 'end_date']
    
    @action(detail=False, methods=['get'])
    def current(self, request):
        """Return the current active meal plan"""
        from django.utils import timezone
        today = timezone.now().date()
        
        current_plan = self.get_queryset().filter(
            start_date__lte=today,
            end_date__gte=today
        ).first()
        
        if current_plan:
            serializer = self.get_serializer(current_plan)
            return Response(serializer.data)
        else:
            # If no current plan, return the most recent one
            latest_plan = self.get_queryset().order_by('-end_date').first()
            if latest_plan:
                serializer = self.get_serializer(latest_plan)
                return Response(serializer.data)
            return Response({"detail": "No meal plans available"}, status=404)
