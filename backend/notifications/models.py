from django.db import models
from django.conf import settings
from orders.models import Order


class EmailNotification(models.Model):
    """Model for tracking email notifications sent to users"""
    NOTIFICATION_TYPE_CHOICES = [
        ('order_confirmation', 'Order Confirmation'),
        ('order_status_update', 'Order Status Update'),
        ('order_delivery', 'Order Delivery'),
        ('welcome', 'Welcome Email'),
        ('password_reset', 'Password Reset'),
        ('promotional', 'Promotional Email'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='email_notifications',
        null=True,
        blank=True
    )
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='email_notifications',
        null=True,
        blank=True
    )
    email = models.EmailField()
    subject = models.CharField(max_length=255)
    notification_type = models.CharField(max_length=50, choices=NOTIFICATION_TYPE_CHOICES)
    content = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)
    is_sent = models.BooleanField(default=False)
    send_attempts = models.PositiveIntegerField(default=0)
    sendgrid_message_id = models.CharField(max_length=255, blank=True, null=True)
    
    def __str__(self):
        return f"{self.notification_type} to {self.email} - {self.sent_at}"
    
    class Meta:
        ordering = ['-sent_at']
