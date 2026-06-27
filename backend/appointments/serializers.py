from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import datetime
from .models import Appointment
from seances.models import Session
from seances.serializers import SessionSerializer
from accounts.serializers import UserSerializer

User = get_user_model()

class AppointmentSerializer(serializers.ModelSerializer):
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='patient'), source='patient', required=False
    )
    patient = UserSerializer(read_only=True)
    
    seance_id = serializers.PrimaryKeyRelatedField(
        queryset=Session.objects.all(), source='seance', write_only=True
    )
    seance = SessionSerializer(read_only=True)

    class Meta:
        model = Appointment
        fields = ('id', 'patient', 'patient_id', 'seance', 'seance_id', 'statut', 'date_creation')
        read_only_fields = ('id', 'date_creation')

    def validate(self, attrs):
        request = self.context.get('request')
        user = request.user if request else None

        # Patient defaults to request.user if not specified
        patient = attrs.get('patient')
        if not patient:
            if user and user.role == 'patient':
                patient = user
                attrs['patient'] = user
            else:
                raise serializers.ValidationError({"patient_id": "Le patient doit être spécifié."})

        seance = attrs.get('seance')

        # 1. Validation : Un patient ne peut pas réserver deux fois le même créneau.
        existing = Appointment.objects.filter(patient=patient, seance=seance).exclude(statut='annule')
        if self.instance:
            existing = existing.exclude(id=self.instance.id)
        if existing.exists():
            raise serializers.ValidationError("Vous avez déjà un rendez-vous actif pour cette séance.")

        # 2. Validation : Une séance ne peut dépasser sa capacité maximale.
        # Seulement si on crée ou si on remet actif un RDV annulé
        status_value = attrs.get('statut', 'en_attente')
        if status_value != 'annule':
            active_count = seance.appointments.exclude(statut='annule')
            if self.instance:
                active_count = active_count.exclude(id=self.instance.id)
            if active_count.count() >= seance.capacite:
                raise serializers.ValidationError("Cette séance a atteint sa capacité maximale.")

        # 3. Validation : La séance ne doit pas être dans le passé (uniquement pour la création de nouveaux rendez-vous)
        if not self.instance:
            session_datetime = datetime.combine(seance.date, seance.heure)
            from django.conf import settings
            if settings.USE_TZ:
                session_datetime = timezone.make_aware(session_datetime)
                current_time = timezone.now()
            else:
                current_time = datetime.now()

            if session_datetime < current_time:
                raise serializers.ValidationError("Il n'est pas possible de prendre rendez-vous pour une séance dont la date et l'heure sont déjà passées.")

        return attrs

