from rest_framework import serializers
from .models import Reminder
from accounts.serializers import UserSerializer
from vaccinations.serializers import VaccinationSerializer

class ReminderSerializer(serializers.ModelSerializer):
    patient = UserSerializer(read_only=True)
    
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='patient'), source='patient', required=False
    )
    vaccination = VaccinationSerializer(read_only=True)

    class Meta:
        model = Reminder
        fields = ('id', 'patient', 'patient_id', 'vaccination', 'date_rappel', 'message', 'statut')
        read_only_fields = ('id', 'vaccination')

    def validate(self, attrs):
        request = self.context.get('request')
        user = request.user if request else None

        patient = attrs.get('patient')
        if not patient:
            if user and user.role == 'patient':
                attrs['patient'] = user
            else:
                raise serializers.ValidationError({"patient_id": "Le patient doit être spécifié."})

        return attrs
