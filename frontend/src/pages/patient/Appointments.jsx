import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Calendar, Clock, MapPin, X } from 'lucide-react';

const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = async () => {
    try {
      const response = await api.get('appointments/');
      setAppointments(response.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger vos rendez-vous.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) {
      try {
        await api.patch(`appointments/${id}/`, { statut: 'annule' });
        fetchAppointments();
      } catch (err) {
        console.error(err);
        alert("Erreur lors de l'annulation du rendez-vous.");
      }
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de vos rendez-vous...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div>
      <h3 style={{ marginBottom: '1.5rem' }}>Mes Rendez-vous</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {appointments.map(a => {
          const isCancelable = a.statut === 'en_attente' || a.statut === 'confirme';
          return (
            <div key={a.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={18} style={{ color: 'var(--color-secondary)' }} />
                  <span style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>{new Date(a.seance.date).toLocaleDateString()}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} style={{ color: 'var(--color-accent)' }} />
                  <span>{a.seance.heure.slice(0, 5)}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={18} style={{ color: 'var(--color-secondary)' }} />
                  <div>
                    <strong style={{ color: 'var(--color-text-primary)', fontSize: '0.9rem' }}>{a.seance.centre.nom}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{a.seance.centre.adresse}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span className={`badge ${
                  a.statut === 'en_attente' ? 'badge-pending' : 
                  a.statut === 'confirme' ? 'badge-confirmed' : 
                  a.statut === 'realise' ? 'badge-success' : 'badge-danger'
                }`}>
                  {a.statut === 'en_attente' ? 'En attente' : a.statut === 'confirme' ? 'Confirmé' : a.statut === 'realise' ? 'Réalisé' : 'Annulé'}
                </span>

                {isCancelable && (
                  <button 
                    onClick={() => handleCancel(a.id)} 
                    className="btn btn-danger"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  >
                    <X size={14} />
                    <span>Annuler</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {appointments.length === 0 && (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
            Vous n'avez aucun historique de rendez-vous.
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsList;
