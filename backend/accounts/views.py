from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import UserSerializer, RegisterSerializer
from .permissions import IsAdminUser, IsAgentOrAdminUser

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        # Check if user is active
        if not self.user.is_active:
            raise PermissionError("Ce compte est désactivé par l'administrateur.")
            
        data['user'] = {
            'id': self.user.id,
            'email': self.user.email,
            'role': self.user.role,
            'nom': self.user.last_name,
            'prenom': self.user.first_name,
        }
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # Agents and Admins can view users (filtered in get_queryset)
            # Patients can retrieve themselves
            return [permissions.IsAuthenticated()]
        elif self.action in ['update', 'partial_update']:
            # Admin can update anyone, users can update themselves
            return [permissions.IsAuthenticated()]
        elif self.action == 'destroy':
            # Only admin can delete users
            return [IsAdminUser()]
        return [IsAdminUser()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return User.objects.none()
            
        if user.role == 'admin':
            return User.objects.all().order_by('-created_at')
        elif user.role == 'agent':
            # Agents can only see patients
            return User.objects.filter(role='patient').order_by('-created_at')
        else:
            # Patients can only see themselves
            return User.objects.filter(id=user.id)

    def update(self, request, *args, **kwargs):
        user = self.request.user
        instance = self.get_object()
        
        # Prevent non-admins from changing their role or active status
        if user.role != 'admin':
            if 'role' in request.data and request.data['role'] != instance.role:
                return Response({"detail": "Vous ne pouvez pas modifier votre rôle."}, status=status.HTTP_403_FORBIDDEN)
            if 'is_active' in request.data and request.data['is_active'] != instance.is_active:
                return Response({"detail": "Vous ne pouvez pas modifier le statut d'activation."}, status=status.HTTP_403_FORBIDDEN)
                
        return super().update(request, *args, **kwargs)
