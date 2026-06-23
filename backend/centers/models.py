from django.db import models

class Center(models.Model):
    nom = models.CharField(max_length=150)
    adresse = models.TextField()
    telephone = models.CharField(max_length=20)

    def __str__(self):
        return self.nom
