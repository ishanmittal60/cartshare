import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import client from '../api/client.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('cartshare_token');
    const storedUser = localStorage.getItem('cartshare_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  async function refreshProfile() {
    if (!token) return;
    try {
      const { data } = await client.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('cartshare_user', JSON.stringify(data.user));
    } catch (error) {
      console.error('Profile refresh failed', error.message);
      logout();
    }
  }

  function login(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('cartshare_token', nextToken);
    localStorage.setItem('cartshare_user', JSON.stringify(nextUser));
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('cartshare_token');
    localStorage.removeItem('cartshare_user');
  }

  const value = useMemo(
    () => ({ user, token, loading, login, logout, refreshProfile }),
    [user, token, loading]
  );

  if (loading) {
    return <div className="p-10 text-center text-slate-600">Loading CartShare…</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  return useContext(AuthContext);
}
