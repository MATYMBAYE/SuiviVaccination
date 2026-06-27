import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Award, Printer, Shield, CheckCircle, QrCode } from 'lucide-react';

const DigitalCarnet = () => {
  const [carnet, setCarnet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCarnet = async () => {
      try {
        const response = await api.get('carnets/me/');
        setCarnet(response.data);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger votre carnet numérique.");
      } finally {
        setLoading(false);
      }
    };
    fetchCarnet();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de votre carnet numérique...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;
  if (!carnet) return null;

  const { patient, date_creation, vaccinations } = carnet;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <h3>Mon Carnet de Vaccination</h3>
        <button onClick={handlePrint} className="btn btn-secondary">
          <Printer size={18} />
          <span>Imprimer mon Certificat</span>
        </button>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem', border: '1px solid var(--color-border-glow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem', borderBottom: '2px solid var(--color-border)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ background: 'var(--gradient-glow)', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={16} style={{ color: 'var(--color-bg)' }} />
              </div>
              <strong style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '0.8rem', color: 'var(--color-accent)' }}>Certificat Officiel de Vaccination</strong>
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '8px' }}>{patient.prenom} {patient.nom}</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>ID Patient : VAX-{patient.id}-{patient.nom.toUpperCase().slice(0, 3)}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>Carnet généré automatiquement le : {new Date(date_creation).toLocaleDateString()}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--color-border)', padding: '1rem', borderRadius: '12px' }}>
            <QrCode size={90} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-secondary)' }}>Vérification API</span>
          </div>
        </div>

        <div className="alert-banner success" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <CheckCircle size={22} style={{ color: 'var(--color-success)' }} />
          <div>
            <span style={{ fontSize: '0.9rem' }}>
              <strong>Statut : Carnet Actif.</strong> {vaccinations.length > 0 ? `${vaccinations.length} dose(s) enregistrée(s) au total.` : "Aucune dose enregistrée pour le moment."}
            </span>
          </div>
        </div>

        <h4 style={{ marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-secondary)' }}>Historique des doses injectées</h4>
        
        {vaccinations.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '1rem 0' }}>Aucune dose n'a encore été enregistrée dans votre carnet.</p>
        ) : (
          <div className="timeline" style={{ margin: '1rem 0 0 0' }}>
            {vaccinations.map((vax, idx) => (
              <div key={vax.id} className="timeline-item completed">
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <div className="timeline-date">Administré le {new Date(vax.date_vaccination).toLocaleDateString()}</div>
                  <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.1rem', fontWeight: '700' }}>{vax.vaccin.nom} (Dose {vax.numero_dose})</h4>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    <span>Fabricant : {vax.vaccin.fabricant}</span>
                    <span>•</span>
                    <span>Vacciné par : Dr/Agent {vax.agent.prenom} {vax.agent.nom}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DigitalCarnet;
