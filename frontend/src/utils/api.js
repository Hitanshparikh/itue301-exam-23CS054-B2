const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

/**
 * Lightweight fetch wrapper around MediSlot's Express API.
 * Always returns { ok, status, data, cacheHeader } and throws structured errors when requested.
 */
export async function apiRequest(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
    cacheHeader: response.headers.get('X-Cache'),
  };
}

export { API_BASE_URL };
