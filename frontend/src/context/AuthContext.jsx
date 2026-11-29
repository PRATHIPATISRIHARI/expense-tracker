import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  loginUser,
  registerUser,
  fetchCurrentUser,
  logoutUser,
  getStoredUser,
} from '../services/authService';
import { getStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [isInitializing, setIsInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Validate stored token on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = getStoredToken();
      if (!token) {
        setCurrentUser(null);
        setIsInitializing(false);
        return;
      }
      try {
        const user = await fetchCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        // If 401 or token expired, log out
        logoutUser();
        setCurrentUser(null);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const result = await loginUser(email, password);
      setCurrentUser(result);
      return result;
    } catch (err) {
      setAuthError(err.message || 'Login failed. Please verify your credentials.');
      throw err;
    }
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    setAuthError(null);
    try {
      const result = await registerUser(fullName, email, password);
      setCurrentUser(result);
      return result;
    } catch (err) {
      setAuthError(err.message || 'Registration failed.');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setCurrentUser(null);
    setAuthError(null);
  }, []);

  const updateCurrentUser = useCallback((updatedFields) => {
    setCurrentUser((prev) => {
      const next = { ...prev, ...updatedFields };
      try {
        localStorage.setItem('spendwise_user_profile', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isInitializing,
        authError,
        setAuthError,
        login,
        register,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
