import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import type { User } from '../types';

interface AdminStatus {
  hasAdmin: boolean;
  envPasscodeActive: boolean;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  adminStatus: AdminStatus;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<User>;
  logout: () => Promise<void>;
  claimAdmin: (name: string, email: string, password: string) => Promise<User>;
  loginWithAdminPasscode: (passcode: string) => Promise<User>;
  refreshUser: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({ hasAdmin: true, envPasscodeActive: false });

  const refreshAdminStatus = useCallback(async () => {
    try {
      const status = await apiFetch<AdminStatus>('/auth/admin-status');
      setAdminStatus(status);
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User }>('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshAdminStatus();
  }, [refreshUser, refreshAdminStatus]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiFetch<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string, confirmPassword: string) => {
      const data = await apiFetch<{ user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });
      setUser(data.user);
      return data.user;
    },
    []
  );

  const claimAdmin = useCallback(
    async (name: string, email: string, password: string) => {
      const data = await apiFetch<{ user: User }>('/auth/claim-admin', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setUser(data.user);
      await refreshAdminStatus();
      return data.user;
    },
    [refreshAdminStatus]
  );

  const loginWithAdminPasscode = useCallback(async (passcode: string) => {
    const data = await apiFetch<{ user: User }>('/auth/admin-passcode', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminStatus,
        login,
        register,
        logout,
        claimAdmin,
        loginWithAdminPasscode,
        refreshUser,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
