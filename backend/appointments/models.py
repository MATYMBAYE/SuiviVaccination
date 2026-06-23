from django.db import models
from django.conf import settings
from seances.models import Session

class Appointment(models.Model):
    STATUS_CHOICES = (
        ('en_attente', 'En attente'),
        ('confirme', 'Confirmé'),
        ('annule', 'Annulé'),
        ('realise', 'Réalisé'),
    )
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='appointments')
    seance = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='appointments')
    statut = models.CharField(max_length=20, choices=STATUS_CHOICES, default='en_attente')
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"RDV de {self.patient.email} pour {self.seance} ({self.statut})"
