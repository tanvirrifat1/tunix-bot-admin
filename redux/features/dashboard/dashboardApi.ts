import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { OrderStatus, PaymentStatus } from '@/lib/types';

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

export interface RecentOrder {
  _id: string;
  orderNumber: string;
  customer: { fullName: string; phone: string };
  /** Comma-joined product names */
  robots: string;
  items: { productId: string; name: string; quantity: number }[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface LedgerProductSale {
  productId?: string;
  name: string;
  units?: number;
  quantity?: number;
}

export interface LedgerRow {
  key: number | string;
  label: string;
  /** Human-readable span covered by this row, e.g. "12:00 AM - 3:59 AM" */
  range: string;
  productsSold: LedgerProductSale[];
  grossRevenue: number;
  customerOrders: number;
  unitsDispatched: number;
  avgBasketSize: number;
  /** This row's share of the period's gross revenue */
  sharePercent: number;
  /** Change vs the same slot in the previous period */
  changePercent: number;
}

export interface PerformanceLedger {
  period: SalesPeriod;
  timezone: string;
  range: { from: string; to: string };
  summary: {
    grossRevenue: number;
    customerOrders: number;
    unitsDispatched: number;
    avgBasketSize: number;
    changePercent: number;
  };
  rows: LedgerRow[];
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
    getRecentOrders: builder.query<RecentOrder[], void>({
      query: () => '/dashboard/recent-orders',
      transformResponse: (res: ApiResponse<RecentOrder[]>) => res.data,
      providesTags: ['Order'],
    }),
    getPerformanceLedger: builder.query<PerformanceLedger, SalesPeriod>({
      query: (period) => ({ url: '/dashboard/ledger', params: { period } }),
      transformResponse: (res: ApiResponse<PerformanceLedger>) => res.data,
      providesTags: ['Order'],
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetSalesProgressQuery,
  useGetRecentOrdersQuery,
  useGetPerformanceLedgerQuery,
} = dashboardApi;
