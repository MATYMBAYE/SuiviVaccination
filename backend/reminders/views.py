from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Reminder
from .serializers import ReminderSerializer
from accounts.permissions import IsAgentOrAdminUser

class ReminderViewSet(viewsets.ModelViewSet):
    serializer_class = ReminderSerializer

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAgentOrAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Reminder.objects.none()
            
        if user.role in ['admin', 'agent']:
            return Reminder.objects.all().order_by('statut', 'date_rappel')
        else:
            return Reminder.objects.filter(patient=user).order_by('statut', 'date_rappel')

    @action(detail=True, methods=['post'], url_path='mark-realised')
    def mark_realised(self, request, pk=None):
        reminder = self.get_object()
        reminder.statut = 'realise'
        reminder.save()
        return Response({'status': 'rappel marqué comme réalisé'})
