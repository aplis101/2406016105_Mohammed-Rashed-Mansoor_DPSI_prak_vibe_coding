import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { DB } from '../db';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => DB.getSession());

  const login = useCallback((username, password) => {
    if (username === 'kasir' && password === '12345') {
      const u = { username, displayName: 'Kasir', role: 'kasir' };
      DB.setSession(u);
      setUser(u);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    DB.clearSession();
    setUser(null);
  }, []);

  const isLoggedIn = !!user;

  useEffect(() => { DB.seed(); }, []);

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
