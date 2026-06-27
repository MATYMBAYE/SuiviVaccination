import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const CentersManagement = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingCenter, setEditingCenter] = useState(null);
  
  const [nom, setNom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [telephone, setTelephone] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCenters = async () => {
    try {
      const response = await api.get('centers/');
      setCenters(response.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les centres.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  const handleOpenAdd = () => {
    setEditingCenter(null);
    setNom('');
    setAdresse('');
    setTelephone('');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (center) => {
    setEditingCenter(center);
    setNom(center.nom);
    setAdresse(center.adresse);
    setTelephone(center.telephone);
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce centre de santé ?")) {
      try {
        await api.delete(`centers/${id}/`);
        setCenters(centers.filter(c => c.id !== id));
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la suppression du centre.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    
    const payload = {
      nom,
      adresse,
      telephone
    };

    try {
      if (editingCenter) {
        const response = await api.put(`centers/${editingCenter.id}/`, payload);
        setCenters(centers.map(c => c.id === editingCenter.id ? response.data : c));
      } else {
        const response = await api.post('centers/', payload);
        setCenters([...centers, response.data]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.detail || "Erreur lors de l'enregistrement du centre.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement des centres de santé...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h3>Gestion des Centres de Santé</h3>
        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} />
          <span>Ajouter un Centre</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {centers.map(c => (
          <div key={c.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h4 style={{ fontSize: '1.2rem', color: 'var(--color-text-primary)', fontWeight: '700', marginBottom: '0.25rem' }}>{c.nom}</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', minHeight: '48px' }}>{c.adresse}</p>
            </div>
            
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--color-accent)', fontWeight: '600' }}>Tél : {c.telephone}</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => handleOpenEdit(c)} className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(c.id)} className="btn btn-danger" style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {centers.length === 0 && (
          <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Aucun centre enregistré pour le moment.</p>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={() => setShowModal(false)} className="modal-close"><X size={20} /></button>
            <h3 style={{ marginBottom: '1.5rem' }} className="glow-text">
              {editingCenter ? "Modifier le centre" : "Ajouter un centre de santé"}
            </h3>
            
            {formError && <div className="alert-banner warning" style={{ fontSize: '0.85rem' }}>{formError}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nom du centre</label>
                <input type="text" className="form-input" required value={nom} onChange={e => setNom(e.target.value)} placeholder="Centre de Santé de Dakar" />
              </div>
              <div className="form-group">
                <label className="form-label">Adresse complète</label>
                <textarea className="form-textarea" required value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="Avenue Blaise Diagne, Dakar" />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input type="text" className="form-input" required value={telephone} onChange={e => setTelephone(e.target.value)} placeholder="+221 33 824 12 34" />
              </div>
              
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                {submitting ? "Enregistrement..." : "Enregistrer"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentersManagement;
