import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, X, Calendar } from 'lucide-react';

const SessionsManagement = () => {
  const [sessions, setSessions] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);

  const [centreId, setCentreId] = useState('');
  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [capacite, setCapacite] = useState(15);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [sessRes, cntrRes] = await Promise.all([
        api.get('seances/'),
        api.get('centers/')
      ]);
      setSessions(sessRes.data);
      setCenters(cntrRes.data);
      if (cntrRes.data.length > 0) {
        setCentreId(cntrRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les données des séances.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingSession(null);
    setDate('');
    setHeure('');
    setCapacite(15);
    if (centers.length > 0) setCentreId(centers[0].id);
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (sess) => {
    setEditingSession(sess);
    setDate(sess.date);
    setHeure(sess.heure.slice(0, 5));
    setCapacite(sess.capacite);
    setCentreId(sess.centre.id);
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette séance de vaccination ?")) {
      try {
        await api.delete(`seances/${id}/`);
        setSessions(sessions.filter(s => s.id !== id));
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la suppression de la séance.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    
    const payload = {
      centre_id: parseInt(centreId, 10),
      date,
      heure,
      capacite: parseInt(capacite, 10)
    };

    try {
      if (editingSession) {
        const response = await api.put(`seances/${editingSession.id}/`, payload);
        setSessions(sessions.map(s => s.id === editingSession.id ? response.data : s));
      } else {
        const response = await api.post('seances/', payload);
        setSessions([response.data, ...sessions]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.detail || "Erreur lors de l'enregistrement de la séance.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement des séances...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h3>Planification des Séances de Vaccination</h3>
        <button onClick={handleOpenAdd} className="btn btn-primary" disabled={centers.length === 0}>
          <Plus size={18} />
          <span>Planifier une Séance</span>
        </button>
      </div>

      {centers.length === 0 && (
        <div className="alert-banner warning">
          Veuillez d'abord ajouter des centres de santé dans l'espace administrateur pour planifier des séances.
        </div>
      )}

      <div className="glass-card" style={{ padding: 0 }}>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Heure</th>
                <th>Centre de Santé</th>
                <th>Capacité Max</th>
                <th>Places Restantes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                      <Calendar size={16} style={{ color: 'var(--color-secondary)' }} />
                      <span>{s.date}</span>
                    </div>
                  </td>
                  <td>{s.heure.slice(0, 5)}</td>
                  <td>{s.centre?.nom}</td>
                  <td>{s.capacite} personnes</td>
                  <td>
                    <span className={`badge ${s.places_restantes === 0 ? 'badge-danger' : 'badge-success'}`}>
                      {s.places_restantes} / {s.capacite} places
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleOpenEdit(s)} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '8px' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="btn btn-danger" style={{ padding: '0.4rem', borderRadius: '8px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ fontStyle: 'italic', textAlign: 'center' }}>Aucune séance planifiée pour le moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={() => setShowModal(false)} className="modal-close"><X size={20} /></button>
            <h3 style={{ marginBottom: '1.5rem' }} className="glow-text">
              {editingSession ? "Modifier la séance" : "Planifier une séance"}
            </h3>
            
            {formError && <div className="alert-banner warning" style={{ fontSize: '0.85rem' }}>{formError}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Centre de Santé</label>
                <select className="form-select" value={centreId} onChange={e => setCentreId(e.target.value)}>
                  {centers.map(c => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-input" required value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Heure</label>
                  <input type="time" className="form-input" required value={heure} onChange={e => setHeure(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Capacité (personnes max)</label>
                <input type="number" className="form-input" required min="1" value={capacite} onChange={e => setCapacite(e.target.value)} />
              </div>
              
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                {submitting ? "Planification..." : "Planifier la séance"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionsManagement;
