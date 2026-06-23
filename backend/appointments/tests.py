from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from datetime import date, time, timedelta

from centers.models import Center
from seances.models import Session
from appointments.models import Appointment

User = get_user_model()

class AppointmentValidationTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        self.patient = User.objects.create_user(
            email="patient@test.com", password="password123", role="patient"
        )
        self.patient2 = User.objects.create_user(
            email="patient2@test.com", password="password123", role="patient"
        )
        
        self.center = Center.objects.create(nom="Centre Test", adresse="Adresse Test", telephone="123")
        self.session = Session.objects.create(
            date=date.today() + timedelta(days=5),
            heure=time(9, 0),
            capacite=1,
            centre=self.center
        )

        self.client.force_authenticate(user=self.patient)

    def test_prevent_double_booking(self):
        payload = {"seance_id": self.session.id}
        response = self.client.post("/api/appointments/", payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response2 = self.client.post("/api/appointments/", payload)
        self.assertEqual(response2.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Vous avez déjà un rendez-vous actif pour cette séance.", str(response2.data))

    def test_prevent_over_capacity(self):
        Appointment.objects.create(patient=self.patient, seance=self.session, statut='confirme')
        
        self.client.force_authenticate(user=self.patient2)
        payload = {"seance_id": self.session.id}
        response = self.client.post("/api/appointments/", payload)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Cette séance a atteint sa capacité maximale.", str(response.data))
