import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { Pagination } from '../product/productApi';
import type { Inquiry, InquiryStatus } from '@/lib/types';

/** "Get In Touch" message exactly as the backend sends it */
export interface ApiInquiry {
  _id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryListArgs {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: InquiryStatus;
}

export interface InquiryList {
  inquiries: Inquiry[];
  pagination: Pagination;
}

export function toInquiry(i: ApiInquiry): Inquiry {
  return {
    id: i._id,
    name: i.name,
    phone: i.phone,
    email: i.email ?? undefined,
    message: i.message,
    status: i.status,
    createdAt: i.createdAt,
  };
}

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllInquiries: builder.query<InquiryList, InquiryListArgs | void>({
      query: (args) => {
        const { page = 1, limit = 10, searchTerm, status } = args ?? {};
        return {
          url: '/contact-us/get-all',
          params: {
            page,
            limit,
            ...(searchTerm ? { searchTerm } : {}),
            ...(status ? { status } : {}),
          },
        };
      },
      transformResponse: (res: ApiResponse<ApiInquiry[]> & { pagination: Pagination }) => ({
        inquiries: res.data.map(toInquiry),
        pagination: res.pagination,
      }),
      providesTags: ['Inquiry'],
    }),
    getInquiryDetails: builder.query<Inquiry & { updatedAt: string }, string>({
      query: (id) => `/contact-us/get-details/${id}`,
      transformResponse: (res: ApiResponse<ApiInquiry>) => ({
        ...toInquiry(res.data),
        updatedAt: res.data.updatedAt,
      }),
      providesTags: (_res, _err, id) => [{ type: 'Inquiry', id }],
    }),
    /** PATCH /contact-us/update-status/:id */
    updateInquiryStatus: builder.mutation<void, { id: string; status: InquiryStatus }>({
      query: ({ id, status }) => ({
        url: `/contact-us/update-status/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      // Patch every cached list page and the details entry right away; roll back on error
      async onQueryStarted({ id, status }, { dispatch, getState, queryFulfilled }) {
        const patches = [
          dispatch(
            contactApi.util.updateQueryData('getInquiryDetails', id, (draft) => {
              draft.status = status;
            })
          ),
          ...contactApi.util
            .selectInvalidatedBy(getState(), ['Inquiry'])
            .filter((entry) => entry.endpointName === 'getAllInquiries')
            .map((entry) =>
              dispatch(
                contactApi.util.updateQueryData(
                  'getAllInquiries',
                  entry.originalArgs as InquiryListArgs | void,
                  (draft) => {
                    const inq = draft.inquiries.find((i) => i.id === id);
                    if (inq) inq.status = status;
                  }
                )
              )
            ),
        ];
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      // Refetch lists too: status filters and the sidebar "New" badge depend on it
      invalidatesTags: (_res, _err, { id }) => ['Inquiry', { type: 'Inquiry', id }],
    }),
    /** DELETE /contact-us/delete/:id */
    deleteInquiry: builder.mutation<void, string>({
      query: (id) => ({ url: `/contact-us/delete/${id}`, method: 'DELETE' }),
      // Lists + sidebar badge refetch; the message's notification may change too
      invalidatesTags: (_res, _err, id) => ['Inquiry', { type: 'Inquiry', id }, 'Notification'],
    }),
  }),
});

export const {
  useGetAllInquiriesQuery,
  useGetInquiryDetailsQuery,
  useUpdateInquiryStatusMutation,
  useDeleteInquiryMutation,
} = contactApi;
