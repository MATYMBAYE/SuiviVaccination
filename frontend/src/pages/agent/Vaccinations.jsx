import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Syringe, User, Award, CheckCircle } from 'lucide-react';

const VaccinationsManagement = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryPatient = searchParams.get('patient') || '';
  const queryAppointment = searchParams.get('appointment') || '';

  const [patients, setPatients] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [patientId, setPatientId] = useState(queryPatient);
  const [vaccinId, setVaccinId] = useState('');
  const [dateVaccination, setDateVaccination] = useState(new Date().toISOString().split('T')[0]);
  const [numeroDose, setNumeroDose] = useState(1);
  
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patRes, vacRes] = await Promise.all([
          api.get('users/'),
          api.get('vaccines/')
        ]);
        setPatients(patRes.data);
        setVaccines(vacRes.data);
        if (vacRes.data.length > 0) {
          setVaccinId(vacRes.data[0].id);
        }
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les formulaires de vaccination.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    setSubmitting(true);

    const payload = {
      patient_id: parseInt(patientId, 10),
      vaccin_id: parseInt(vaccinId, 10),
      date_vaccination: dateVaccination,
      numero_dose: parseInt(numeroDose, 10)
    };

    try {
      await api.post('vaccinations/', payload);

      if (queryAppointment) {
        await api.patch(`appointments/${queryAppointment}/`, { statut: 'realise' });
      }

      setSuccessMsg("La vaccination a été enregistrée avec succès ! Le stock a été décrémenté et le rappel a été programmé si nécessaire.");
      
      setTimeout(() => {
        navigate('/agent');
      }, 3000);
    } catch (err) {
      console.error(err);
      if (err.response?.data) {
        const errorData = err.response.data;
        if (typeof errorData === 'object') {
          const errMsg = Object.entries(errorData)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
            .join(' | ');
          setFormError(errMsg);
        } else {
          setFormError(errorData);
        }
      } else {
        setFormError("Erreur lors de l'enregistrement de la vaccination.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement du formulaire...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="stat-icon success" style={{ width: '40px', height: '40px' }}><Syringe size={20} /></div>
          <h3 className="glow-text">Enregistrer un acte de vaccination</h3>
        </div>

        {formError && <div className="alert-banner warning">{formError}</div>}
        {successMsg && (
          <div className="alert-banner success" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={18} />
              <span><strong>Enregistré !</strong></span>
            </div>
            <p style={{ fontSize: '0.85rem' }}>{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Sélectionner le Patient</label>
            <select 
              className="form-select" 
              value={patientId} 
              onChange={e => setPatientId(e.target.value)}
              required
              disabled={!!queryPatient}
            >
              <option value="">-- Choisir un patient --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.prenom} {p.nom} ({p.email})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Sélectionner le Vaccin</label>
            <select 
              className="form-select" 
              value={vaccinId} 
              onChange={e => setVaccinId(e.target.value)}
              required
            >
              {vaccines.map(v => (
                <option key={v.id} value={v.id}>{v.nom} ({v.fabricant}) - Stock: {v.stock}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Date de vaccination</label>
              <input 
                type="date" 
                className="form-input" 
                value={dateVaccination} 
                onChange={e => setDateVaccination(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Numéro de dose</label>
              <input 
                type="number" 
                className="form-input" 
                min="1" 
                max="5"
                value={numeroDose} 
                onChange={e => setNumeroDose(e.target.value)} 
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-success" 
            style={{ width: '100%', marginTop: '1.5rem', height: '46px' }}
            disabled={submitting || successMsg}
          >
            {submitting ? "Enregistrement en cours..." : "Valider et enregistrer la dose"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VaccinationsManagement;
