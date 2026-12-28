import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  JOB_TYPES,
  formatJobType,
  formatSalary,
  formatRelativeDate,
  getInitials,
  getAvatarTone,
  safeExternalUrl
} from '../utils/formatters';
import {
  SearchIcon,
  MapPinIcon,
  BriefcaseIcon,
  ClockIcon,
  DollarIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  XIcon,
  ArrowRightIcon,
  GlobeIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '../components/Icons';

const PAGE_SIZE = 10;

function JobDetailContent({
  job,
  companyInfo,
  user,
  isApplied,
  coverLetter,
  setCoverLetter,
  applying,
  onApply,
  onCloseMobile
}) {
  if (!job) return null;

  const tone = getAvatarTone(job.company_name);
  const salary = formatSalary(job.salary_min, job.salary_max);
  const websiteHref = safeExternalUrl(companyInfo?.website);

  return (
    <div>
      <div className="detail-header">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', minWidth: 0 }}>
          <div
            className="monogram monogram-lg"
            style={{ background: tone.bg, color: tone.color, borderColor: tone.border }}
          >
            {getInitials(job.company_name)}
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="detail-title">{job.title}</h2>
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              {job.company_name}
            </p>
            <div className="meta-row" style={{ marginTop: '0.65rem' }}>
              <span className="badge badge-accent">{formatJobType(job.job_type)}</span>
              <span className="meta-item">
                <MapPinIcon width={14} height={14} />
                {job.location || 'Remote'}
              </span>
              <span className="meta-item">
                <ClockIcon width={14} height={14} />
                Posted {formatRelativeDate(job.created_at)}
              </span>
              {salary && (
                <span className="salary-pill">
                  {salary}
                </span>
              )}
            </div>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="btn btn-ghost btn-sm"
            aria-label="Close job details"
            style={{ padding: '0.35rem' }}
          >
            <XIcon width={18} height={18} />
          </button>
        )}
      </div>

      <h3 className="detail-section-title">Role Overview</h3>
      <p className="detail-description">{job.description}</p>

      {(companyInfo?.description || websiteHref) && (
        <div className="company-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              About {job.company_name}
            </strong>
            {websiteHref && (
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="meta-item"
                style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.82rem' }}
              >
                <GlobeIcon width={14} height={14} />
                Visit website
              </a>
            )}
          </div>
          {companyInfo?.description && (
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {companyInfo.description}
            </p>
          )}
        </div>
      )}

      <div className="apply-box">
        {user?.role === 'candidate' && (
          isApplied ? (
            <div className="banner banner-success" style={{ marginBottom: 0 }}>
              <div className="banner-content">
                <CheckCircleIcon width={18} height={18} />
                <span>Application submitted for this position.</span>
              </div>
              <Link to="/my-applications" className="btn btn-secondary btn-sm">
                View Status
                <ArrowRightIcon width={14} height={14} />
              </Link>
            </div>
          ) : (
            <div>
              <div className="field-group" style={{ marginBottom: '0.85rem' }}>
                <label htmlFor={`cover-letter-${job.id}`} className="field-label">
                  Cover Note <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span>
                </label>
                <textarea
                  id={`cover-letter-${job.id}`}
                  className="textarea"
                  style={{ minHeight: 88 }}
                  placeholder="Share relevant experience, projects, or why you are excited about this role..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={() => onApply(job.id)}
                disabled={applying}
                className="btn btn-success btn-lg btn-block"
              >
                {applying ? 'Submitting application...' : 'Apply for this Position'}
                {!applying && <ArrowRightIcon width={16} height={16} />}
              </button>
            </div>
          )
        )}

        {user?.role === 'recruiter' && (
          <div className="banner banner-info" style={{ marginBottom: 0 }}>
            <div className="banner-content">
              <BriefcaseIcon width={17} height={17} />
              <span>Signed in as recruiter. Manage your postings in Recruiter Hub.</span>
            </div>
            <Link to="/recruiter/dashboard" className="btn btn-secondary btn-sm">
              Open Hub
            </Link>
          </div>
        )}

        {!user && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.85rem',
              padding: '1rem 1.15rem',
              background: 'var(--accent-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--accent-border)'
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                Interested in this role?
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Sign in or create a candidate account to submit your application.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [companiesById, setCompaniesById] = useState({});
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const { user } = useAuth();

  const fetchJobs = useCallback(async (overrides = {}) => {
    const nextSearch = overrides.search !== undefined ? overrides.search : search;
    const nextLocation = overrides.location !== undefined ? overrides.location : location;
    const nextType = overrides.job_type !== undefined ? overrides.job_type : jobType;
    const nextPage = overrides.page !== undefined ? overrides.page : page;

    setLoading(true);
    try {
      const { data } = await api.get('/jobs', {
        params: {
          search: nextSearch.trim() || undefined,
          location: nextLocation.trim() || undefined,
          job_type: nextType || undefined,
          page: nextPage,
          limit: PAGE_SIZE
        }
      });
      const fetched = data.jobs || [];
      setJobs(fetched);
      setSelectedJobId((prev) => (fetched.some((j) => j.id === prev) ? prev : fetched[0]?.id || null));
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load jobs right now.' });
    } finally {
      setLoading(false);
    }
  }, [search, location, jobType, page]);

  const fetchAppliedJobs = useCallback(async () => {
    if (user?.role !== 'candidate') {
      setAppliedJobIds([]);
      return;
    }
    try {
      const { data } = await api.get('/applications/me');
      setAppliedJobIds(Array.isArray(data) ? data.map((app) => app.job_id) : []);
    } catch (err) {
      console.error(err);
    }
  }, [user]);

  useEffect(() => {
    fetchJobs({ page: 1 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchAppliedJobs();
  }, [fetchAppliedJobs]);

  useEffect(() => {
    let active = true;
    api.get('/companies')
      .then(({ data }) => {
        if (!active || !Array.isArray(data)) return;
        const map = {};
        data.forEach((c) => {
          map[c.id] = c;
        });
        setCompaniesById(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileDetailOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileDetailOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileDetailOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs({ page: 1 });
  };

  const handleChipSelect = (value) => {
    setJobType(value);
    setPage(1);
    fetchJobs({ job_type: value, page: 1 });
  };

  const handleResetFilters = () => {
    setSearch('');
    setLocation('');
    setJobType('');
    setPage(1);
    fetchJobs({ search: '', location: '', job_type: '', page: 1 });
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    fetchJobs({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectJob = (jobId, forceMobileModal = false) => {
    setSelectedJobId(jobId);
    setCoverLetter('');
    if (forceMobileModal || window.innerWidth <= 980) {
      setMobileDetailOpen(true);
    }
  };

  const handleApply = async (jobId) => {
    setFeedback(null);
    setApplying(true);
    try {
      await api.post('/applications', {
        job_id: jobId,
        cover_letter: coverLetter.trim() || undefined
      });
      setFeedback({ type: 'success', text: 'Application submitted successfully!' });
      setCoverLetter('');
      await fetchAppliedJobs();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to submit application.' });
    } finally {
      setApplying(false);
    }
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0] || null;
  const hasFilters = Boolean(search.trim() || location.trim() || jobType);

  return (
    <div>
      <section className="hero-band">
        <div className="hero-inner">
          <div className="hero-eyebrow">
            Curated Career Opportunities
          </div>
          <h1 className="hero-title">Find your next role, without the noise.</h1>
          <p className="hero-subtitle">
            Browse verified openings from growing teams, inspect compensation and requirements upfront, and apply in seconds.
          </p>

          <form onSubmit={handleSearchSubmit} className="search-dock">
            <div className="input-with-icon">
              <span className="input-icon">
                <SearchIcon width={16} height={16} />
              </span>
              <input
                className="input"
                placeholder="Job title, skills, or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search jobs by keyword"
              />
            </div>

            <div className="input-with-icon">
              <span className="input-icon">
                <MapPinIcon width={16} height={16} />
              </span>
              <input
                className="input"
                placeholder="Location or Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter by location"
              />
            </div>

            <select
              className="select"
              value={jobType}
              onChange={(e) => handleChipSelect(e.target.value)}
              aria-label="Filter by job type"
            >
              {JOB_TYPES.map((t) => (
                <option key={t.value || 'all'} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Searching...' : 'Search Jobs'}
            </button>
          </form>

          <div className="filter-strip">
            <div className="filter-chips" role="group" aria-label="Quick job type filters">
              {JOB_TYPES.map((t) => (
                <button
                  key={t.value || 'all'}
                  type="button"
                  onClick={() => handleChipSelect(t.value)}
                  className={`chip${jobType === t.value ? ' is-active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {hasFilters && (
                <button type="button" onClick={handleResetFilters} className="btn btn-ghost btn-sm">
                  <XIcon width={14} height={14} />
                  Clear filters
                </button>
              )}
              <span>
                {loading ? 'Loading roles...' : `${jobs.length} ${jobs.length === 1 ? 'role' : 'roles'} on page ${page}`}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="page-container">
        {feedback && (
          <div className={`banner ${feedback.type === 'success' ? 'banner-success' : 'banner-error'}`}>
            <div className="banner-content">
              {feedback.type === 'success' ? (
                <CheckCircleIcon width={18} height={18} />
              ) : (
                <AlertCircleIcon width={18} height={18} />
              )}
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="btn btn-ghost btn-sm"
              aria-label="Dismiss message"
              style={{ padding: '0.25rem' }}
            >
              <XIcon width={15} height={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="workspace-split">
            <div className="job-list-col">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-card">
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--bg-muted)' }} />
                    <div style={{ flex: 1 }}>
                      <div className="skeleton-line" style={{ width: '65%', marginBottom: 8 }} />
                      <div className="skeleton-line" style={{ width: '40%' }} />
                    </div>
                  </div>
                  <div className="skeleton-line" style={{ width: '92%', marginTop: 16 }} />
                  <div className="skeleton-line" style={{ width: '75%', marginTop: 8 }} />
                </div>
              ))}
            </div>
            <div className="skeleton-card job-detail-desktop" style={{ minHeight: 360 }}>
              <div className="skeleton-line" style={{ width: '50%', height: 22, marginBottom: 12 }} />
              <div className="skeleton-line" style={{ width: '30%', marginBottom: 24 }} />
              <div className="skeleton-line" style={{ width: '100%', marginBottom: 10 }} />
              <div className="skeleton-line" style={{ width: '96%', marginBottom: 10 }} />
              <div className="skeleton-line" style={{ width: '80%' }} />
            </div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <BriefcaseIcon width={24} height={24} />
            </div>
            <h2 className="empty-title">No matching positions found</h2>
            <p className="empty-desc">
              Try broadening your keyword search, clearing location constraints, or switching job type filters.
            </p>
            {hasFilters && (
              <button type="button" onClick={handleResetFilters} className="btn btn-primary">
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="workspace-split">
            <div className="job-list-col">
              {jobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                const isApplied = appliedJobIds.includes(job.id);
                const tone = getAvatarTone(job.company_name);
                const salary = formatSalary(job.salary_min, job.salary_max);

                return (
                  <article
                    key={job.id}
                    className={`job-card${isSelected ? ' is-selected' : ''}`}
                    tabIndex={0}
                    onClick={() => handleSelectJob(job.id)}
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSelectJob(job.id);
                      }
                    }}
                  >
                    <div className="job-card-head">
                      <div className="job-card-identity">
                        <div
                          className="monogram"
                          style={{ background: tone.bg, color: tone.color, borderColor: tone.border }}
                        >
                          {getInitials(job.company_name)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h3 className="job-card-title">{job.title}</h3>
                          <p className="job-card-company">{job.company_name}</p>
                        </div>
                      </div>
                      {isApplied && (
                        <span className="badge badge-success">
                          <CheckCircleIcon width={12} height={12} />
                          Applied
                        </span>
                      )}
                    </div>

                    <p className="job-card-excerpt">{job.description}</p>

                    <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                      <div className="meta-row">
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

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatRelativeDate(job.created_at)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm mobile-detail-trigger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectJob(job.id, true);
                          }}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {(page > 1 || jobs.length === PAGE_SIZE) && (
                <div className="pagination-bar">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    <ChevronLeftIcon width={15} height={15} />
                    Previous
                  </button>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Page {page}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={jobs.length < PAGE_SIZE}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Next
                    <ChevronRightIcon width={15} height={15} />
                  </button>
                </div>
              )}
            </div>

            {selectedJob && (
              <aside className="job-detail-panel job-detail-desktop" aria-label="Selected job details">
                <JobDetailContent
                  job={selectedJob}
                  companyInfo={companiesById[selectedJob.company_id]}
                  user={user}
                  isApplied={appliedJobIds.includes(selectedJob.id)}
                  coverLetter={coverLetter}
                  setCoverLetter={setCoverLetter}
                  applying={applying}
                  onApply={handleApply}
                />
              </aside>
            )}
          </div>
        )}
      </div>

      {mobileDetailOpen && selectedJob && (
        <div
          className="modal-backdrop"
          onClick={() => setMobileDetailOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <JobDetailContent
              job={selectedJob}
              companyInfo={companiesById[selectedJob.company_id]}
              user={user}
              isApplied={appliedJobIds.includes(selectedJob.id)}
              coverLetter={coverLetter}
              setCoverLetter={setCoverLetter}
              applying={applying}
              onApply={handleApply}
              onCloseMobile={() => setMobileDetailOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
