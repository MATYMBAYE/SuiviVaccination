from rest_framework import serializers
from .models import Session
from centers.models import Center
from centers.serializers import CenterSerializer

class SessionSerializer(serializers.ModelSerializer):
    centre_id = serializers.PrimaryKeyRelatedField(
        queryset=Center.objects.all(), source='centre', write_only=True
    )
    centre = CenterSerializer(read_only=True)
    places_restantes = serializers.SerializerMethodField()

    class Meta:
        model = Session
        fields = ('id', 'date', 'heure', 'capacite', 'centre', 'centre_id', 'places_restantes')

    def get_places_restantes(self, obj):
        # Compte les rendez-vous actifs (en attente ou confirmés ou réalisés)
        count = obj.appointments.exclude(statut='annule').count()
        return max(0, obj.capacite - count)
