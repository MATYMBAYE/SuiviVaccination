from django.db import models
from django.conf import settings
from vaccines.models import Vaccine

class Vaccination(models.Model):
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='received_vaccinations')
    vaccin = models.ForeignKey(Vaccine, on_delete=models.CASCADE, related_name='administrations')
    agent = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recorded_vaccinations')
    date_vaccination = models.DateField()
    numero_dose = models.PositiveIntegerField()

    def __str__(self):
        return f"Dose {self.numero_dose} de {self.vaccin.nom} administrée à {self.patient.email}"

class Carnet(models.Model):
    patient = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='carnet')
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Carnet de vaccination de {self.patient.email}"
