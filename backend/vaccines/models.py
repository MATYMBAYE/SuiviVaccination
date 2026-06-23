from django.db import models
from django.core.validators import MinValueValidator

class Vaccine(models.Model):
    nom = models.CharField(max_length=100)
    fabricant = models.CharField(max_length=100)
    nombre_doses = models.PositiveIntegerField(default=1)
    stock = models.IntegerField(default=0, validators=[MinValueValidator(0)])

    def __str__(self):
        return f"{self.nom} ({self.fabricant})"
