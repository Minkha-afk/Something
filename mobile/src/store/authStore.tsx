import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '../types';
import { setToken, removeToken, getToken } from '../api/client';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  saveAuth: (token: string, user: User) => Promise<void>;
  clearAuth: () => Promise<void>;
  restoreAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
  });

  const saveAuth = useCallback(async (token: string, user: User) => {
    await setToken(token);
    setState({ user, token, isAuthenticated: true });
  }, []);

  const clearAuth = useCallback(async () => {
    await removeToken();
    setState({ user: null, token: null, isAuthenticated: false });
  }, []);

  const restoreAuth = useCallback(async (): Promise<boolean> => {
    const token = await getToken();
    if (!token) return false;
    // Token exists - mark as authenticated; user info loaded from API on demand
    setState({ user: null, token, isAuthenticated: true });
    return true;
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, saveAuth, clearAuth, restoreAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthStore = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthStore must be used within AuthProvider');
  return ctx;
};
