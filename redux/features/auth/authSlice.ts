import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  // True once the saved session (if any) has been read from localStorage
  hydrated: boolean;
}

export const AUTH_TOKEN_KEY = 'zumi_admin_token';
export const AUTH_USER_KEY = 'zumi_admin_user';

// Reads the `exp` claim of a JWT (no signature check: the backend verifies the token)
export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const initialState: AuthState = { user: null, token: null, hydrated: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    restoreSession: (state, action: PayloadAction<{ user: AuthUser; token: string } | null>) => {
      if (action.payload) {
        state.user = action.payload.user;
        state.token = action.payload.token;
      }
      state.hydrated = true;
    },
    setCredentials: (state, action: PayloadAction<{ user: AuthUser; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

export const { restoreSession, setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectToken = (state: RootState) => state.auth.token;
export const selectAuthHydrated = (state: RootState) => state.auth.hydrated;
export const selectIsAuthenticated = (state: RootState) => Boolean(state.auth.token);
