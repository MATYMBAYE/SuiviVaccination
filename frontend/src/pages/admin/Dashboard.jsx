import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, Shield, MapPin, Syringe, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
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
        setError("Impossible de charger les statistiques.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement du tableau de bord...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;
  if (!stats) return null;

  const { kpis, appointments_status, low_stock_alerts, charts } = stats;

  return (
    <div>
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon"><Users size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.total_patients}</div>
            <div className="stat-label">Patients</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon"><Users size={24} style={{ color: 'var(--color-accent)' }} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.total_agents}</div>
            <div className="stat-label">Agents de santé</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon"><MapPin size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.total_centers}</div>
            <div className="stat-label">Centres</div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon success"><CheckCircle size={24} /></div>
          <div className="stat-info">
            <div className="stat-value">{kpis.total_vaccinations}</div>
            <div className="stat-label">Vaccinations</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem' }}>Niveaux des stocks par vaccin</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem 0' }}>
            {charts.stock_levels.map((item, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  <span>{item.name}</span>
                  <span style={{ fontWeight: '700', color: item.stock < 15 ? '#ef4444' : 'var(--color-success)' }}>{item.stock} doses</span>
                </div>
                <div style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                  <div 
                    style={{ 
                      width: `${Math.min(100, (item.stock / 60) * 100)}%`, 
                      height: '100%', 
                      background: item.stock < 15 ? 'linear-gradient(90deg, #ef4444, #f97316)' : 'var(--gradient-glow)', 
                      borderRadius: '6px',
                      transition: 'width 1s ease'
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} style={{ color: '#f59e0b' }} />
            <span>Alertes Stocks</span>
          </h3>
          
          {low_stock_alerts.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 'auto' }}>Aucune alerte de stock en cours.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', flex: 1 }}>
              {low_stock_alerts.map((vax) => (
                <div key={vax.id} className="alert-banner warning" style={{ margin: 0, padding: '0.75rem 1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>{vax.nom}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Fabricant : {vax.fabricant}</span>
                    </div>
                    <span className="badge badge-danger" style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem' }}>{vax.stock} restants</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem' }}>Statut des Rendez-vous</h3>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Statut</th>
                <th>Nombre</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span className="badge badge-pending">En attente</span></td>
                <td>{appointments_status.en_attente || 0}</td>
              </tr>
              <tr>
                <td><span className="badge badge-confirmed">Confirmé</span></td>
                <td>{appointments_status.confirme || 0}</td>
              </tr>
              <tr>
                <td><span className="badge badge-danger">Annulé</span></td>
                <td>{appointments_status.annule || 0}</td>
              </tr>
              <tr>
                <td><span className="badge badge-success">Réalisé</span></td>
                <td>{appointments_status.realise || 0}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
