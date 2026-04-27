import { useCallback, useState } from 'react';
import { api } from '../api/client';
import type { AuthTokens } from '../types/api';

interface AuthState {
  user: AuthTokens['user'] | null;
  token: string | null;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(() => {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    return {
      token,
      user: userStr ? (JSON.parse(userStr) as AuthTokens['user']) : null,
    };
  });

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.post<AuthTokens>('/auth/login', { email, password });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setAuth({ token: result.accessToken, user: result.user });
    return result;
  }, []);

  const register = useCallback(async (email: string, displayName: string, password: string) => {
    const result = await api.post<AuthTokens>('/auth/register', { email, displayName, password });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setAuth({ token: result.accessToken, user: result.user });
    return result;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setAuth({ token: null, user: null });
  }, []);

  return { ...auth, login, register, logout };
}
