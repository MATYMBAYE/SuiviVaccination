from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()

class AuthTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_patient_registration(self):
        payload = {
            "nom": "Sarr",
            "prenom": "Ibrahima",
            "email": "ibrahima@test.com",
            "password": "password123"
        }
        response = self.client.post("/api/auth/register/", payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.filter(email="ibrahima@test.com").count(), 1)
        
        user = User.objects.get(email="ibrahima@test.com")
        self.assertEqual(user.role, "patient")
        self.assertIsNotNone(user.carnet)

    def test_login(self):
        User.objects.create_user(
            email="patient_test@test.com",
            password="password123",
            first_name="Test",
            last_name="Patient",
            role="patient"
        )
        payload = {
            "email": "patient_test@test.com",
            "password": "password123"
        }
        response = self.client.post("/api/auth/login/", payload)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("user", response.data)
        self.assertEqual(response.data["user"]["role"], "patient")
