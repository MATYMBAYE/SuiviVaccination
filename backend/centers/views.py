from rest_framework import viewsets, permissions
from .models import Center
from .serializers import CenterSerializer
from accounts.permissions import IsAdminUser

class CenterViewSet(viewsets.ModelViewSet):
    queryset = Center.objects.all().order_by('nom')
    serializer_class = CenterSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]
