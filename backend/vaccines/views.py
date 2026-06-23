from rest_framework import viewsets, permissions
from .models import Vaccine
from .serializers import VaccineSerializer
from accounts.permissions import IsAdminUser

class VaccineViewSet(viewsets.ModelViewSet):
    queryset = Vaccine.objects.all().order_by('nom')
    serializer_class = VaccineSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]
