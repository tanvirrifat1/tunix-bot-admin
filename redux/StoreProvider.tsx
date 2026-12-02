'use client';

import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from './store';
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, isTokenExpired, restoreSession } from './features/auth/authSlice';

// Created at module scope, not during render: with cacheComponents enabled, Next.js
// rejects the Math.random() that RTK calls while building a store inside a component.
// This is safe on the server because nothing user-specific ever reaches the store there:
// the session is restored in useEffect and RTK Query only fetches in the browser.
const store = makeStore();

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  // Restore the saved session after mount (localStorage is not available during SSR)
  useEffect(() => {
    let session = null;
    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const user = localStorage.getItem(AUTH_USER_KEY);
      // An expired token is treated as logged out
      if (token && user && !isTokenExpired(token)) {
        session = { token, user: JSON.parse(user) };
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {}
    store.dispatch(restoreSession(session));
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
