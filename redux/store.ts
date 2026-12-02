import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from './api/baseApi';
import authReducer, {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  logout,
  setCredentials,
} from './features/auth/authSlice';

// Keep the auth session in localStorage so a page refresh doesn't log the admin out
const authPersistence = createListenerMiddleware();
authPersistence.startListening({
  matcher: isAnyOf(setCredentials, logout),
  effect: (action, listenerApi) => {
    const { user, token } = (listenerApi.getState() as RootState).auth;
    try {
      if (token && user) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {}
    if (logout.match(action)) {
      listenerApi.dispatch(baseApi.util.resetApiState());
    }
  },
});

// One store per request on the server, one per tab in the browser
export const makeStore = () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .prepend(authPersistence.middleware)
        .concat(baseApi.middleware),
  });
  setupListeners(store.dispatch);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
