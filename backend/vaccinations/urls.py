from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VaccinationViewSet, CarnetViewSet

router = DefaultRouter()
router.register(r'vaccinations', VaccinationViewSet, basename='vaccination')
router.register(r'carnets', CarnetViewSet, basename='carnet')

urlpatterns = [
    path('', include(router.urls)),
]
