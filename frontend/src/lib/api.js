const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('calorie-tracker-token');
}

export function saveToken(token) {
  localStorage.setItem('calorie-tracker-token', token);
}

export function clearToken() {
  localStorage.removeItem('calorie-tracker-token');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || data.errors?.[0]?.msg || 'Request failed');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getDashboard: (date) => request(`/dashboard?date=${date}`),
  getHealthMetrics: (date) => request(`/health-metrics?date=${date}`),
  syncHealthMetrics: (payload) => request('/health-sync', { method: 'POST', body: JSON.stringify(payload) }),
  getSettings: () => request('/settings'),
  updateSettings: (payload) => request('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  getFoods: (search = '') => request(`/foods?search=${encodeURIComponent(search)}`),
  createFood: (payload) => request('/foods', { method: 'POST', body: JSON.stringify(payload) }),
  lookupBarcode: (barcode) => request(`/barcode/${encodeURIComponent(barcode)}`),
  logEntry: (payload) => request('/entries', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEntry: (id) => request(`/entries/${id}`, { method: 'DELETE' })
};
