import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ShieldAlert, Award, CalendarCheck } from 'lucide-react';

const Home = () => {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <header style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'var(--gradient-glow)', width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={24} style={{ color: 'var(--color-bg)' }} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-title)' }} className="glow-text">SuiviVaccination</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login" className="btn btn-secondary">Connexion</Link>
          <Link to="/register" className="btn btn-primary">Inscription Patient</Link>
        </div>
      </header>

      <main style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4rem', alignItems: 'center', marginBottom: '6rem' }}>
        <div>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>
            Gérez vos <span className="glow-text">Vaccinations</span> en toute simplicité
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.15rem', marginBottom: '2.5rem', maxWidth: '600px' }}>
            SuiviVaccination est la plateforme nationale de suivi et d'enregistrement vaccinal. Prenez rendez-vous, accédez à votre carnet de vaccination numérique et recevez des rappels pour vos futures doses.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }}>Créer mon Carnet Numérique</Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }}>Se connecter</Link>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="stat-icon"><CalendarCheck size={24} /></div>
            <h3>Rendez-vous</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Réservez des créneaux de vaccination en ligne dans le centre le plus proche.</p>
          </div>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="stat-icon" style={{ color: 'var(--color-success)', borderColor: 'rgba(97, 250, 173, 0.3)' }}><Award size={24} /></div>
            <h3>Carnet Digital</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Consultez votre historique et téléchargez votre certificat de vaccination officiel.</p>
          </div>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', gridColumn: 'span 2' }}>
            <div className="stat-icon" style={{ color: 'var(--color-accent)', borderColor: 'rgba(63, 250, 213, 0.3)' }}><ShieldAlert size={24} /></div>
            <h3>Optimisation des Rappels</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Ne manquez plus aucune dose ! Notre système calcule automatiquement l'échéance de vos doses de rappel et vous alerte par notification.</p>
          </div>
        </div>
      </main>

      <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--color-border)', paddingTop: '2rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
        <p>© 2026 SuiviVaccination. Développé par Maty MBAYE pour l'examen Django REST Framework & React.</p>
      </footer>
    </div>
  );
};

export default Home;
