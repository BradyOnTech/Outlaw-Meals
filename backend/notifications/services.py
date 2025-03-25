import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from django.conf import settings
from django.template.loader import render_to_string
from .models import EmailNotification


class EmailService:
    """Service for sending emails using SendGrid"""
    
    @staticmethod
    def send_email(to_email, subject, html_content, notification_type, user=None, order=None):
        """
        Send an email using SendGrid and track it in the database
        
        Args:
            to_email (str): Recipient email address
            subject (str): Email subject
            html_content (str): HTML content of the email
            notification_type (str): Type of notification (from EmailNotification.NOTIFICATION_TYPE_CHOICES)
            user (User, optional): User associated with the email
            order (Order, optional): Order associated with the email
        
        Returns:
            EmailNotification: The created notification object
        """
        # Create notification record
        notification = EmailNotification.objects.create(
            user=user,
            order=order,
            email=to_email,
            subject=subject,
            notification_type=notification_type,
            content=html_content
        )
        
        try:
            # Create SendGrid message
            message = Mail(
                from_email=settings.DEFAULT_FROM_EMAIL,
                to_emails=to_email,
                subject=subject,
                html_content=html_content
            )
            
            # Send email
            sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
            response = sg.send(message)
            
            # Update notification record
            notification.is_sent = True
            notification.send_attempts += 1
            notification.sendgrid_message_id = response.headers.get('X-Message-Id', '')
            notification.save()
            
            return notification
            
        except Exception as e:
            # Update notification record with failure
            notification.send_attempts += 1
            notification.save()
            
            # Re-raise the exception for the caller to handle
            raise e
    
    @staticmethod
    def send_order_confirmation(order):
        """Send order confirmation email"""
        context = {
            'order': order,
            'order_items': order.items.all(),
        }
        
        html_content = render_to_string('notifications/order_confirmation.html', context)
        
        return EmailService.send_email(
            to_email=order.email,
            subject=f"Your Outlaw Meal Prep Order #{order.id} Confirmation",
            html_content=html_content,
            notification_type='order_confirmation',
            user=order.user,
            order=order
        )
    
    @staticmethod
    def send_order_status_update(order):
        """Send order status update email"""
        context = {
            'order': order,
            'status': order.get_status_display(),
        }
        
        html_content = render_to_string('notifications/order_status_update.html', context)
        
        return EmailService.send_email(
            to_email=order.email,
            subject=f"Your Outlaw Meal Prep Order #{order.id} Status Update",
            html_content=html_content,
            notification_type='order_status_update',
            user=order.user,
            order=order
        )
    
    @staticmethod
    def send_order_delivery(order):
        """Send order delivery notification email"""
        context = {
            'order': order,
        }
        
        html_content = render_to_string('notifications/order_delivery.html', context)
        
        return EmailService.send_email(
            to_email=order.email,
            subject=f"Your Outlaw Meal Prep Order #{order.id} Has Been Delivered",
            html_content=html_content,
            notification_type='order_delivery',
            user=order.user,
            order=order
        )
    
    @staticmethod
    def send_welcome_email(user):
        """Send welcome email to new users"""
        context = {
            'user': user,
        }
        
        html_content = render_to_string('notifications/welcome.html', context)
        
        return EmailService.send_email(
            to_email=user.email,
            subject="Welcome to Outlaw Meal Prep!",
            html_content=html_content,
            notification_type='welcome',
            user=user
        )
    
    @staticmethod
    def send_promotional_email(user, subject, content):
        """Send promotional email to users"""
        context = {
            'user': user,
            'content': content,
        }
        
        html_content = render_to_string('notifications/promotional.html', context)
        
        return EmailService.send_email(
            to_email=user.email,
            subject=subject,
            html_content=html_content,
            notification_type='promotional',
            user=user
        )
