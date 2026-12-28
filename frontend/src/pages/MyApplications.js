import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import {
  APPLICATION_STATUSES,
  STATUS_META,
  formatRelativeDate,
  getInitials,
  getAvatarTone
} from '../utils/formatters';
import {
  BriefcaseIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SparklesIcon,
  FileTextIcon,
  TrashIcon,
  ArrowRightIcon,
  XIcon
} from '../components/Icons';

const PIPELINE_STEPS = ['Applied', 'Under Review', 'Shortlisted', 'Hired'];

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [expandedNotes, setExpandedNotes] = useState({});
  const [feedback, setFeedback] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/me');
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load applications.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleWithdraw = async (id) => {
    setWithdrawingId(id);
    setFeedback(null);
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((app) => app.id !== id));
      setConfirmId(null);
      setFeedback({ type: 'success', text: 'Application withdrawn.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to withdraw application.' });
    } finally {
      setWithdrawingId(null);
    }
  };

  const toggleNote = (id) => {
    setExpandedNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const counts = applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  const inProgressCount = (counts.applied || 0) + (counts.under_review || 0);
  const filtered = statusFilter
    ? applications.filter((app) => app.status === statusFilter)
    : applications;

  return (
    <div className="page-container page-container-narrow">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Applications</h1>
          <p className="page-subtitle">Track the progress of every position you have applied to.</p>
        </div>
        <Link to="/" className="btn btn-primary">
          Browse Open Positions
          <ArrowRightIcon width={16} height={16} />
        </Link>
      </div>

      {feedback && (
        <div className={`banner ${feedback.type === 'success' ? 'banner-success' : 'banner-error'}`}>
          <div className="banner-content">
            {feedback.type === 'success' ? <CheckCircleIcon width={18} height={18} /> : <AlertCircleIcon width={18} height={18} />}
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="btn btn-ghost btn-sm" style={{ padding: '0.25rem' }}>
            <XIcon width={15} height={15} />
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <FileTextIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{applications.length}</div>
            <div className="stat-label">Total Applied</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <ClockIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{inProgressCount}</div>
            <div className="stat-label">Active Review</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <SparklesIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{counts.shortlisted || 0}</div>
            <div className="stat-label">Shortlisted</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CheckCircleIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{counts.hired || 0}</div>
            <div className="stat-label">Hired</div>
          </div>
        </div>
      </div>

      {applications.length > 0 && (
        <div className="filter-chips" style={{ marginBottom: '1.15rem' }}>
          <button
            type="button"
            className={`chip${statusFilter === '' ? ' is-active' : ''}`}
            onClick={() => setStatusFilter('')}
          >
            All ({applications.length})
          </button>
          {APPLICATION_STATUSES.map((st) => (
            <button
              key={st.value}
              type="button"
              className={`chip${statusFilter === st.value ? ' is-active' : ''}`}
              onClick={() => setStatusFilter(st.value)}
            >
              {st.label} ({counts[st.value] || 0})
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card">
              <div className="skeleton-line" style={{ width: '42%', height: 16, marginBottom: 10 }} />
              <div className="skeleton-line" style={{ width: '25%', marginBottom: 18 }} />
              <div className="skeleton-line" style={{ width: '100%', height: 6 }} />
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <BriefcaseIcon width={24} height={24} />
          </div>
          <h2 className="empty-title">No applications yet</h2>
          <p className="empty-desc">
            Explore open positions and submit your first application to start tracking your hiring journey here.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Open Positions
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-title">No applications with this status</h2>
          <p className="empty-desc">Try switching the status filter above to view your other applications.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setStatusFilter('')}>
            Show All Applications
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {filtered.map((app) => {
            const meta = STATUS_META[app.status] || STATUS_META.applied;
            const tone = getAvatarTone(app.company_name);
            const isExpanded = Boolean(expandedNotes[app.id]);
            const isConfirming = confirmId === app.id;

            return (
              <article key={app.id} className="surface-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', minWidth: 0 }}>
                    <div
                      className="monogram"
                      style={{ background: tone.bg, color: tone.color, borderColor: tone.border }}
                    >
                      {getInitials(app.company_name)}
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.06rem', fontWeight: 700 }}>{app.job_title}</h2>
                      <div className="meta-row" style={{ marginTop: '0.2rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{app.company_name}</span>
                        <span className="meta-item">
                          <ClockIcon width={13} height={13} />
                          Applied {formatRelativeDate(app.applied_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className={`badge badge-${meta.tone}`}>
                      <span className="status-dot" />
                      {meta.label}
                    </span>

                    {isConfirming ? (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          disabled={withdrawingId === app.id}
                          onClick={() => handleWithdraw(app.id)}
                        >
                          {withdrawingId === app.id ? 'Removing...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setConfirmId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setConfirmId(app.id)}
                        title="Withdraw application"
                      >
                        <TrashIcon width={14} height={14} />
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                {app.status !== 'rejected' ? (
                  <div className="pipeline-track" aria-label="Application progress">
                    {PIPELINE_STEPS.map((label, idx) => {
                      const isDone = meta.step >= idx;
                      const isHired = app.status === 'hired' && isDone;
                      return (
                        <div
                          key={label}
                          className={`pipeline-step${isHired ? ' is-hired' : isDone ? ' is-done' : ''}`}
                        >
                          <div className="pipeline-bar" />
                          <span className="pipeline-label">{label}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ margin: '0.85rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    This application was not selected to move forward. Keep exploring other open positions!
                  </p>
                )}

                {app.cover_letter && (
                  <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '0.2rem 0.45rem', marginLeft: '-0.45rem' }}
                      onClick={() => toggleNote(app.id)}
                    >
                      <FileTextIcon width={14} height={14} />
                      {isExpanded ? 'Hide cover note' : 'View submitted cover note'}
                    </button>
                    {isExpanded && (
                      <p style={{ margin: '0.45rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: 1.55 }}>
                        {app.cover_letter}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
