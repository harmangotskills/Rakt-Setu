import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import ApiClient from '../services/api';
import { purgeLegacyStorage } from '../utils/storage';
import { mapPortalRoleToServerRole, normalizeUserSession } from '../utils/session';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSessionState = useCallback(() => {
    ApiClient.clearToken();
    setUser(null);
    setSession(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await ApiClient.auth.getMe();
      if (res && res.success && res.data && res.data.user) {
        const rawUser = res.data.user;
        const normalized = normalizeUserSession(rawUser);
        setUser(rawUser);
        setSession(normalized);
        return normalized;
      }
      clearSessionState();
      return null;
    } catch (err) {
      clearSessionState();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSessionState]);

  useEffect(() => {
    purgeLegacyStorage();
    ApiClient.setUnauthorizedHandler(() => {
      setUser(null);
      setSession(null);
    });
    refreshSession();

    return () => {
      ApiClient.setUnauthorizedHandler(null);
    };
  }, [refreshSession]);

  const login = useCallback(async (email, password, expectedRole) => {
    if (!email || !password) {
      return { success: false, message: 'Please enter your email and password.' };
    }

    const serverRole = mapPortalRoleToServerRole(expectedRole);

    try {
      const res = await ApiClient.auth.login(email.trim(), password, serverRole);
      if (res && res.success && res.data && res.data.user) {
        if (res.data.token) {
          ApiClient.setToken(res.data.token);
        }
        const rawUser = res.data.user;
        const normalized = normalizeUserSession(rawUser);
        setUser(rawUser);
        setSession(normalized);
        return { success: true, user: rawUser, session: normalized };
      }
      return { success: false, message: 'Authentication service unavailable.' };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Invalid credentials or server unreachable.'
      };
    }
  }, []);

  const register = useCallback(async (details) => {
    const { name, email, password, confirmPassword, role, ...extra } = details || {};

    if (!name || !email || !password || !role) {
      return { success: false, message: 'Please fill in all mandatory fields.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { success: false, message: 'Please provide a valid email address.' };
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match.' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    try {
      const res = await ApiClient.auth.register({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        confirmPassword,
        role,
        ...extra
      });

      if (res && res.success && res.data && res.data.user) {
        if (res.data.token) {
          ApiClient.setToken(res.data.token);
        }
        const rawUser = res.data.user;
        const normalized = normalizeUserSession(rawUser);
        setUser(rawUser);
        setSession(normalized);
        return { success: true, user: rawUser, session: normalized };
      }
      return { success: false, message: 'Registration service unavailable.' };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Registration failed. Server unreachable.'
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await ApiClient.auth.logout();
    } catch (e) {
      // Clear local session state even if network request fails
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const updateSessionFields = useCallback((patch) => {
    setSession((prev) => (prev ? { ...prev, ...patch } : prev));
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      isAuthenticated: Boolean(session && session.userId),
      refreshSession,
      login,
      register,
      logout,
      updateSessionFields
    }),
    [user, session, loading, refreshSession, login, register, logout, updateSessionFields]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
