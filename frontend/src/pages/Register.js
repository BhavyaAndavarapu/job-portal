import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/formatters';
import {
  BrandLogoIcon,
  BriefcaseIcon,
  UsersIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon
} from '../components/Icons';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.user, data.token);
      navigate(data.user?.role === 'recruiter' ? '/recruiter/dashboard' : '/');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed.', api.defaults?.baseURL));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, fontSize: '1rem' }}>
              <BrandLogoIcon size={22} />
              <span>JobPortal</span>
            </div>
            <h2 className="auth-aside-title">Start hiring or landing your next role today.</h2>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.78)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Join with a tailored workspace built specifically for candidates or recruiters.
            </p>
            <ul className="auth-aside-list">
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Candidates: filter roles &amp; track application milestones</span>
              </li>
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Recruiters: publish jobs &amp; review applicants cleanly</span>
              </li>
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Fast, transparent communication across statuses</span>
              </li>
            </ul>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.62)' }}>
            Takes less than 30 seconds to get started
          </div>
        </aside>

        <div className="auth-form-pane">
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Choose how you want to use JobPortal.</p>

          {error && (
            <div className="banner banner-error">
              <div className="banner-content">
                <AlertCircleIcon width={17} height={17} />
                <span>{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="field-group">
              <span className="field-label">Account type</span>
              <div className="role-grid">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'candidate' })}
                  className={`role-option${form.role === 'candidate' ? ' is-selected' : ''}`}
                >
                  <div className="role-option-title">
                    <BriefcaseIcon width={16} height={16} />
                    Candidate
                  </div>
                  <p className="role-option-desc">Browse &amp; apply to open roles</p>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'recruiter' })}
                  className={`role-option${form.role === 'recruiter' ? ' is-selected' : ''}`}
                >
                  <div className="role-option-title">
                    <UsersIcon width={16} height={16} />
                    Recruiter
                  </div>
                  <p className="role-option-desc">Post jobs &amp; hire applicants</p>
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="register-name" className="field-label">Full name</label>
              <input
                id="register-name"
                name="name"
                className="input"
                placeholder="Alex Morgan"
                value={form.name}
                onChange={handleChange}
                required
                autoComplete="name"
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-email" className="field-label">Email address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                className="input"
                placeholder="alex@example.com"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-password" className="field-label">Password</label>
              <div className="input-with-icon">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingLeft: '0.85rem', paddingRight: '2.5rem' }}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon width={16} height={16} /> : <EyeIcon width={16} height={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading} style={{ marginTop: '0.35rem' }}>
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <ArrowRightIcon width={16} height={16} />}
            </button>
          </form>

          <p style={{ margin: '1.35rem 0 0', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 700 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
