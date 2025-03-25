from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from .serializers import UserSerializer

User = get_user_model()


def get_tokens_for_user(user):
    """Generate JWT tokens for a user"""
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom token view that returns user data along with tokens"""
    
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        
        if response.status_code == status.HTTP_200_OK:
            user = User.objects.get(email=request.data['email'])
            user_data = UserSerializer(user).data
            response.data['user'] = user_data
            
        return response


class GuestTokenView(APIView):
    """Create a guest token for anonymous users"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        # Create a temporary guest user with a random email
        import uuid
        guest_email = f"guest_{uuid.uuid4()}@outlawmealprep.com"
        guest_user = User.objects.create_user(
            email=guest_email,
            username=guest_email,  # If your User model requires a username
            password=None,  # No password for guest users
            first_name="Guest",
            last_name="User"
        )
        
        # Set a flag to identify this as a guest user
        guest_user.is_guest = True
        guest_user.save()
        
        # Generate tokens for the guest user
        tokens = get_tokens_for_user(guest_user)
        
        # Return the tokens along with user data
        return Response({
            'token': tokens['access'],
            'refresh': tokens['refresh'],
            'user': {
                'id': guest_user.id,
                'email': guest_user.email,
                'first_name': guest_user.first_name,
                'last_name': guest_user.last_name,
                'is_guest': True
            }
        })


class RegisterView(APIView):
    """Register a new user and return tokens"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            # Create user with the validated data
            user = User.objects.create_user(
                email=request.data['email'],
                password=request.data['password'],
                first_name=request.data['first_name'],
                last_name=request.data['last_name']
            )
            
            # Create a profile for the user
            from .models import UserProfile
            UserProfile.objects.create(user=user)
            
            # Generate tokens for the user
            tokens = get_tokens_for_user(user)
            
            # Return the tokens along with user data
            return Response({
                'token': tokens['access'],
                'refresh': tokens['refresh'],
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """Logout view to blacklist the refresh token"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            
            # If this is a guest user, delete the user account
            user = request.user
            if hasattr(user, 'is_guest') and user.is_guest:
                user.delete()
                
            return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
