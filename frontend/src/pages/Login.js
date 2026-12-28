import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/formatters';
import {
  BrandLogoIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon,
  MailIcon
} from '../components/Icons';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, sessionExpired, clearSessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const showExpiredNotice = Boolean(location.state?.sessionExpired || sessionExpired);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.user, data.token);
      navigate('/');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed. Please check your credentials.', api.defaults?.baseURL));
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
            <h2 className="auth-aside-title">Welcome back to your career workspace.</h2>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.78)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Track every application stage in real time or manage your open roles and shortlisted talent.
            </p>
            <ul className="auth-aside-list">
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Real-time application status tracking</span>
              </li>
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Direct cover notes with one-click apply</span>
              </li>
              <li>
                <CheckCircleIcon width={17} height={17} />
                <span>Dedicated recruiter hiring pipeline</span>
              </li>
            </ul>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.62)' }}>
            Secure JWT authentication &amp; role-based access
          </div>
        </aside>

        <div className="auth-form-pane">
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Enter your account details to continue.</p>

          {showExpiredNotice && !error && (
            <div className="banner banner-info">
              <div className="banner-content">
                <AlertCircleIcon width={17} height={17} />
                <span>Your previous session expired or is no longer valid. Please sign in again.</span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '0.2rem' }}
                onClick={() => clearSessionExpired?.()}
                aria-label="Dismiss notice"
              >
                &times;
              </button>
            </div>
          )}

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
              <label htmlFor="login-email" className="field-label">Email address</label>
              <div className="input-with-icon">
                <span className="input-icon">
                  <MailIcon width={16} height={16} />
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="login-password" className="field-label">Password</label>
              <div className="input-with-icon">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingLeft: '0.85rem', paddingRight: '2.5rem' }}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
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
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRightIcon width={16} height={16} />}
            </button>
          </form>

          <p style={{ margin: '1.35rem 0 0', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            New to JobPortal?{' '}
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 700 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
