import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fintrack_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((token, userData) => {
    if (token) {
      localStorage.setItem('fintrack_token', token);
    }
    if (userData) {
      localStorage.setItem('fintrack_user', JSON.stringify(userData));
      setUser(userData);
    }
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('fintrack_token');
    localStorage.removeItem('fintrack_user');
    setUser(null);
  }, []);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('fintrack_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      if (data?.user) {
        persistAuth(null, data.user);
      }
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [persistAuth, clearAuth]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    persistAuth(data.token, data.user);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persistAuth(data.token, data.user);
    return data;
  };

  const updateUser = (updatedUser) => {
    persistAuth(null, updatedUser);
  };

  const logout = () => {
    clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        currency: user?.currency || 'INR',
        login,
        register,
        logout,
        updateUser,
        refreshUser: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
