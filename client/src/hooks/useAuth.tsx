'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Permissions } from '@/types';
import { getUser, getToken, setAuth, clearAuth } from '@/lib/auth';
import api from '@/lib/api';

interface AuthContextType {
  user: User | null;
  permissions: Permissions | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Permissions | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    try {
      const token = getToken();
      if (!token) { setUser(null); setPermissions(null); return; }
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        setPermissions(res.data.permissions);
      }
    } catch {
      setUser(null);
      setPermissions(null);
    }
  };

  useEffect(() => {
    const init = async () => {
      const stored = getUser();
      if (stored && getToken()) {
        setUser(stored);
        await refreshProfile();
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = (token: string, userData: User) => {
    setAuth(token, userData);
    setUser(userData);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    setPermissions(null);
  };

  return (
    <AuthContext.Provider value={{ user, permissions, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
