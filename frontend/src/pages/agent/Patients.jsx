import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, User, Shield, Calendar, Award } from 'lucide-react';

const PatientsDirectory = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [carnet, setCarnet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingCarnet, setLoadingCarnet] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('users/');
        setPatients(response.data);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger l'annuaire des patients.");
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const handleSelectPatient = async (patient) => {
    setSelectedPatient(patient);
    setLoadingCarnet(true);
    setCarnet(null);
    try {
      const response = await api.get(`carnets/?patient_id=${patient.id}`);
      const patientCarnet = response.data.find(c => c.patient.id === patient.id);
      if (patientCarnet) {
        setCarnet(patientCarnet);
      } else {
        setCarnet({ patient, vaccinations: [] });
      }
    } catch (err) {
      console.error(err);
      setCarnet({ patient, vaccinations: [] });
    } finally {
      setLoadingCarnet(false);
    }
  };

  const filteredPatients = patients.filter(p => {
    const name = `${p.prenom} ${p.nom}`.toLowerCase();
    const email = p.email.toLowerCase();
    const query = searchTerm.toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement de l'annuaire...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '2rem' }}>
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', height: 'fit-content' }}>
        <h3>Annuaire des Patients</h3>
        
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            className="form-input" 
            placeholder="Rechercher par nom ou email..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '450px', overflowY: 'auto' }}>
          {filteredPatients.map(p => (
            <div 
              key={p.id} 
              onClick={() => handleSelectPatient(p)}
              className="glass-card" 
              style={{ 
                margin: 0, 
                padding: '1rem', 
                cursor: 'pointer', 
                borderColor: selectedPatient?.id === p.id ? 'var(--color-accent)' : 'var(--color-border)',
                background: selectedPatient?.id === p.id ? 'rgba(63, 250, 213, 0.05)' : 'rgba(15, 3, 92, 0.4)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <User size={18} style={{ color: 'var(--color-secondary)' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700' }}>{p.prenom} {p.nom}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{p.email}</span>
                </div>
              </div>
            </div>
          ))}
          {filteredPatients.length === 0 && (
            <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>Aucun patient trouvé.</p>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ minHeight: '300px' }}>
        {!selectedPatient ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '3rem 0' }}>
            Sélectionnez un patient dans la liste pour consulter son carnet de vaccination numérique.
          </div>
        ) : loadingCarnet ? (
          <div style={{ color: 'var(--color-secondary)' }}>Chargement du carnet vaccinal...</div>
        ) : carnet ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', justifyItems: 'center', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Carnet Vaccinal Numérique</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '4px' }}>{carnet.patient.prenom} {carnet.patient.nom}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-accent)' }}>Créé le : {new Date(carnet.date_creation).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', background: 'var(--gradient-glow)', padding: '0.5rem', borderRadius: '10px' }}>
                <Award size={32} style={{ color: 'var(--color-bg)' }} />
              </div>
            </div>

            {carnet.vaccinations.length === 0 ? (
              <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                Aucun acte de vaccination n'a été enregistré pour ce patient.
              </div>
            ) : (
              <div className="timeline">
                {carnet.vaccinations.map((vax, idx) => (
                  <div key={idx} className="timeline-item completed">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="timeline-date">Le {new Date(vax.date_vaccination).toLocaleDateString()}</div>
                      <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.05rem', fontWeight: '700' }}>{vax.vaccin.nom} - Dose {vax.numero_dose}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                        Fabricant : {vax.vaccin.fabricant} | Administré par : {vax.agent.prenom} {vax.agent.nom}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default PatientsDirectory;
