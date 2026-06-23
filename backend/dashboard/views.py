from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from datetime import date, datetime

from vaccines.models import Vaccine
from centers.models import Center
from seances.models import Session
from appointments.models import Appointment
from vaccinations.models import Vaccination
from reminders.models import Reminder

User = get_user_model()

class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, format=None):
        user = request.user
        
        if user.role == 'admin':
            return self.get_admin_stats()
        elif user.role == 'agent':
            return self.get_agent_stats(user)
        else:
            return self.get_patient_stats(user)

    def get_admin_stats(self):
        total_patients = User.objects.filter(role='patient').count()
        total_agents = User.objects.filter(role='agent').count()
        total_centers = Center.objects.count()
        total_vaccines = Vaccine.objects.count()
        total_vaccinations = Vaccination.objects.count()
        
        appointments_stats = Appointment.objects.values('statut').annotate(count=Count('id'))
        appointments_by_status = {item['statut']: item['count'] for item in appointments_stats}
        
        low_stock_vaccines = Vaccine.objects.filter(stock__lt=15).values('id', 'nom', 'fabricant', 'stock')
        
        vaccinations_by_date = Vaccination.objects.values('date_vaccination').annotate(count=Count('id')).order_by('-date_vaccination')[:7]
        vaccinations_chart = [{"date": str(item['date_vaccination']), "count": item['count']} for item in vaccinations_by_date]
        
        vaccines_stock = Vaccine.objects.all().values('nom', 'stock')
        stock_chart = [{"name": item['nom'], "stock": item['stock']} for item in vaccines_stock]

        return Response({
            "role": "admin",
            "kpis": {
                "total_patients": total_patients,
                "total_agents": total_agents,
                "total_centers": total_centers,
                "total_vaccines": total_vaccines,
                "total_vaccinations": total_vaccinations
            },
            "appointments_status": appointments_by_status,
            "low_stock_alerts": list(low_stock_vaccines),
            "charts": {
                "vaccinations_timeline": list(reversed(vaccinations_chart)),
                "stock_levels": list(stock_chart)
            }
        })

    def get_agent_stats(self, agent):
        today = date.today()
        
        todays_appointments = Appointment.objects.filter(seance__date=today).count()
        todays_pending_appointments = Appointment.objects.filter(seance__date=today, statut='en_attente').count()
        
        my_recorded_vaccinations = Vaccination.objects.filter(agent=agent).count()
        total_vaccinations = Vaccination.objects.count()
        todays_sessions = Session.objects.filter(date=today).count()

        low_stock = Vaccine.objects.filter(stock__lt=15).values('id', 'nom', 'stock')

        return Response({
            "role": "agent",
            "kpis": {
                "todays_appointments": todays_appointments,
                "todays_pending_appointments": todays_pending_appointments,
                "my_recorded_vaccinations": my_recorded_vaccinations,
                "total_vaccinations": total_vaccinations,
                "todays_sessions": todays_sessions
            },
            "low_stock_alerts": list(low_stock)
        })

    def get_patient_stats(self, patient):
        my_vaccinations = Vaccination.objects.filter(patient=patient).count()
        
        today = date.today()
        next_appointment = Appointment.objects.filter(patient=patient, seance__date__gte=today).exclude(statut='annule').order_by('seance__date', 'seance__heure').first()
        
        next_appointment_data = None
        if next_appointment:
            next_appointment_data = {
                "id": next_appointment.id,
                "date": str(next_appointment.seance.date),
                "heure": str(next_appointment.seance.heure),
                "centre": next_appointment.seance.centre.nom,
                "adresse": next_appointment.seance.centre.adresse,
                "statut": next_appointment.statut
            }
            
        active_reminders_count = Reminder.objects.filter(patient=patient, statut='en_attente').count()
        
        reminders = Reminder.objects.filter(patient=patient, statut='en_attente').order_by('date_rappel')[:3]
        reminders_list = [{
            "id": r.id,
            "date_rappel": str(r.date_rappel),
            "message": r.message
        } for r in reminders]

        return Response({
            "role": "patient",
            "kpis": {
                "my_vaccinations_count": my_vaccinations,
                "active_reminders_count": active_reminders_count,
            },
            "next_appointment": next_appointment_data,
            "reminders": reminders_list
        })
