from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import date, time, timedelta

from vaccines.models import Vaccine
from centers.models import Center
from seances.models import Session
from appointments.models import Appointment
from vaccinations.models import Vaccination, Carnet
from reminders.models import Reminder

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with sample users and mock data for SuiviVaccination'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # 1. Nettoyer les données existantes
        Reminder.objects.all().delete()
        Vaccination.objects.all().delete()
        Carnet.objects.all().delete()
        Appointment.objects.all().delete()
        Session.objects.all().delete()
        Center.objects.all().delete()
        Vaccine.objects.all().delete()
        User.objects.all().delete()

        # 2. Création des Utilisateurs de démo
        admin = User.objects.create_superuser(
            email='admin@test.com',
            password='admin123',
            first_name='Felix',
            last_name='Diop',
            role='admin'
        )
        
        agent = User.objects.create_user(
            email='agent@test.com',
            password='agent123',
            first_name='Astou',
            last_name='Fall',
            role='agent'
        )
        
        patient = User.objects.create_user(
            email='patient@test.com',
            password='patient123',
            first_name='Malick',
            last_name='Diallo',
            role='patient'
        )

        p2 = User.objects.create_user(
            email='patient2@test.com',
            password='patient123',
            first_name='Malick',
            last_name='Diallo',
            role='patient'
        )
        p3 = User.objects.create_user(
            email='patient3@test.com',
            password='patient123',
            first_name='Malick',
            last_name='Diallo',
            role='patient'
        )

        self.stdout.write('Utilisateurs créés: admin@test.com, agent@test.com, patient@test.com')

        # 3. Création des Vaccins
        pfizer = Vaccine.objects.create(nom='Pfizer-BioNTech', fabricant='Pfizer', nombre_doses=2, stock=50)
        moderna = Vaccine.objects.create(nom='Moderna', fabricant='Moderna', nombre_doses=2, stock=8) # Alerte stock bas
        astra = Vaccine.objects.create(nom='AstraZeneca', fabricant='AstraZeneca', nombre_doses=2, stock=30)
        jj = Vaccine.objects.create(nom='Janssen', fabricant='Johnson & Johnson', nombre_doses=1, stock=25)

        self.stdout.write('Vaccins créés: Pfizer, Moderna, AstraZeneca, Janssen')

        # 4. Création des Centres de santé
        centre_dakar = Center.objects.create(nom='Centre de Santé de Dakar', adresse='Avenue Blaise Diagne, Dakar', telephone='+221 33 824 12 34')
        centre_almadies = Center.objects.create(nom='Clinique des Almadies', adresse='Route des Almadies, Dakar', telephone='+221 33 869 56 78')
        
        self.stdout.write('Centres créés: Dakar, Almadies')

        # 5. Création des Séances
        today = date.today()
        session1 = Session.objects.create(date=today, heure=time(9, 0), capacite=10, centre=centre_dakar)
        session2 = Session.objects.create(date=today, heure=time(14, 0), capacite=15, centre=centre_dakar)
        session3 = Session.objects.create(date=today + timedelta(days=1), heure=time(10, 0), capacite=8, centre=centre_almadies)
        session4 = Session.objects.create(date=today + timedelta(days=2), heure=time(11, 0), capacite=20, centre=centre_dakar)

        self.stdout.write('Séances créées')

        # 6. Création des Rendez-vous
        Appointment.objects.create(patient=patient, seance=session1, statut='realise')
        Appointment.objects.create(patient=p2, seance=session2, statut='confirme')
        Appointment.objects.create(patient=p3, seance=session3, statut='en_attente')
        Appointment.objects.create(patient=patient, seance=session4, statut='en_attente')

        self.stdout.write('Rendez-vous créés')

        # 7. Création des Vaccinations et Rappels
        vax1 = Vaccination.objects.create(
            patient=patient,
            vaccin=pfizer,
            agent=agent,
            date_vaccination=today - timedelta(days=21),
            numero_dose=1
        )
        
        reminder = Reminder.objects.filter(patient=patient, vaccination=vax1).first()
        if reminder:
            reminder.date_rappel = today
            reminder.message = "Rappel : Il est temps de planifier votre dose 2 pour le vaccin Pfizer-BioNTech."
            reminder.save()

        Vaccination.objects.create(
            patient=p2,
            vaccin=jj,
            agent=agent,
            date_vaccination=today - timedelta(days=5),
            numero_dose=1
        )

        self.stdout.write('Vaccinations et rappels créés')
        self.stdout.write(self.style.SUCCESS('Base de données initialisée avec succès !'))
