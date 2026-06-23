from django.db import models
from django.conf import settings
from vaccinations.models import Vaccination

class Reminder(models.Model):
    STATUS_CHOICES = (
        ('en_attente', 'En attente'),
        ('envoye', 'Envoyé'),
        ('realise', 'Réalisé'),
    )
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reminders')
    vaccination = models.ForeignKey(Vaccination, on_delete=models.SET_NULL, null=True, blank=True, related_name='reminders')
    date_rappel = models.DateField()
    message = models.TextField()
    statut = models.CharField(max_length=20, choices=STATUS_CHOICES, default='en_attente')

    def __str__(self):
        return f"Rappel pour {self.patient.email} le {self.date_rappel} ({self.statut})"
