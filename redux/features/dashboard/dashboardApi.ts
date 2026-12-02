import { baseApi, type ApiResponse } from '../../api/baseApi';

export interface DashboardOverview {
  totalRevenue: number;
  paidOrders: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  totalFeatures: number;
}

export type SalesPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface SalesChartPoint {
  key: string;
  label: string;
  /** Orders placed in this slot (all statuses) */
  orders: number;
  /** Total taka of orders placed in this slot */
  amount: number;
}

export interface SalesProgress {
  period: SalesPeriod;
  range: { from: string; to: string };
  summary: {
    /** Sum of Delivered orders */
    totalRevenue: number;
    /** Pending Confirmation orders */
    ordersCount: number;
    deliveredOrders: number;
    totalOrders: number;
    totalOrderAmount: number;
    avgOrderValue: number;
  };
  chart: SalesChartPoint[];
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<DashboardOverview, void>({
      query: () => '/dashboard/overview',
      transformResponse: (res: ApiResponse<DashboardOverview>) => res.data,
      providesTags: ['Order', 'Product', 'Feature'],
    }),
    getSalesProgress: builder.query<SalesProgress, SalesPeriod>({
      query: (period) => ({ url: '/dashboard/sales', params: { period } }),
      transformResponse: (res: ApiResponse<SalesProgress>) => res.data,
      providesTags: ['Order'],
    }),
  }),
});

export const { useGetDashboardOverviewQuery, useGetSalesProgressQuery } = dashboardApi;
