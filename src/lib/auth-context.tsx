import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Tenant, SystemSettings } from '../types';
import { api, setAuthToken, getAuthToken, setStoredTenantSlug, getStoredTenantSlug } from './api';

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  tenantSlug: string;
  settings: SystemSettings | null;
  isLoading: boolean;
  needsSetup: boolean;
  login: (email: string, password: string, tenantSlug?: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string; phone?: string; role?: string; gradeLevel?: string }) => Promise<void>;
  logout: () => void;
  switchTenant: (slug: string) => void;
  refreshUser: () => Promise<void>;
  completeInitialSetup: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [tenantSlug, setTenantSlugState] = useState<string>(getStoredTenantSlug());
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);

  const fetchTenantAndUser = async (currentSlug: string) => {
    setIsLoading(true);
    try {
      // 0. Check initial setup requirement
      try {
        const setupRes = await api.auth.getSetupStatus();
        if (setupRes.success && setupRes.needsSetup) {
          setNeedsSetup(true);
        } else {
          setNeedsSetup(false);
        }
      } catch (err) {
        console.warn('Could not check setup status:', err);
      }

      // 1. Fetch current tenant info
      try {
        const tenantRes = await api.student.getTenantInfo(currentSlug);
        if (tenantRes.success) {
          setTenant(tenantRes.tenant);
        }
      } catch (err) {
        console.warn('Could not load tenant info for slug:', currentSlug);
      }

      // 2. If token exists, verify and get user session
      const token = getAuthToken();
      if (token) {
        try {
          const meRes = await api.auth.me();
          if (meRes.success) {
            setUser(meRes.user);
            if (meRes.tenant) setTenant(meRes.tenant);
            if (meRes.settings) setSettings(meRes.settings as any);
          }
        } catch (err) {
          console.warn('Session expired, clearing token');
          setAuthToken(null);
          setUser(null);
        }
      }
    } catch (err) {
      console.error('Initial load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantAndUser(tenantSlug);
  }, [tenantSlug]);

  const switchTenant = (slug: string) => {
    const clean = slug.trim().toLowerCase();
    setStoredTenantSlug(clean);
    setTenantSlugState(clean);
  };

  const completeInitialSetup = (newUser: User) => {
    setUser(newUser);
    setNeedsSetup(false);
    refreshUser();
  };

  const login = async (email: string, password: string, customTenantSlug?: string) => {
    const res = await api.auth.login({
      email,
      password,
      tenantSlug: customTenantSlug || tenantSlug,
    });
    if (res.success && res.token) {
      setAuthToken(res.token);
      setUser(res.user);
      if (res.tenant) {
        setTenant(res.tenant);
        switchTenant(res.tenant.slug);
      }
    }
  };

  const register = async (data: { name: string; email: string; password: string; phone?: string; role?: string; gradeLevel?: string }) => {
    const res = await api.auth.register({
      ...data,
      tenantSlug,
    });
    if (res.success && res.token) {
      setAuthToken(res.token);
      setUser(res.user);
      if (res.tenant) setTenant(res.tenant);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const token = getAuthToken();
    if (token) {
      const res = await api.auth.me();
      if (res.success) {
        setUser(res.user);
        if (res.tenant) setTenant(res.tenant);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        tenantSlug,
        settings,
        isLoading,
        needsSetup,
        login,
        register,
        logout,
        switchTenant,
        refreshUser,
        completeInitialSetup,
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
