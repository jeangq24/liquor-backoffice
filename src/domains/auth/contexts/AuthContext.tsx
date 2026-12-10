import React, { createContext, useEffect, useState } from 'react';
import { authService } from '@/services';
import { STORAGE_KEYS } from '@/utils/constants';
import type { User, AuthContextType } from '@/types';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const storedUser = localStorage.getItem(STORAGE_KEYS.AUTH_USER);

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          console.log('[AuthProvider] Session restored from localStorage');
        } catch (error) {
          console.error('[AuthProvider] Failed to restore session:', error);
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
        }
      }

      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Logging hook para ver cambios de estado
  useEffect(() => {
    const isAuthenticated = !!token && !!user;
    console.log('[AuthProvider] State updated:', {
      isAuthenticated,
      token: token ? token.substring(0, 20) + '...' : null,
      user: user?.email,
      isLoading,
    });
  }, [token, user, isLoading]);

  const login = async (email: string, password: string) => {
    console.log('[AuthContext.login] Starting login for:', email);
    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });

      console.log('[AuthContext.login] Response received:', {
        token: response.token.substring(0, 20) + '...',
        user: response.user,
      });

      // Actualizar estado
      setToken(response.token);
      setUser(response.user);

      // Guardar en localStorage
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(response.user));

      console.log('[AuthContext.login] State updates queued');
    } catch (error) {
      console.error('[AuthContext.login] Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    console.log('[AuthContext.logout] Logging out');
    setToken(null);
    setUser(null);
    setIsLoading(false);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);

    authService.logout().catch(() => {
      // Logout request failed but client-side logout is complete
    });
  };

  const isAuthenticated = !!token && !!user;

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
