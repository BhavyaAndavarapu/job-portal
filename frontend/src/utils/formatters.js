export const JOB_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' }
];

export const JOB_TYPE_LABELS = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract'
};

export const APPLICATION_STATUSES = [
  { value: 'applied', label: 'Applied', tone: 'neutral', step: 0 },
  { value: 'under_review', label: 'Under Review', tone: 'warning', step: 1 },
  { value: 'shortlisted', label: 'Shortlisted', tone: 'info', step: 2 },
  { value: 'hired', label: 'Hired', tone: 'success', step: 3 },
  { value: 'rejected', label: 'Rejected', tone: 'danger', step: -1 }
];

export const STATUS_META = APPLICATION_STATUSES.reduce((acc, item) => {
  acc[item.value] = item;
  return acc;
}, {});

export function formatJobType(jobType) {
  return JOB_TYPE_LABELS[jobType] || jobType || 'Full-time';
}

function formatAmount(num) {
  if (num === null || num === undefined || num === '') return null;
  const n = Number(num);
  if (Number.isNaN(n) || n <= 0) return null;
  if (n >= 1000) {
    const k = n / 1000;
    return `$${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `$${n.toLocaleString()}`;
}

export function formatSalary(min, max) {
  const fMin = formatAmount(min);
  const fMax = formatAmount(max);
  if (fMin && fMax) return `${fMin} – ${fMax}`;
  if (fMin) return `From ${fMin}`;
  if (fMax) return `Up to ${fMax}`;
  return null;
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return 'Recently';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks}w ago`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getInitials(name) {
  if (!name) return 'JP';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' },
  { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
  { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  { bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
  { bg: '#fdf2f8', color: '#be185d', border: '#fbcfe8' },
  { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' }
];

export function getAvatarTone(seed = '') {
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function getApiErrorMessage(err, fallback, baseUrl) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response) {
    const target = baseUrl || 'the API server';
    return `Cannot reach ${target}. Verify the backend is deployed/running and REACT_APP_API_URL is set.`;
  }
  return err.message || fallback;
}
