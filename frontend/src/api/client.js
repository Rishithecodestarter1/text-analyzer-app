const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'techmiss3_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  constructor(message, status = 500, code = 'API_ERROR', details = null, submissionId = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.submissionId = submissionId;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token = getStoredToken(), timeoutMs = 65000 } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errObj = data?.error || {};
      throw new ApiError(
        errObj.message || `Request failed with status ${response.status}`,
        response.status,
        errObj.code || 'HTTP_ERROR',
        errObj.details || null,
        errObj.submissionId || null
      );
    }

    return data?.data ?? data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err.name === 'AbortError') {
      throw new ApiError(
        'The server took too long to respond (free-tier services may take up to 50s to wake up). Please try again.',
        504,
        'REQUEST_TIMEOUT'
      );
    }
    throw new ApiError(
      'Unable to reach the server. Please check your connection or verify the backend is running.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timer);
  }
}
