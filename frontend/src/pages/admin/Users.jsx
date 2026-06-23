import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { UserCheck, UserX, Plus, X } from 'lucide-react';

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('agent');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await api.get('users/');
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger la liste des utilisateurs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (user) => {
    try {
      const updatedStatus = !user.is_active;
      const response = await api.patch(`users/${user.id}/`, { is_active: updatedStatus });
      setUsers(users.map(u => u.id === user.id ? response.data : u));
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la mise à jour du statut.");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const newUser = {
        prenom,
        nom,
        email,
        password,
        role,
        is_active: true
      };
      const response = await api.post('users/', newUser);
      setUsers([response.data, ...users]);
      
      setPrenom('');
      setNom('');
      setEmail('');
      setPassword('');
      setRole('agent');
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.detail || "Erreur lors de la création de l'utilisateur. Vérifiez que l'email n'est pas déjà pris.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--color-secondary)' }}>Chargement des utilisateurs...</div>;
  if (error) return <div className="alert-banner warning">{error}</div>;

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h3>Gestion des Utilisateurs</h3>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={18} />
          <span>Ajouter un Agent/Admin</span>
        </button>
      </div>

      <div className="glass-card" style={{ padding: 0 }}>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nom Complet</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.prenom} {u.nom}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-confirmed' : u.role === 'agent' ? 'badge-pending' : 'badge-success'}`}>
                      {u.role === 'admin' ? 'Admin' : u.role === 'agent' ? 'Agent de santé' : 'Patient'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {u.is_active ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleToggleActive(u)}
                      className={`btn ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    >
                      {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                      <span>{u.is_active ? 'Désactiver' : 'Activer'}</span>
                    </button>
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
            <h3 style={{ marginBottom: '1.5rem' }} className="glow-text">Ajouter un compte professionnel</h3>
            
            {formError && <div className="alert-banner warning" style={{ fontSize: '0.85rem' }}>{formError}</div>}
            
            <form onSubmit={handleCreateUser}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Prénom</label>
                  <input type="text" className="form-input" required value={prenom} onChange={e => setPrenom(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Nom</label>
                  <input type="text" className="form-input" required value={nom} onChange={e => setNom(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Adresse email</label>
                <input type="email" className="form-input" required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <input type="password" className="form-input" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label className="form-label">Rôle</label>
                <select className="form-select" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="agent">Agent de santé</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                {submitting ? "Création..." : "Créer le compte"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
