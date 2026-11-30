const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const TOKEN_KEY = 'spendwise_jwt_token';

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore localStorage access restrictions
  }
}

/** Helper to perform a fetch with timeout */
function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const config = { ...options, signal: controller.signal };
  return fetch(url, config)
    .finally(() => clearTimeout(id));
}

/** Health‑check endpoint used by the connection gate */
export async function checkBackendHealth() {
  // Render free services expose a simple /health or /.well-known/health check – we’ll use /health.
  const healthUrl = `${BASE_URL}/health`;
  try {
    const resp = await fetchWithTimeout(healthUrl, { method: 'GET' }, 15000);
    if (!resp.ok) {
      throw new Error(`Health check failed with ${resp.status}`);
    }
    // Expect JSON { status: 'ok' } but we ignore payload.
    return true;
  } catch (err) {
    // Any network error or abort means backend not ready.
    return false;
  }
}

export async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }

  let response;
  try {
    // Use a reasonable default timeout for every request.
    response = await fetchWithTimeout(url, config, 12000);
  } catch (networkErr) {
    if (networkErr.name === 'AbortError') {
      throw networkErr; // Propagate abort so higher layers can treat as timeout.
    }
    throw new ApiError(
      'Unable to connect to the SpendWise server. Please ensure the backend is running at ' + BASE_URL,
      0,
      networkErr
    );
  }

  if (response.status === 204) {
    return null;
  }

  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    if (data && typeof data === 'object') {
      if (data.message) {
        errorMessage = data.message;
      } else if (data.errors && typeof data.errors === 'object') {
        const errorList = Object.entries(data.errors).map(([k, v]) => `${k}: ${v}`);
        errorMessage = errorList.join(', ');
      } else if (data.error) {
        errorMessage = data.error;
      }
    } else if (typeof data === 'string' && data.trim()) {
      errorMessage = data;
    }

    throw new ApiError(errorMessage, response.status, data);
  }

  return data;
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
};
