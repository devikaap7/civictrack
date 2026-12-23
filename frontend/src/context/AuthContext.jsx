import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('civictrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('civictrack_token');
    if (token && !user) {
      setLoading(true);
      authAPI
        .getProfile()
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('civictrack_user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          localStorage.removeItem('civictrack_token');
          localStorage.removeItem('civictrack_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('civictrack_token', res.data.access_token);
    localStorage.setItem('civictrack_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    localStorage.setItem('civictrack_token', res.data.access_token);
    localStorage.setItem('civictrack_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('civictrack_token');
    localStorage.removeItem('civictrack_user');
    setUser(null);
  };

  const refreshUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('civictrack_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
