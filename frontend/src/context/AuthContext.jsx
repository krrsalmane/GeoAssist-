import { createContext, useEffect, useState } from 'react';
import * as authService from '../services/authService.js';
import { getToken, setToken, removeToken } from '../services/api.js';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        setUser(await authService.getMe());
      } catch {
        removeToken(); 
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  // Met à jour l'utilisateur en mémoire (ex: position ou disponibilité)
  const updateUser = (changes) => {
    setUser((prev) => (prev ? { ...prev, ...changes } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};