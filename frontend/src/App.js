import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import JobList from './pages/JobList';
import MyApplications from './pages/MyApplications';
import RecruiterDashboard from './pages/RecruiterDashboard';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<JobList />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/my-applications"
                element={
                  <ProtectedRoute allowedRoles={['candidate']}>
                    <MyApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['recruiter']}>
                    <RecruiterDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <footer
            style={{
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              padding: '1.1rem 1.5rem',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              textAlign: 'center'
            }}
          >
            JobPortal &mdash; Built for candidates and hiring teams
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
