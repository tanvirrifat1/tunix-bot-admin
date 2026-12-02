'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { useLoginMutation } from '@/redux/features/auth/authApi';
import {
  logout as logoutAction,
  selectAuthHydrated,
  selectCurrentUser,
  selectToken,
  setCredentials,
} from '@/redux/features/auth/authSlice';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarLetter: string;
}

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isMounted: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('') || 'A';

// Pulls the backend's `message` out of an RTK Query error, if there is one
const errorMessageOf = (error: unknown): string => {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  if (error && typeof error === 'object' && 'status' in error && error.status === 'FETCH_ERROR') {
    return 'Cannot reach the API server. Is the backend running?';
  }
  return 'Authentication failed. Please verify credentials.';
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const storedUser = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectToken);
  const [loginRequest] = useLoginMutation();

  // True once StoreProvider has restored any saved session
  const isMounted = useAppSelector(selectAuthHydrated);

  const user = useMemo<AdminUser | null>(
    () =>
      storedUser && {
        id: storedUser.id,
        name: storedUser.name,
        email: storedUser.email,
        role: storedUser.role,
        avatarLetter: initialsOf(storedUser.name),
      },
    [storedUser]
  );

  const login = async (email: string, password: string) => {
    try {
      const { accessToken, user: u } = await loginRequest({
        email: email.trim().toLowerCase(),
        password,
      }).unwrap();
      if (u.role !== 'ADMIN') {
        return { success: false, error: 'This account does not have admin access.' };
      }
      dispatch(
        setCredentials({
          token: accessToken,
          user: { id: u._id, name: u.name, email: u.email, role: u.role },
        })
      );
      return { success: true };
    } catch (error) {
      return { success: false, error: errorMessageOf(error) };
    }
  };

  const logout = () => {
    dispatch(logoutAction());
    router.replace('/login');
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: Boolean(token), isMounted, login, logout }}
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
