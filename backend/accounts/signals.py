from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from django.conf import settings
from .models import UserProfile
from notifications.services import EmailService

User = get_user_model()


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Create a UserProfile for new users"""
    if created:
        UserProfile.objects.create(user=instance)
        
        # Send welcome email to new users
        try:
            # Only send if it's not a superuser (admin)
            if not instance.is_superuser:
                EmailService.send_welcome_email(instance)
        except Exception as e:
            # Log the error but don't prevent user creation
            print(f"Error sending welcome email: {str(e)}")


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """Save the UserProfile when the User is saved"""
    if hasattr(instance, 'profile'):
        instance.profile.save()
