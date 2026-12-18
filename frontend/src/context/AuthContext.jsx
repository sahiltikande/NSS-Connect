import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore, STAFF_ROLES, OFFICER_ROLES } from '../services/api';

const AuthContext = createContext(null);
const LAST_PORTAL_KEY = 'nss.lastPortal';
const REMEMBER_EMAIL_KEY = 'nss.rememberEmail';

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [sessionExpired, setSessionExpired] = useState(false);

  const logout = useCallback((expired = false) => {
    tokenStore.clear();
    setMe(null);
    setSessionExpired(expired === true);
    window.location.hash = '';
  }, []);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setMe(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await api('/auth/me');
      setMe(data);
      return data;
    } catch {
      logout(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    setUnauthorizedHandler(() => logout(true));
    refresh();
  }, [logout, refresh]);

  /** Signs in through a portal. Throws an Error (with .code) on failure. */
  const login = async ({ email, password, portal, remember }) => {
    const result = await api('/auth/login', { method: 'POST', body: { email, password, portal }, auth: false });
    tokenStore.set(result.token, remember);
    localStorage.setItem(LAST_PORTAL_KEY, portal);
    if (remember) localStorage.setItem(REMEMBER_EMAIL_KEY, email);
    else localStorage.removeItem(REMEMBER_EMAIL_KEY);
    setSessionExpired(false);
    await refresh();
  };

  const value = {
    me,
    setMe,
    loading,
    sessionExpired,
    login,
    logout,
    refresh,
    lastPortal: localStorage.getItem(LAST_PORTAL_KEY),
    rememberedEmail: localStorage.getItem(REMEMBER_EMAIL_KEY) || '',
    isStaff: Boolean(me && STAFF_ROLES.includes(me.role)),
    isOfficer: Boolean(me && OFFICER_ROLES.includes(me.role)),
    isAdmin: me?.role === 'SUPER_ADMIN',
    displayName: me?.profile
      ? `${me.profile.firstName} ${me.profile.lastName}`
      : (me?.email?.split('@')[0] || '').replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
