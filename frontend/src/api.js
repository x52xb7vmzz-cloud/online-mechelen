const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function getAuthHeader() {
  if (typeof window === 'undefined') {
    return {};
  }
  const token = window.localStorage.getItem('online.adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.auth ? getAuthHeader() : {}),
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function apiGet(path, options = {}) {
  return request(path, { ...options, method: 'GET' });
}

export function apiPost(path, body, options = {}) {
  return request(path, { ...options, method: 'POST', body });
}

export function apiPut(path, body, options = {}) {
  return request(path, { ...options, method: 'PUT', body });
}

export function apiPatch(path, body, options = {}) {
  return request(path, { ...options, method: 'PATCH', body });
}

export function apiDelete(path, options = {}) {
  return request(path, { ...options, method: 'DELETE' });
}

export function saveAdminToken(token) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('online.adminToken', token);
  }
}

export function clearAdminToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('online.adminToken');
  }
}
