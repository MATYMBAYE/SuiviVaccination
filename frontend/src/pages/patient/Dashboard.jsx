import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Bell, Shield, Award, MapPin, Clock } from 'lucide-react';

const PatientDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('dashboard/');
        setStats(response.data);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger votre tableau de bord.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de votre espace...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;
  if (!stats) return null;

  const { kpis, next_appointment, reminders } = stats;

  // Calcul du rappel de rendez-vous dans les 30 minutes
  let appointmentReminder = null;
  if (next_appointment && next_appointment.statut !== 'realise' && next_appointment.statut !== 'annule') {
    const appDateTime = new Date(`${next_appointment.date}T${next_appointment.heure}`);
    const now = new Date();
    const diffMins = (appDateTime - now) / (1000 * 60);
    
    if (diffMins <= 30) {
      appointmentReminder = {
        id: 'apt-reminder',
        date_rappel: next_appointment.date,
        message: diffMins >= 0 
          ? `⚠️ Rappel Urgent : Votre rendez-vous au ${next_appointment.centre} commence dans ${Math.ceil(diffMins)} minutes (à ${next_appointment.heure.slice(0, 5)}).`
          : `⚠️ Rappel : Votre rendez-vous au ${next_appointment.centre} était programmé pour aujourd'hui à ${next_appointment.heure.slice(0, 5)}.`
      };
    }
  }

  const displayReminders = appointmentReminder ? [appointmentReminder, ...reminders] : reminders;

  return (
    <div>
      {appointmentReminder && (
        <div className="alert-banner warning" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem', animation: 'pulse 2s infinite' }}>
          <Bell size={24} style={{ color: 'var(--color-primary)' }} />
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--color-text-primary)' }}>
              {appointmentReminder.message}
            </strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              Veuillez vous présenter au centre de santé muni de votre pièce d'identité et de votre carnet.
            </div>
          </div>
        </div>
      )}
      
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon success"><Award size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.my_vaccinations_count}</div>
            <div className="stat-label">Doses administrées</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon" style={{ color: 'var(--color-accent)' }}><Bell size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.active_reminders_count + (appointmentReminder ? 1 : 0)}</div>
            <div className="stat-label">Rappels actifs</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.25rem' }}>Prochain Rendez-vous</h3>
          
          {next_appointment ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, justifyContent: 'center' }}>
              <div className="alert-banner success" style={{ margin: 0 }}>
                <Calendar size={20} />
                <div>
                  <strong>Séance confirmée le {new Date(next_appointment.date).toLocaleDateString()}</strong>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingLeft: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
                  <Clock size={16} style={{ color: 'var(--color-secondary)' }} />
                  <span>Heure : {next_appointment.heure.slice(0, 5)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
                  <MapPin size={16} style={{ color: 'var(--color-accent)' }} />
                  <span>Lieu : <strong>{next_appointment.centre}</strong></span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', paddingLeft: '1.25rem' }}>
                  Adresse : {next_appointment.adresse}
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Link to="/patient/appointments" className="btn btn-secondary" style={{ flex: 1 }}>Voir tous mes RDV</Link>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: '2rem 0', margin: 'auto' }}>
              <p style={{ marginBottom: '1.5rem' }}>Vous n'avez aucun rendez-vous planifié.</p>
              <Link to="/patient/book" className="btn btn-primary">Prendre rendez-vous en ligne</Link>
            </div>
          )}
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.25rem' }}>Prochains Rappels</h3>
          
          {displayReminders.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 'auto' }}>Aucun rappel actif.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
              {displayReminders.map(r => (
                <div key={r.id} className="alert-banner warning" style={{ margin: 0, padding: '0.75rem 1rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-accent)' }}>Rappel pour le {new Date(r.date_rappel).toLocaleDateString()}</span>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-primary)', marginTop: '0.25rem' }}>{r.message}</p>
                  </div>
                </div>
              ))}
              <Link to="/patient/reminders" style={{ display: 'block', textAlign: 'center', fontSize: '0.85rem', marginTop: 'auto', fontWeight: '600' }}>
                Gérer tous les rappels
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
