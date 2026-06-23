from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Appointment
from .serializers import AppointmentSerializer

class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Appointment.objects.none()
            
        if user.role in ['admin', 'agent']:
            return Appointment.objects.all().order_by('-date_creation')
        else:
            return Appointment.objects.filter(patient=user).order_by('-date_creation')

    def perform_create(self, serializer):
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user
        
        if user.role == 'patient' and instance.patient != user:
            return Response({"detail": "Vous n'êtes pas autorisé à supprimer ce rendez-vous."}, status=status.HTTP_403_FORBIDDEN)
            
        return super().destroy(request, *args, **kwargs)
