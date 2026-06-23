from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Vaccination, Carnet
from .serializers import VaccinationSerializer, CarnetSerializer
from accounts.permissions import IsAgentOrAdminUser

class VaccinationViewSet(viewsets.ModelViewSet):
    serializer_class = VaccinationSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAgentOrAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Vaccination.objects.none()
            
        if user.role in ['admin', 'agent']:
            return Vaccination.objects.all().order_by('-date_vaccination')
        else:
            return Vaccination.objects.filter(patient=user).order_by('-date_vaccination')

class CarnetViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CarnetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Carnet.objects.none()
            
        if user.role in ['admin', 'agent']:
            return Carnet.objects.all().order_by('-date_creation')
        else:
            return Carnet.objects.filter(patient=user)

    @action(detail=False, methods=['get'], url_path='me')
    def my_carnet(self, request):
        user = request.user
        if user.role != 'patient':
            return Response({"detail": "Seuls les patients possèdent un carnet de vaccination personnel."}, status=status.HTTP_400_BAD_REQUEST)
        
        carnet, created = Carnet.objects.get_or_create(patient=user)
        serializer = self.get_serializer(carnet)
        return Response(serializer.data)
