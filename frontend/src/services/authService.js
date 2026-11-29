import { api, setStoredToken, getStoredToken } from './api';

const USER_KEY = 'spendwise_user_profile';

export async function loginUser(email, password) {
  const data = await api.post('/auth/login', { email, password });
  if (data?.token) {
    setStoredToken(data.token);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }
  return data;
}

export async function registerUser(fullName, email, password) {
  const data = await api.post('/auth/register', { fullName, email, password });
  if (data?.token) {
    setStoredToken(data.token);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }
  return data;
}

export async function fetchCurrentUser() {
  return await api.get('/auth/me');
}

export function logoutUser() {
  setStoredToken(null);
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
