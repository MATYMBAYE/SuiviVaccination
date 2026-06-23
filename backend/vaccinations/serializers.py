from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Vaccination, Carnet
from vaccines.models import Vaccine
from vaccines.serializers import VaccineSerializer
from accounts.serializers import UserSerializer
from reminders.models import Reminder
from datetime import date, timedelta

User = get_user_model()

class VaccinationSerializer(serializers.ModelSerializer):
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='patient'), source='patient', write_only=True
    )
    patient = UserSerializer(read_only=True)
    
    vaccin_id = serializers.PrimaryKeyRelatedField(
        queryset=Vaccine.objects.all(), source='vaccin', write_only=True
    )
    vaccin = VaccineSerializer(read_only=True)
    
    agent = UserSerializer(read_only=True)

    class Meta:
        model = Vaccination
        fields = ('id', 'patient', 'patient_id', 'vaccin', 'vaccin_id', 'agent', 'date_vaccination', 'numero_dose')
        read_only_fields = ('id', 'agent')

    def validate(self, attrs):
        vaccin = attrs.get('vaccin')
        patient = attrs.get('patient')
        numero_dose = attrs.get('numero_dose')

        # 1. Validation de stock
        if self.instance is None:
            if vaccin.stock <= 0:
                raise serializers.ValidationError({"vaccin_id": "Le stock de ce vaccin est épuisé."})

        # 2. Validation du nombre de doses
        if numero_dose > vaccin.nombre_doses:
            raise serializers.ValidationError({"numero_dose": f"Ce vaccin ne nécessite que {vaccin.nombre_doses} dose(s)."})

        # 3. Validation de doublon de dose
        existing = Vaccination.objects.filter(patient=patient, vaccin=vaccin, numero_dose=numero_dose)
        if self.instance:
            existing = existing.exclude(id=self.instance.id)
        if existing.exists():
            raise serializers.ValidationError({"numero_dose": f"La dose {numero_dose} de ce vaccin a déjà été enregistrée pour ce patient."})

        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        validated_data['agent'] = request.user if request else None
        
        # Décrémentation automatique du stock
        vaccin = validated_data['vaccin']
        vaccin.stock -= 1
        vaccin.save()
        
        # Enregistrement de la vaccination
        vaccination = super().create(validated_data)
        
        # Génération d'un rappel automatique si des doses futures sont nécessaires
        if vaccination.numero_dose < vaccin.nombre_doses:
            next_dose = vaccination.numero_dose + 1
            rappel_date = vaccination.date_vaccination + timedelta(days=21) # 21 jours par défaut
            Reminder.objects.create(
                patient=vaccination.patient,
                vaccination=vaccination,
                date_rappel=rappel_date,
                message=f"Rappel : Il est temps de planifier votre dose {next_dose} pour le vaccin {vaccin.nom} (fabricant : {vaccin.fabricant}).",
                statut='en_attente'
            )
            
        return vaccination

class CarnetSerializer(serializers.ModelSerializer):
    patient = UserSerializer(read_only=True)
    vaccinations = serializers.SerializerMethodField()

    class Meta:
        model = Carnet
        fields = ('id', 'patient', 'date_creation', 'vaccinations')

    def get_vaccinations(self, obj):
        vaccinations = Vaccination.objects.filter(patient=obj.patient).order_by('date_vaccination', 'numero_dose')
        return VaccinationSerializer(vaccinations, many=True).data
