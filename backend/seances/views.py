from rest_framework import viewsets, permissions
from .models import Session
from .serializers import SessionSerializer
from accounts.permissions import IsAgentOrAdminUser

class SessionViewSet(viewsets.ModelViewSet):
    queryset = Session.objects.all().order_by('date', 'heure')
    serializer_class = SessionSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsAgentOrAdminUser()]
