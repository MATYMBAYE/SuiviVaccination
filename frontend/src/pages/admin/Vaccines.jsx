import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const VaccinesManagement = () => {
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingVaccine, setEditingVaccine] = useState(null);
  
  const [nom, setNom] = useState('');
  const [fabricant, setFabricant] = useState('');
  const [nombreDoses, setNombreDoses] = useState(1);
  const [stock, setStock] = useState(0);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchVaccines = async () => {
    try {
      const response = await api.get('vaccines/');
      setVaccines(response.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les vaccins.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  const handleOpenAdd = () => {
    setEditingVaccine(null);
    setNom('');
    setFabricant('');
    setNombreDoses(1);
    setStock(0);
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (vax) => {
    setEditingVaccine(vax);
    setNom(vax.nom);
    setFabricant(vax.fabricant);
    setNombreDoses(vax.nombre_doses);
    setStock(vax.stock);
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce vaccin ?")) {
      try {
        await api.delete(`vaccines/${id}/`);
        setVaccines(vaccines.filter(v => v.id !== id));
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la suppression du vaccin.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    
    const payload = {
      nom,
      fabricant,
      nombre_doses: parseInt(nombreDoses, 10),
      stock: parseInt(stock, 10)
    };

    try {
      if (editingVaccine) {
        const response = await api.put(`vaccines/${editingVaccine.id}/`, payload);
        setVaccines(vaccines.map(v => v.id === editingVaccine.id ? response.data : v));
      } else {
        const response = await api.post('vaccines/', payload);
        setVaccines([...vaccines, response.data]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.stock?.[0] || err.response?.data?.detail || "Erreur lors de la validation. Vérifiez le stock (>= 0).");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement des vaccins...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h3>Gestion des Vaccins</h3>
        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} />
          <span>Ajouter un Vaccin</span>
        </button>
      </div>

      <div className="glass-card" style={{ padding: 0 }}>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Fabricant</th>
                <th>Doses Nécessaires</th>
                <th>Stock Disponible</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vaccines.map(v => (
                <tr key={v.id}>
                  <td style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>{v.nom}</td>
                  <td>{v.fabricant}</td>
                  <td>{v.nombre_doses} dose(s)</td>
                  <td>
                    <span className={`badge ${v.stock < 15 ? 'badge-danger' : 'badge-success'}`}>
                      {v.stock} doses
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleOpenEdit(v)} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '8px' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(v.id)} className="btn btn-danger" style={{ padding: '0.4rem', borderRadius: '8px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={() => setShowModal(false)} className="modal-close"><X size={20} /></button>
            <h3 style={{ marginBottom: '1.5rem' }} className="glow-text">
              {editingVaccine ? "Modifier le vaccin" : "Ajouter un vaccin"}
            </h3>
            
            {formError && <div className="alert-banner warning" style={{ fontSize: '0.85rem' }}>{formError}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nom du vaccin</label>
                <input type="text" className="form-input" required value={nom} onChange={e => setNom(e.target.value)} placeholder="Pfizer-BioNTech" />
              </div>
              <div className="form-group">
                <label className="form-label">Fabricant</label>
                <input type="text" className="form-input" required value={fabricant} onChange={e => setFabricant(e.target.value)} placeholder="Pfizer" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Nombre de doses</label>
                  <input type="number" className="form-input" required min="1" value={nombreDoses} onChange={e => setNombreDoses(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock initial</label>
                  <input type="number" className="form-input" required min="0" value={stock} onChange={e => setStock(e.target.value)} />
                </div>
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

export default VaccinesManagement;
