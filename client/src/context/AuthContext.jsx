import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, jsonBody } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('studybuddy-token');
    if (!token) { setLoading(false); return () => { active = false; }; }
    api('/auth/me').then(({ user: currentUser }) => { if (active) setUser(currentUser); })
      .catch(() => localStorage.removeItem('studybuddy-token'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => { localStorage.removeItem('studybuddy-token'); setUser(null); };
    window.addEventListener('studybuddy:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('studybuddy:unauthorized', handleUnauthorized);
  }, []);

  async function authenticate(mode, values) {
    const { token, user: signedInUser } = await api(`/auth/${mode}`, { method: 'POST', body: jsonBody(values) });
    localStorage.setItem('studybuddy-token', token);
    setUser(signedInUser);
    return signedInUser;
  }

  function logout() {
    localStorage.removeItem('studybuddy-token');
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, authenticate, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
