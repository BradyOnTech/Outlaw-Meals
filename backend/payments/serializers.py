from rest_framework import serializers
from .models import Payment, RefundRequest


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for Payment model"""
    
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'amount', 'payment_method', 'payment_status',
            'transaction_id', 'stripe_payment_intent_id', 'created_at', 'updated_at'
        ]
        read_only_fields = ['transaction_id', 'stripe_payment_intent_id', 'created_at', 'updated_at']


class RefundRequestSerializer(serializers.ModelSerializer):
    """Serializer for RefundRequest model"""
    
    class Meta:
        model = RefundRequest
        fields = [
            'id', 'payment', 'amount', 'reason', 'status',
            'refund_transaction_id', 'created_at', 'updated_at'
        ]
        read_only_fields = ['refund_transaction_id', 'status', 'created_at', 'updated_at']
