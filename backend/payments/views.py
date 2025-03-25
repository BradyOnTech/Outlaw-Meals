import stripe
from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Payment, RefundRequest
from .serializers import PaymentSerializer, RefundRequestSerializer
from orders.models import Order

# Configure Stripe with the API key
stripe.api_key = settings.STRIPE_SECRET_KEY


class IsOwnerOrAdmin(permissions.BasePermission):
    """Custom permission to only allow owners of an order or admins to view/edit it"""
    
    def has_object_permission(self, request, view, obj):
        # Admin can do anything
        if request.user.is_staff:
            return True
            
        # Check if the payment belongs to the authenticated user
        return obj.order.user == request.user


class PaymentViewSet(viewsets.ModelViewSet):
    """API endpoint for payments"""
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                # Admins can see all payments
                return Payment.objects.all()
            # Regular users can only see their own payments
            return Payment.objects.filter(order__user=user)
        # Unauthenticated users can't see any payments
        return Payment.objects.none()
    
    @action(detail=False, methods=['post'])
    def create_payment_intent(self, request):
        """Create a Stripe payment intent"""
        order_id = request.data.get('order_id')
        if not order_id:
            return Response(
                {"detail": "order_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            order = Order.objects.get(id=order_id)
            
            # Check if the user has permission to pay for this order
            if not request.user.is_staff and order.user != request.user:
                return Response(
                    {"detail": "You do not have permission to pay for this order"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Create a payment intent with Stripe
            intent = stripe.PaymentIntent.create(
                amount=int(order.total_amount * 100),  # Convert to cents
                currency='usd',
                metadata={
                    'order_id': order.id,
                    'user_id': order.user.id if order.user else 'guest'
                }
            )
            
            # Create a payment record in our database
            payment = Payment.objects.create(
                order=order,
                amount=order.total_amount,
                payment_method='card',
                stripe_payment_intent_id=intent.id
            )
            
            return Response({
                'client_secret': intent.client_secret,
                'payment_id': payment.id
            })
            
        except Order.DoesNotExist:
            return Response(
                {"detail": "Order not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def confirm_payment(self, request, pk=None):
        """Confirm a payment after Stripe has processed it"""
        payment = self.get_object()
        
        # Update payment status
        payment.payment_status = 'completed'
        payment.transaction_id = request.data.get('transaction_id', '')
        payment.save()
        
        # Update order status to indicate it's paid
        order = payment.order
        order.is_paid = True
        order.save()
        
        return Response({"detail": "Payment confirmed successfully"})
    
    @action(detail=True, methods=['post'])
    def request_refund(self, request, pk=None):
        """Request a refund for a payment"""
        payment = self.get_object()
        
        # Check if the payment is eligible for refund
        if payment.payment_status != 'completed':
            return Response(
                {"detail": "Only completed payments can be refunded"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get refund amount and reason from request
        amount = request.data.get('amount')
        reason = request.data.get('reason')
        
        if not amount or not reason:
            return Response(
                {"detail": "Amount and reason are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create a refund request
        refund_request = RefundRequest.objects.create(
            payment=payment,
            amount=amount,
            reason=reason
        )
        
        serializer = RefundRequestSerializer(refund_request)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class RefundRequestViewSet(viewsets.ModelViewSet):
    """API endpoint for refund requests"""
    serializer_class = RefundRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                # Admins can see all refund requests
                return RefundRequest.objects.all()
            # Regular users can only see their own refund requests
            return RefundRequest.objects.filter(payment__order__user=user)
        # Unauthenticated users can't see any refund requests
        return RefundRequest.objects.none()
    
    @action(detail=True, methods=['post'])
    def process_refund(self, request, pk=None):
        """Process a refund request (admin only)"""
        if not request.user.is_staff:
            return Response(
                {"detail": "Only administrators can process refunds"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        refund_request = self.get_object()
        payment = refund_request.payment
        
        # Check if the refund request is pending
        if refund_request.status != 'pending':
            return Response(
                {"detail": f"Cannot process a refund with status '{refund_request.status}'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get the action (approve/reject) from request
        action = request.data.get('action')
        if action not in ['approve', 'reject']:
            return Response(
                {"detail": "Action must be either 'approve' or 'reject'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if action == 'approve':
            try:
                # Process the refund with Stripe
                refund = stripe.Refund.create(
                    payment_intent=payment.stripe_payment_intent_id,
                    amount=int(refund_request.amount * 100)  # Convert to cents
                )
                
                # Update refund request
                refund_request.status = 'processed'
                refund_request.refund_transaction_id = refund.id
                refund_request.save()
                
                # Update payment status if the full amount was refunded
                if refund_request.amount >= payment.amount:
                    payment.payment_status = 'refunded'
                    payment.save()
                
                return Response({"detail": "Refund processed successfully"})
                
            except Exception as e:
                return Response(
                    {"detail": str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:  # action == 'reject'
            refund_request.status = 'rejected'
            refund_request.save()
            return Response({"detail": "Refund request rejected"})
