import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Bell, Calendar, CheckCircle, Clock } from 'lucide-react';

const RemindersList = () => {
  const [reminders, setReminders] = useState([]);
  const [nextAppointment, setNextAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const [remindersRes, dashboardRes] = await Promise.all([
          api.get('reminders/'),
          api.get('dashboard/')
        ]);
        setReminders(remindersRes.data);
        setNextAppointment(dashboardRes.data.next_appointment);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les rappels.");
      } finally {
        setLoading(false);
      }
    };
    fetchReminders();
  }, []);

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de vos rappels...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  // Calcul du rappel de rendez-vous dans les 30 minutes
  let appointmentReminder = null;
  if (nextAppointment && nextAppointment.statut !== 'realise' && nextAppointment.statut !== 'annule') {
    const appDateTime = new Date(`${nextAppointment.date}T${nextAppointment.heure}`);
    const now = new Date();
    const diffMins = (appDateTime - now) / (1000 * 60);
    
    if (diffMins <= 30) {
      appointmentReminder = {
        id: 'apt-reminder',
        date_rappel: nextAppointment.date,
        message: diffMins >= 0 
          ? `⚠️ Rappel Urgent : Votre rendez-vous au ${nextAppointment.centre} commence dans ${Math.ceil(diffMins)} minutes (à ${nextAppointment.heure.slice(0, 5)}).`
          : `⚠️ Rappel : Votre rendez-vous au ${nextAppointment.centre} était programmé pour aujourd'hui à ${nextAppointment.heure.slice(0, 5)}.`,
        statut: 'en_attente',
        isAppointment: true
      };
    }
  }

  const displayReminders = appointmentReminder ? [appointmentReminder, ...reminders] : reminders;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '1.5rem' }}>Mes Rappels de Vaccination</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {displayReminders.map(r => (
          <div key={r.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
              <div 
                className="stat-icon" 
                style={{ 
                  color: r.statut === 'realise' ? 'var(--color-success)' : 'var(--color-accent)', 
                  borderColor: r.statut === 'realise' ? 'rgba(97, 250, 173, 0.3)' : 'rgba(63, 250, 213, 0.3)',
                  marginTop: '0.25rem'
                }}
              >
                {r.statut === 'realise' ? <CheckCircle size={22} /> : <Bell size={22} />}
              </div>
              
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-secondary)' }}>
                  Échéance : le {new Date(r.date_rappel).toLocaleDateString()}
                </span>
                <p style={{ fontSize: '1rem', color: 'var(--color-text-primary)', marginTop: '0.25rem' }}>{r.message}</p>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                  <span>Statut : {r.isAppointment ? 'Rendez-vous imminent' : r.statut === 'realise' ? 'Dose administrée' : 'En attente de planification'}</span>
                </div>
              </div>
            </div>

            {r.statut !== 'realise' && (
              r.isAppointment ? (
                <button 
                  onClick={() => navigate('/patient/appointments')} 
                  className="btn btn-success"
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                >
                  <Clock size={16} />
                  <span>Détails RDV</span>
                </button>
              ) : (
                <button 
                  onClick={() => navigate('/patient/book')} 
                  className="btn btn-primary"
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                >
                  <Calendar size={16} />
                  <span>Prendre RDV</span>
                </button>
              )
            )}
          </div>
        ))}

        {displayReminders.length === 0 && (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
            Vous n'avez aucun rappel de vaccination actif.
          </div>
        )}
      </div>
    </div>
  );
};

export default RemindersList;
