import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Syringe, Check, X, AlertTriangle, User } from 'lucide-react';

const AgentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [statsRes, apptsRes] = await Promise.all([
        api.get('dashboard/'),
        api.get('appointments/')
      ]);
      setStats(statsRes.data);
      const todayStr = new Date().toISOString().split('T')[0];
      const todayAppts = apptsRes.data.filter(a => a.seance.date === todayStr);
      setAppointments(todayAppts);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les données de l'agent.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      await api.patch(`appointments/${appointmentId}/`, { statut: newStatus });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la mise à jour du rendez-vous.");
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de l'espace Agent...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;
  if (!stats) return null;

  const { kpis, low_stock_alerts } = stats;

  return (
    <div>
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon"><Calendar size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.todays_appointments}</div>
            <div className="stat-label">RDV aujourd'hui</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon" style={{ color: 'var(--color-accent)' }}><Calendar size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.todays_pending_appointments}</div>
            <div className="stat-label">RDV en attente</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon success"><Syringe size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.my_recorded_vaccinations}</div>
            <div className="stat-label">Mes vaccinations</div>
          </div>
        </div>
      </div>

      {low_stock_alerts.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          {low_stock_alerts.map(vax => (
            <div key={vax.id} className="alert-banner warning" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} style={{ color: '#f59e0b' }} />
                <span>Alerte stock bas : Le vaccin <strong>{vax.nom}</strong> ne possède plus que {vax.stock} doses en stock.</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem' }}>Rendez-vous du jour</h3>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Heure</th>
                <th>Centre</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={16} />
                      <span>{a.patient.prenom} {a.patient.nom} ({a.patient.email})</span>
                    </div>
                  </td>
                  <td>{a.seance.heure}</td>
                  <td>{a.seance.centre.nom}</td>
                  <td>
                    <span className={`badge ${
                      a.statut === 'en_attente' ? 'badge-pending' : 
                      a.statut === 'confirme' ? 'badge-confirmed' : 
                      a.statut === 'realise' ? 'badge-success' : 'badge-danger'
                    }`}>
                      {a.statut === 'en_attente' ? 'En attente' : a.statut === 'confirme' ? 'Confirmé' : a.statut === 'realise' ? 'Réalisé' : 'Annulé'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {a.statut === 'en_attente' && (
                        <button 
                          onClick={() => handleUpdateStatus(a.id, 'confirme')} 
                          className="btn btn-primary" 
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem' }}
                          title="Confirmer"
                        >
                          <Check size={14} />
                        </button>
                      )}
                      {a.statut === 'confirme' && (
                        <button 
                          onClick={() => {
                            navigate(`/agent/vaccinations?patient=${a.patient.id}&appointment=${a.id}`);
                          }} 
                          className="btn btn-success" 
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem' }}
                          title="Enregistrer Vaccination"
                        >
                          <Syringe size={14} />
                          <span>Vacciner</span>
                        </button>
                      )}
                      {a.statut !== 'realise' && a.statut !== 'annule' && (
                        <button 
                          onClick={() => handleUpdateStatus(a.id, 'annule')} 
                          className="btn btn-danger" 
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem' }}
                          title="Annuler"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ fontStyle: 'italic', textAlign: 'center' }}>Aucun rendez-vous planifié aujourd'hui.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
