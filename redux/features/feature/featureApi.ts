import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { Pagination } from '../product/productApi';
import type { FeatureItem } from '@/lib/types';

/** Landing-page feature card as the backend stores it */
export interface ApiFeature {
  _id: string;
  /** Lucide icon name, e.g. "shield-check" */
  icon: string;
  title: string;
  /** Description */
  des: string;
  createdAt?: string;
  updatedAt?: string;
}

export type FeaturePayload = Pick<ApiFeature, 'icon' | 'title' | 'des'>;

export interface FeatureList {
  features: FeatureItem[];
  pagination: Pagination;
}

/** Map the backend shape onto the app's FeatureItem used by cards and the modal */
export function toFeatureItem(f: ApiFeature): FeatureItem {
  return {
    id: f._id,
    icon: f.icon,
    title: f.title,
    description: f.des ?? '',
    // The API has no visibility flag; every stored feature is live
    isActive: true,
    createdAt: f.createdAt,
  };
}

export const featureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllFeatures: builder.query<FeatureList, { page?: number; limit?: number } | void>({
      query: (args) => {
        const { page = 1, limit = 12 } = args ?? {};
        return { url: '/features/get-all', params: { page, limit } };
      },
      transformResponse: (res: ApiResponse<ApiFeature[]> & { pagination: Pagination }) => ({
        features: res.data.map(toFeatureItem),
        pagination: res.pagination,
      }),
      providesTags: ['Feature'],
    }),
    getFeatureDetails: builder.query<FeatureItem & { updatedAt?: string }, string>({
      query: (id) => `/features/get-details/${id}`,
      transformResponse: (res: ApiResponse<ApiFeature>) => ({
        ...toFeatureItem(res.data),
        updatedAt: res.data.updatedAt,
      }),
      providesTags: (_res, _err, id) => [{ type: 'Feature', id }],
    }),
    createFeature: builder.mutation<ApiFeature, FeaturePayload>({
      query: (body) => ({ url: '/features/create', method: 'POST', body }),
      transformResponse: (res: ApiResponse<ApiFeature>) => res.data,
      invalidatesTags: ['Feature'],
    }),
    updateFeature: builder.mutation<ApiFeature, { id: string; data: Partial<FeaturePayload> }>({
      query: ({ id, data }) => ({ url: `/features/update/${id}`, method: 'PATCH', body: data }),
      transformResponse: (res: ApiResponse<ApiFeature>) => res.data,
      invalidatesTags: (_res, _err, { id }) => ['Feature', { type: 'Feature', id }],
    }),
    deleteFeature: builder.mutation<void, string>({
      query: (id) => ({ url: `/features/delete/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Feature'],
    }),
  }),
});

export const {
  useGetAllFeaturesQuery,
  useGetFeatureDetailsQuery,
  useCreateFeatureMutation,
  useUpdateFeatureMutation,
  useDeleteFeatureMutation,
} = featureApi;
