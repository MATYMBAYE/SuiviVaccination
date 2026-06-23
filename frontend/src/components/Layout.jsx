import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, Shield, MapPin, 
  Calendar, PlusCircle, Search, CalendarPlus, 
  ClipboardList, FileText, Bell, LogOut, User 
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderSidebarLinks = () => {
    if (!user) return null;

    if (user.role === 'admin') {
      return (
        <>
          <li>
            <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              <span>Tableau de bord</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Users size={20} />
              <span>Utilisateurs</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/vaccines" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Shield size={20} />
              <span>Vaccins</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/centers" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <MapPin size={20} />
              <span>Centres</span>
            </NavLink>
          </li>
        </>
      );
    }

    if (user.role === 'agent') {
      return (
        <>
          <li>
            <NavLink to="/agent" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              <span>Tableau de bord</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/agent/sessions" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Calendar size={20} />
              <span>Séances</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/agent/vaccinations" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <PlusCircle size={20} />
              <span>Vacciner</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/agent/patients" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Search size={20} />
              <span>Recherche Patients</span>
            </NavLink>
          </li>
        </>
      );
    }

    // Patient
    return (
      <>
        <li>
          <NavLink to="/patient" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={20} />
            <span>Tableau de bord</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/patient/book" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <CalendarPlus size={20} />
            <span>Prendre RDV</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/patient/appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <ClipboardList size={20} />
            <span>Mes Rendez-vous</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/patient/carnet" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <FileText size={20} />
            <span>Carnet Vaccinal</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/patient/reminders" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Bell size={20} />
            <span>Rappels</span>
          </NavLink>
        </li>
      </>
    );
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div style={{ background: 'var(--gradient-glow)', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} style={{ color: 'var(--color-bg)' }} />
          </div>
          <span className="glow-text" style={{ fontSize: '1.25rem', marginLeft: '8px' }}>SuiviVaccin</span>
        </div>
        <ul className="sidebar-menu">
          {renderSidebarLinks()}
        </ul>
        <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
          <button onClick={handleLogout} className="sidebar-link" style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', textAlign: 'left' }}>
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <header className="page-header">
          <div>
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              Espace {user?.role === 'admin' ? 'Administrateur' : user?.role === 'agent' ? 'Agent de santé' : 'Patient'}
            </span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '4px' }}>Bonjour, {user?.prenom}</h2>
          </div>
          <div className="user-profile-badge">
            <User size={16} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{user?.email}</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

export default Layout;
