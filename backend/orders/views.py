from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Order, OrderItem, OrderModification
from .serializers import OrderSerializer, OrderItemSerializer, OrderModificationSerializer
from notifications.services import EmailService


class IsOwnerOrAdmin(permissions.BasePermission):
    """Custom permission to only allow owners of an order or admins to view/edit it"""
    
    def has_object_permission(self, request, view, obj):
        # Admin can do anything
        if request.user.is_staff:
            return True
            
        # Check if the order belongs to the authenticated user
        return obj.user == request.user


class OrderViewSet(viewsets.ModelViewSet):
    """API endpoint for orders"""
    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'is_paid']
    search_fields = ['email', 'first_name', 'last_name']
    ordering_fields = ['created_at', 'updated_at', 'delivery_date']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                # Admins can see all orders
                return Order.objects.all()
            # Regular users can only see their own orders
            return Order.objects.filter(user=user)
        # Unauthenticated users can't see any orders
        return Order.objects.none()
    
    def get_permissions(self):
        if self.action in ['create']:
            # Anyone can create an order (guest checkout)
            return [permissions.AllowAny()]
        elif self.action in ['list', 'retrieve', 'update', 'partial_update', 'destroy']:
            # Only the owner or admin can view, update or delete an order
            return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]
        return [permissions.IsAuthenticated()]
    
    def perform_create(self, serializer):
        # Associate the order with the authenticated user if available
        if self.request.user.is_authenticated:
            order = serializer.save(user=self.request.user)
        else:
            order = serializer.save()
            
        # Send order confirmation email
        try:
            EmailService.send_order_confirmation(order)
        except Exception as e:
            # Log the error but don't prevent order creation
            print(f"Error sending order confirmation email: {str(e)}")
    
    @action(detail=True, methods=['post'])
    def add_item(self, request, pk=None):
        """Add an item to an existing order"""
        order = self.get_object()
        serializer = OrderItemSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(order=order)
            # Update the order's total amount
            order.total_amount += serializer.validated_data['price'] * serializer.validated_data['quantity']
            order.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def modify(self, request, pk=None):
        """Add a modification record to an order"""
        order = self.get_object()
        serializer = OrderModificationSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(order=order)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel an order"""
        order = self.get_object()
        
        # Only allow cancellation if the order is in certain statuses
        allowed_statuses = ['pending', 'accepted']
        if order.status not in allowed_statuses:
            return Response(
                {"detail": f"Cannot cancel an order with status '{order.status}'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update order status
        order.status = 'cancelled'
        order.save()
        
        # Create a modification record
        reason = request.data.get('reason', 'No reason provided')
        OrderModification.objects.create(
            order=order,
            modification_type='cancel',
            description=f"Order cancelled. Reason: {reason}"
        )
        
        return Response({"detail": "Order successfully cancelled"}, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update the status of an order (admin only)"""
        if not request.user.is_staff:
            return Response(
                {"detail": "Only administrators can update order status"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        order = self.get_object()
        new_status = request.data.get('status')
        
        if not new_status or new_status not in [s[0] for s in Order.ORDER_STATUS_CHOICES]:
            return Response(
                {"detail": "Invalid status provided"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update order status
        old_status = order.status
        order.status = new_status
        
        # Update delivery information if provided
        if 'delivery_date' in request.data:
            order.delivery_date = request.data['delivery_date']
        if 'delivery_time_estimate' in request.data:
            order.delivery_time_estimate = request.data['delivery_time_estimate']
        
        order.save()
        
        # Send status update email
        try:
            if new_status == 'delivered':
                EmailService.send_order_delivery(order)
            else:
                EmailService.send_order_status_update(order)
        except Exception as e:
            # Log the error but don't prevent status update
            print(f"Error sending order status update email: {str(e)}")
        
        # Create a modification record
        OrderModification.objects.create(
            order=order,
            modification_type='update',
            description=f"Status changed from {old_status} to {new_status}"
        )
        
        return Response({"detail": "Order status successfully updated"}, status=status.HTTP_200_OK)
