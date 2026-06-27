import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, MapPin, Clock, CheckCircle } from 'lucide-react';

const BookAppointment = () => {
  const [centers, setCenters] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cntrRes, sessRes] = await Promise.all([
          api.get('centers/'),
          api.get('seances/')
        ]);
        setCenters(cntrRes.data);
        setSessions(sessRes.data);
        if (cntrRes.data.length > 0) {
          setSelectedCenter(cntrRes.data[0].id.toString());
        }
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les séances disponibles.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleBook = async (sessionId) => {
    setBookingError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await api.post('appointments/', { seance_id: sessionId });
      setSuccessMsg("Votre rendez-vous a été enregistré avec succès !");
      setTimeout(() => {
        navigate('/patient/appointments');
      }, 2500);
    } catch (err) {
      console.error(err);
      setBookingError(err.response?.data?.[0] || err.response?.data?.detail || "Erreur lors de la réservation.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSessions = sessions.filter(s => s.centre.id.toString() === selectedCenter);

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement des créneaux disponibles...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.25rem' }} className="glow-text">Prendre rendez-vous pour une vaccination</h3>
        
        {bookingError && <div className="alert-banner warning">{bookingError}</div>}
        {successMsg && (
          <div className="alert-banner success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Choisissez un centre de santé</label>
          <select 
            className="form-select" 
            value={selectedCenter} 
            onChange={e => setSelectedCenter(e.target.value)}
          >
            {centers.map(c => (
              <option key={c.id} value={c.id}>{c.nom} ({c.adresse})</option>
            ))}
          </select>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Séances disponibles dans ce centre</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredSessions.map(s => {
          const isFull = s.places_restantes === 0;
          return (
            <div key={s.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={18} style={{ color: 'var(--color-secondary)' }} />
                  <span style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>{new Date(s.date).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} style={{ color: 'var(--color-accent)' }} />
                  <span>{s.heure.slice(0, 5)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={18} style={{ color: 'var(--color-secondary)' }} />
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>{s.centre.nom}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span className={`badge ${isFull ? 'badge-danger' : 'badge-success'}`}>
                  {s.places_restantes} / {s.capacite} places
                </span>
                
                <button 
                  onClick={() => handleBook(s.id)} 
                  className={`btn ${isFull ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={isFull || submitting || successMsg}
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                >
                  {isFull ? 'Complet' : 'Réserver'}
                </button>
              </div>
            </div>
          );
        })}
        
        {filteredSessions.length === 0 && (
          <div className="glass-card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
            Aucune séance de vaccination n'est actuellement planifiée pour ce centre de santé.
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;
