'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, authApi } from '@/lib/api-client';
import type { User, LoginResponse, RegisterResponse } from '@/types/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const token = api.getAccessToken();
      if (!token) {
        setUser(null);
        return;
      }

      const data = await authApi.me() as { user: User };
      setUser(data.user);
    } catch {
      setUser(null);
      api.clearTokens();
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      await refreshUser();
      setIsLoading(false);
    };

    initAuth();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const response = await authApi.login(email, password) as LoginResponse;
    api.setAccessToken(response.tokens.accessToken);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('refreshToken', response.tokens.refreshToken);
    }
    
    setUser(response.user);
  };

  const register = async (email: string, password: string, name?: string) => {
    const response = await authApi.register(email, password, name) as RegisterResponse;
    api.setAccessToken(response.tokens.accessToken);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('refreshToken', response.tokens.refreshToken);
    }
    
    setUser(response.user);
  };

  const logout = () => {
    api.clearTokens();
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}




