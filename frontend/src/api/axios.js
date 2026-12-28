import axios from 'axios';

function resolveBaseUrl() {
  const configured = process.env.REACT_APP_API_URL?.trim();
  if (configured && !configured.includes('your-backend-url')) {
    return configured.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return 'http://localhost:5000/api';
  }
  return 'https://job-portal-backend-liard-nu.vercel.app/api';
}

const api = axios.create({
  baseURL: resolveBaseUrl()
});

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear stale/invalid JWT sessions automatically when the API rejects the token
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const requestUrl = error.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    const isTokenFailure =
      !isLoginRequest &&
      (status === 401 || (status === 403 && message === 'Invalid or expired token.'));

    if (isTokenFailure && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }

    return Promise.reject(error);
  }
);

export default api;
