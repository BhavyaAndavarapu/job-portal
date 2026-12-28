import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  JOB_TYPES,
  APPLICATION_STATUSES,
  STATUS_META,
  formatJobType,
  formatSalary,
  formatRelativeDate,
  getInitials,
  getAvatarTone,
  safeExternalUrl
} from '../utils/formatters';
import {
  BriefcaseIcon,
  BuildingIcon,
  UsersIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  MapPinIcon,
  DollarIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  XIcon,
  ExternalLinkIcon,
  MailIcon,
  GlobeIcon
} from '../components/Icons';

const EMPTY_JOB_FORM = {
  company_id: '',
  title: '',
  description: '',
  location: '',
  job_type: 'full-time',
  salary_min: '',
  salary_max: '',
  status: 'open'
};

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobStatusFilter, setJobStatusFilter] = useState('open');
  const [openJobs, setOpenJobs] = useState([]);
  const [closedJobs, setClosedJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [applicantStatusFilter, setApplicantStatusFilter] = useState('');
  const [updatingAppId, setUpdatingAppId] = useState(null);

  const [jobModalMode, setJobModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingJobId, setEditingJobId] = useState(null);
  const [useNewCompanyInput, setUseNewCompanyInput] = useState(false);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [savingJob, setSavingJob] = useState(false);
  const [modalError, setModalError] = useState('');
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState(null);

  const [companyForm, setCompanyForm] = useState({ name: '', description: '', website: '' });
  const [savingCompany, setSavingCompany] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const myCompanies = companies.filter((c) => c.recruiter_id === user?.id);

  const fetchCompanies = useCallback(async () => {
    try {
      const { data } = await api.get('/companies');
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchJobs = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const [openRes, closedRes] = await Promise.all([
        api.get('/jobs/my', { params: { status: 'open', limit: 50 } }),
        api.get('/jobs/my', { params: { status: 'closed', limit: 50 } })
      ]);
      const openList = openRes.data?.jobs || [];
      const closedList = closedRes.data?.jobs || [];
      setOpenJobs(openList);
      setClosedJobs(closedList);
      return { openList, closedList };
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load your job postings.' });
      return { openList: [], closedList: [] };
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  const viewApplicants = useCallback(async (jobId) => {
    if (!jobId) {
      setSelectedJobId(null);
      setApplicants([]);
      return;
    }
    setSelectedJobId(jobId);
    setApplicantStatusFilter('');
    setLoadingApplicants(true);
    try {
      const { data } = await api.get(`/applications/job/${jobId}`);
      setApplicants(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load applicants.' });
    } finally {
      setLoadingApplicants(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
    fetchJobs().then(({ openList, closedList }) => {
      const firstId = openList[0]?.id || closedList[0]?.id || null;
      if (firstId) {
        viewApplicants(firstId);
      }
    });
  }, [fetchCompanies, fetchJobs, viewApplicants]);

  useEffect(() => {
    if (!jobModalMode) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setJobModalMode(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [jobModalMode]);

  const displayedJobs = jobStatusFilter === 'open' ? openJobs : closedJobs;
  const allMyJobs = [...openJobs, ...closedJobs];
  const selectedJob = allMyJobs.find((j) => j.id === selectedJobId) || null;

  const openCreateModal = () => {
    const defaultCompanyId = myCompanies[0]?.id ? String(myCompanies[0].id) : '';
    setUseNewCompanyInput(myCompanies.length === 0);
    setJobForm({ ...EMPTY_JOB_FORM, company_id: defaultCompanyId });
    setEditingJobId(null);
    setModalError('');
    setJobModalMode('create');
  };

  const openEditModal = (job) => {
    setJobForm({
      company_id: String(job.company_id || ''),
      title: job.title || '',
      description: job.description || '',
      location: job.location || '',
      job_type: job.job_type || 'full-time',
      salary_min: job.salary_min ?? '',
      salary_max: job.salary_max ?? '',
      status: job.status || 'open'
    });
    setEditingJobId(job.id);
    setModalError('');
    setJobModalMode('edit');
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setModalError('');
    setSavingJob(true);

    const parsedMin = jobForm.salary_min === '' ? null : Number(jobForm.salary_min);
    const parsedMax = jobForm.salary_max === '' ? null : Number(jobForm.salary_max);

    try {
      if (jobModalMode === 'create') {
        const { data } = await api.post('/jobs', {
          company_id: jobForm.company_id,
          title: jobForm.title.trim(),
          description: jobForm.description.trim(),
          location: jobForm.location.trim() || null,
          job_type: jobForm.job_type,
          salary_min: parsedMin,
          salary_max: parsedMax
        });
        setFeedback({ type: 'success', text: 'Job posted successfully.' });
        setJobModalMode(null);
        setJobStatusFilter('open');
        await Promise.all([fetchJobs(), fetchCompanies()]);
        if (data?.jobId) {
          viewApplicants(data.jobId);
        }
      } else if (jobModalMode === 'edit' && editingJobId) {
        await api.put(`/jobs/${editingJobId}`, {
          title: jobForm.title.trim(),
          description: jobForm.description.trim(),
          location: jobForm.location.trim() || null,
          job_type: jobForm.job_type,
          salary_min: parsedMin,
          salary_max: parsedMax,
          status: jobForm.status
        });
        setFeedback({ type: 'success', text: 'Job posting updated.' });
        setJobModalMode(null);
        await fetchJobs();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save job posting.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    setFeedback(null);
    try {
      await api.put(`/jobs/${job.id}`, { status: nextStatus });
      setFeedback({
        type: 'success',
        text: nextStatus === 'closed' ? `"${job.title}" marked as closed.` : `"${job.title}" reopened.`
      });
      await fetchJobs();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to update job status.' });
    }
  };

  const handleDeleteJob = async (jobId) => {
    setFeedback(null);
    try {
      await api.delete(`/jobs/${jobId}`);
      setConfirmDeleteJobId(null);
      setFeedback({ type: 'success', text: 'Job posting deleted.' });
      const { openList, closedList } = await fetchJobs();
      if (selectedJobId === jobId) {
        const nextId = openList[0]?.id || closedList[0]?.id || null;
        viewApplicants(nextId);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete job posting.' });
    }
  };

  const handleUpdateApplicantStatus = async (appId, status) => {
    setUpdatingAppId(appId);
    setFeedback(null);
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setApplicants((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
      setFeedback({ type: 'success', text: 'Candidate status updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to update applicant status.' });
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSavingCompany(true);
    try {
      await api.post('/companies', {
        name: companyForm.name.trim(),
        description: companyForm.description.trim() || null,
        website: companyForm.website.trim() || null
      });
      setCompanyForm({ name: '', description: '', website: '' });
      setFeedback({ type: 'success', text: 'Company profile created.' });
      await fetchCompanies();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create company.' });
    } finally {
      setSavingCompany(false);
    }
  };

  const filteredApplicants = applicantStatusFilter
    ? applicants.filter((a) => a.status === applicantStatusFilter)
    : applicants;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Recruiter Hub</h1>
          <p className="page-subtitle">Publish open positions, manage company profiles, and review candidate pipelines.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setActiveTab('companies')}
          >
            <BuildingIcon width={16} height={16} />
            Manage Companies
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <PlusIcon width={16} height={16} />
            Post New Job
          </button>
        </div>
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
            <BriefcaseIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{openJobs.length}</div>
            <div className="stat-label">Open Roles</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--neutral-soft)', color: 'var(--neutral)' }}>
            <ClockIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{closedJobs.length}</div>
            <div className="stat-label">Closed Roles</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <UsersIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{applicants.length}</div>
            <div className="stat-label">Selected Role Applicants</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <BuildingIcon width={20} height={20} />
          </div>
          <div>
            <div className="stat-value">{myCompanies.length}</div>
            <div className="stat-label">My Companies</div>
          </div>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'jobs'}
          className={`tab-btn${activeTab === 'jobs' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          <BriefcaseIcon width={15} height={15} />
          Postings &amp; Applicants
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'companies'}
          className={`tab-btn${activeTab === 'companies' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('companies')}
        >
          <BuildingIcon width={15} height={15} />
          Companies ({myCompanies.length})
        </button>
      </div>

      {activeTab === 'jobs' ? (
        <div className="recruiter-grid">
          <section aria-label="My job postings">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <div className="filter-chips">
                <button
                  type="button"
                  className={`chip${jobStatusFilter === 'open' ? ' is-active' : ''}`}
                  onClick={() => setJobStatusFilter('open')}
                >
                  Open ({openJobs.length})
                </button>
                <button
                  type="button"
                  className={`chip${jobStatusFilter === 'closed' ? ' is-active' : ''}`}
                  onClick={() => setJobStatusFilter('closed')}
                >
                  Closed ({closedJobs.length})
                </button>
              </div>
            </div>

            {loadingJobs ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton-card">
                    <div className="skeleton-line" style={{ width: '68%', marginBottom: 8 }} />
                    <div className="skeleton-line" style={{ width: '42%' }} />
                  </div>
                ))}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 1.25rem' }}>
                <div className="empty-icon">
                  <BriefcaseIcon width={22} height={22} />
                </div>
                <h2 className="empty-title">No {jobStatusFilter} postings</h2>
                <p className="empty-desc">
                  {jobStatusFilter === 'open'
                    ? 'Create your first job posting to begin receiving applications.'
                    : 'Closed positions will appear here when you pause or close an active role.'}
                </p>
                {jobStatusFilter === 'open' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
                    <PlusIcon width={15} height={15} />
                    Post New Job
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {displayedJobs.map((job) => {
                  const isSelected = selectedJobId === job.id;
                  const salary = formatSalary(job.salary_min, job.salary_max);
                  const isConfirmingDelete = confirmDeleteJobId === job.id;

                  return (
                    <div
                      key={job.id}
                      className={`job-card${isSelected ? ' is-selected' : ''}`}
                      tabIndex={0}
                      onClick={() => viewApplicants(job.id)}
                      onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          viewApplicants(job.id);
                        }
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', alignItems: 'flex-start' }}>
                        <div style={{ minWidth: 0 }}>
                          <h3 className="job-card-title">{job.title}</h3>
                          <p className="job-card-company">{job.company_name}</p>
                        </div>
                        <span className={`badge ${job.status === 'open' ? 'badge-success' : 'badge-neutral'}`}>
                          {job.status}
                        </span>
                      </div>

                      <div className="meta-row" style={{ marginTop: '0.75rem' }}>
                        <span className="badge badge-neutral">{formatJobType(job.job_type)}</span>
                        <span className="meta-item">
                          <MapPinIcon width={13} height={13} />
                          {job.location || 'Remote'}
                        </span>
                        {salary && (
                          <span className="meta-item" style={{ color: 'var(--success)', fontWeight: 600 }}>
                            <DollarIcon width={13} height={13} />
                            {salary}
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          marginTop: '0.9rem',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border-subtle)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatRelativeDate(job.created_at)}
                        </span>

                        {isConfirmingDelete ? (
                          <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={() => handleDeleteJob(job.id)}
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteJobId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditModal(job)}
                              title="Edit job"
                            >
                              <EditIcon width={13} height={13} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggleJobStatus(job)}
                            >
                              {job.status === 'open' ? 'Close' : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteJobId(job.id)}
                              aria-label={`Delete ${job.title}`}
                              style={{ color: 'var(--danger)' }}
                            >
                              <TrashIcon width={14} height={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="surface-card" aria-label="Applicant pipeline">
            {!selectedJob ? (
              <div className="empty-state" style={{ border: 'none', padding: '2.5rem 1rem' }}>
                <div className="empty-icon">
                  <UsersIcon width={24} height={24} />
                </div>
                <h2 className="empty-title">Select a job posting</h2>
                <p className="empty-desc">
                  Choose one of your job postings on the left to review applicants and update their hiring status.
                </p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)' }}>
                      Applicant Pipeline
                    </span>
                    <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.25rem', fontWeight: 800 }}>
                      {selectedJob.title}
                    </h2>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {selectedJob.company_name} &bull; {applicants.length} {applicants.length === 1 ? 'applicant' : 'applicants'}
                    </p>
                  </div>
                </div>

                {applicants.length > 0 && (
                  <div className="filter-chips" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                    <button
                      type="button"
                      className={`chip${applicantStatusFilter === '' ? ' is-active' : ''}`}
                      onClick={() => setApplicantStatusFilter('')}
                    >
                      All ({applicants.length})
                    </button>
                    {APPLICATION_STATUSES.map((st) => {
                      const count = applicants.filter((a) => a.status === st.value).length;
                      return (
                        <button
                          key={st.value}
                          type="button"
                          className={`chip${applicantStatusFilter === st.value ? ' is-active' : ''}`}
                          onClick={() => setApplicantStatusFilter(st.value)}
                        >
                          {st.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                )}

                {loadingApplicants ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '1rem' }}>
                    {[1, 2].map((n) => (
                      <div key={n} className="skeleton-card">
                        <div className="skeleton-line" style={{ width: '45%', marginBottom: 8 }} />
                        <div className="skeleton-line" style={{ width: '75%' }} />
                      </div>
                    ))}
                  </div>
                ) : applicants.length === 0 ? (
                  <div className="empty-state" style={{ border: 'none', padding: '2.25rem 1rem' }}>
                    <div className="empty-icon">
                      <UsersIcon width={22} height={22} />
                    </div>
                    <h3 className="empty-title">No applicants yet</h3>
                    <p className="empty-desc">
                      Candidates who apply to {selectedJob.title} will appear here for review.
                    </p>
                  </div>
                ) : filteredApplicants.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '1rem' }}>
                    No applicants match the selected status filter.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
                    {filteredApplicants.map((a) => {
                      const tone = getAvatarTone(a.candidate_name);
                      const statusMeta = STATUS_META[a.status] || STATUS_META.applied;
                      const resumeHref = safeExternalUrl(a.resume_url);
                      const skillsList = a.skills
                        ? String(a.skills).split(',').map((s) => s.trim()).filter(Boolean)
                        : [];

                      return (
                        <div
                          key={a.id}
                          style={{
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-md)',
                            padding: '1rem 1.1rem',
                            background: 'var(--bg-canvas)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                              <div
                                className="monogram"
                                style={{ background: tone.bg, color: tone.color, borderColor: tone.border }}
                              >
                                {getInitials(a.candidate_name)}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                  <strong style={{ fontSize: '0.96rem' }}>{a.candidate_name}</strong>
                                  <span className={`badge badge-${statusMeta.tone}`}>
                                    <span className="status-dot" />
                                    {statusMeta.label}
                                  </span>
                                </div>
                                <div className="meta-row" style={{ marginTop: '0.2rem' }}>
                                  <a
                                    href={`mailto:${a.candidate_email}`}
                                    className="meta-item"
                                    style={{ color: 'var(--accent)' }}
                                  >
                                    <MailIcon width={13} height={13} />
                                    {a.candidate_email}
                                  </a>
                                  <span className="meta-item">
                                    {a.experience_years || 0} yrs experience
                                  </span>
                                  <span className="meta-item">
                                    Applied {formatRelativeDate(a.applied_at)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {resumeHref && (
                                <a
                                  href={resumeHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-secondary btn-sm"
                                >
                                  Resume
                                  <ExternalLinkIcon width={13} height={13} />
                                </a>
                              )}
                              <select
                                className="select"
                                style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '0.82rem', fontWeight: 600 }}
                                value={a.status}
                                disabled={updatingAppId === a.id}
                                onChange={(e) => handleUpdateApplicantStatus(a.id, e.target.value)}
                                aria-label={`Status for ${a.candidate_name}`}
                              >
                                {APPLICATION_STATUSES.map((st) => (
                                  <option key={st.value} value={st.value}>{st.label}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {skillsList.length > 0 && (
                            <div className="skill-tags" style={{ marginTop: '0.75rem' }}>
                              {skillsList.map((skill) => (
                                <span key={skill} className="skill-tag">{skill}</span>
                              ))}
                            </div>
                          )}

                          {a.cover_letter && (
                            <div
                              style={{
                                marginTop: '0.75rem',
                                padding: '0.7rem 0.85rem',
                                background: 'var(--bg-surface)',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border-subtle)',
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                                whiteSpace: 'pre-line',
                                lineHeight: 1.55
                              }}
                            >
                              {a.cover_letter}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="recruiter-grid">
          <form onSubmit={handleCreateCompany} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800 }}>Add Company Profile</h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Company details appear alongside your open roles to help attract candidates.
              </p>
            </div>

            <div className="field-group">
              <label htmlFor="company-name" className="field-label">Company name</label>
              <input
                id="company-name"
                className="input"
                placeholder="Acme Labs"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="company-website" className="field-label">Website</label>
              <input
                id="company-website"
                className="input"
                placeholder="https://acmelabs.com"
                value={companyForm.website}
                onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label htmlFor="company-description" className="field-label">About the company</label>
              <textarea
                id="company-description"
                className="textarea"
                placeholder="What your team builds, mission, and culture..."
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={savingCompany}>
              {savingCompany ? 'Saving company...' : 'Create Company'}
            </button>
          </form>

          <section>
            {myCompanies.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <BuildingIcon width={24} height={24} />
                </div>
                <h2 className="empty-title">No companies created yet</h2>
                <p className="empty-desc">
                  Add a company profile on the left or enter a company name directly when posting a new job.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                {myCompanies.map((c) => {
                  const tone = getAvatarTone(c.name);
                  const websiteHref = safeExternalUrl(c.website);

                  return (
                    <article key={c.id} className="surface-card">
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                        <div
                          className="monogram"
                          style={{ background: tone.bg, color: tone.color, borderColor: tone.border }}
                        >
                          {getInitials(c.name)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>{c.name}</h3>
                          {websiteHref && (
                            <a
                              href={websiteHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="meta-item"
                              style={{ color: 'var(--accent)', fontSize: '0.8rem', marginTop: '0.15rem' }}
                            >
                              <GlobeIcon width={13} height={13} />
                              {c.website}
                            </a>
                          )}
                        </div>
                      </div>
                      <p style={{ margin: '0.85rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                        {c.description || 'No description added yet.'}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {jobModalMode && (
        <div
          className="modal-backdrop"
          onClick={() => setJobModalMode(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {jobModalMode === 'create' ? 'Post a New Job' : 'Edit Job Posting'}
              </h2>
              <button
                type="button"
                onClick={() => setJobModalMode(null)}
                className="btn btn-ghost btn-sm"
                aria-label="Close modal"
                style={{ padding: '0.35rem' }}
              >
                <XIcon width={18} height={18} />
              </button>
            </div>

            {modalError && (
              <div className="banner banner-error">
                <div className="banner-content">
                  <AlertCircleIcon width={17} height={17} />
                  <span>{modalError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveJob} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {jobModalMode === 'create' && (
                <div className="field-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="job-company" className="field-label">Company</label>
                    {myCompanies.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0.15rem 0.4rem', fontSize: '0.76rem', color: 'var(--accent)' }}
                        onClick={() => {
                          const nextMode = !useNewCompanyInput;
                          setUseNewCompanyInput(nextMode);
                          setJobForm((prev) => ({
                            ...prev,
                            company_id: nextMode ? '' : String(myCompanies[0]?.id || '')
                          }));
                        }}
                      >
                        {useNewCompanyInput ? 'Select existing company' : '+ Use new company name'}
                      </button>
                    )}
                  </div>

                  {!useNewCompanyInput && myCompanies.length > 0 ? (
                    <select
                      id="job-company"
                      className="select"
                      value={jobForm.company_id}
                      onChange={(e) => setJobForm({ ...jobForm, company_id: e.target.value })}
                      required
                    >
                      {myCompanies.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="job-company"
                      className="input"
                      placeholder="Enter company name (e.g. Acme Corp)"
                      value={jobForm.company_id}
                      onChange={(e) => setJobForm({ ...jobForm, company_id: e.target.value })}
                      required
                    />
                  )}
                </div>
              )}

              <div className="field-group">
                <label htmlFor="job-title" className="field-label">Job title</label>
                <input
                  id="job-title"
                  className="input"
                  placeholder="Senior Frontend Engineer"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field-group">
                  <label htmlFor="job-location" className="field-label">Location</label>
                  <input
                    id="job-location"
                    className="input"
                    placeholder="Remote / New York, NY"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="job-type" className="field-label">Employment type</label>
                  <select
                    id="job-type"
                    className="select"
                    value={jobForm.job_type}
                    onChange={(e) => setJobForm({ ...jobForm, job_type: e.target.value })}
                  >
                    {JOB_TYPES.filter((t) => t.value).map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field-group">
                  <label htmlFor="job-salary-min" className="field-label">
                    Min salary <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span>
                  </label>
                  <input
                    id="job-salary-min"
                    type="number"
                    min="0"
                    className="input"
                    placeholder="85000"
                    value={jobForm.salary_min}
                    onChange={(e) => setJobForm({ ...jobForm, salary_min: e.target.value })}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="job-salary-max" className="field-label">
                    Max salary <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span>
                  </label>
                  <input
                    id="job-salary-max"
                    type="number"
                    min="0"
                    className="input"
                    placeholder="130000"
                    value={jobForm.salary_max}
                    onChange={(e) => setJobForm({ ...jobForm, salary_max: e.target.value })}
                  />
                </div>
              </div>

              {jobModalMode === 'edit' && (
                <div className="field-group">
                  <label htmlFor="job-status" className="field-label">Posting status</label>
                  <select
                    id="job-status"
                    className="select"
                    value={jobForm.status}
                    onChange={(e) => setJobForm({ ...jobForm, status: e.target.value })}
                  >
                    <option value="open">Open (accepting applications)</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              )}

              <div className="field-group">
                <label htmlFor="job-description" className="field-label">Job description</label>
                <textarea
                  id="job-description"
                  className="textarea"
                  style={{ minHeight: 135 }}
                  placeholder="Describe responsibilities, tech stack, requirements, and benefits..."
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.35rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setJobModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingJob}>
                  {savingJob
                    ? 'Saving...'
                    : jobModalMode === 'create'
                      ? 'Publish Job'
                      : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
