import { baseApi, type ApiResponse } from '../../api/baseApi';

export interface LoginRequest {
  email: string;
  password: string;
}

// User document returned by the backend (password stripped)
export interface BackendUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  image?: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResult, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (res: ApiResponse<LoginResult>) => res.data,
      invalidatesTags: ['Auth'],
    }),
  }),
});

export const { useLoginMutation } = authApi;
