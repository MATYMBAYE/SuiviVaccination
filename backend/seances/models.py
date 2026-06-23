from django.db import models
from centers.models import Center

class Session(models.Model):
    date = models.DateField()
    heure = models.TimeField()
    capacite = models.PositiveIntegerField()
    centre = models.ForeignKey(Center, on_delete=models.CASCADE, related_name='seances')

    def __str__(self):
        return f"{self.centre.nom} le {self.date} à {self.heure}"
