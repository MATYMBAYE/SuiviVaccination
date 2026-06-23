import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages publiques
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Pages Admin
import AdminDashboard from './pages/admin/Dashboard';
import UsersManagement from './pages/admin/Users';
import VaccinesManagement from './pages/admin/Vaccines';
import CentersManagement from './pages/admin/Centers';

// Pages Agent
import AgentDashboard from './pages/agent/Dashboard';
import SessionsManagement from './pages/agent/Sessions';
import VaccinationsManagement from './pages/agent/Vaccinations';
import PatientsDirectory from './pages/agent/Patients';

// Pages Patient
import PatientDashboard from './pages/patient/Dashboard';
import BookAppointment from './pages/patient/Book';
import AppointmentsList from './pages/patient/Appointments';
import DigitalCarnet from './pages/patient/Carnet';
import RemindersList from './pages/patient/Reminders';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout><AdminDashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout><UsersManagement /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/vaccines" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout><VaccinesManagement /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/centers" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout><CentersManagement /></Layout>
            </ProtectedRoute>
          } />

          {/* Agent Routes */}
          <Route path="/agent" element={
            <ProtectedRoute allowedRoles={['agent']}>
              <Layout><AgentDashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/agent/sessions" element={
            <ProtectedRoute allowedRoles={['agent']}>
              <Layout><SessionsManagement /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/agent/vaccinations" element={
            <ProtectedRoute allowedRoles={['agent']}>
              <Layout><VaccinationsManagement /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/agent/patients" element={
            <ProtectedRoute allowedRoles={['agent']}>
              <Layout><PatientsDirectory /></Layout>
            </ProtectedRoute>
          } />

          {/* Patient Routes */}
          <Route path="/patient" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Layout><PatientDashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/patient/book" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Layout><BookAppointment /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/patient/appointments" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Layout><AppointmentsList /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/patient/carnet" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Layout><DigitalCarnet /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/patient/reminders" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Layout><RemindersList /></Layout>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
