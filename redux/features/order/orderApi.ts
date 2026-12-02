import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { Pagination } from '../product/productApi';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';

/** Product reference inside an order item; null when the product was deleted */
type ApiOrderProduct =
  | string
  | {
      _id: string;
      name?: string;
      slug?: string;
      image?: string[] | string;
    }
  | null;

export interface ApiOrder {
  _id: string;
  orderNumber: string;
  customer: {
    fullName: string;
    phone: string;
    deliveryAddress: string;
    email: string | null;
    orderNotes?: string | null;
  };
  items: {
    product: ApiOrderProduct;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  clientIp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListArgs {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: OrderStatus;
}

export interface OrderList {
  orders: Order[];
  pagination: Pagination;
}

function whatsappUrl(phone: string, fullName: string, orderNumber: string) {
  return `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
    fullName
  )}!%20Your%20order%20%23${orderNumber}%20is%20received.`;
}

/** Map the backend shape onto the app's Order type used by the table and details modal */
export function toOrder(o: ApiOrder): Order {
  return {
    id: o._id,
    orderNumber: o.orderNumber,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    status: o.status,
    paymentStatus: o.paymentStatus,
    customer: {
      fullName: o.customer.fullName,
      phone: o.customer.phone,
      deliveryAddress: o.customer.deliveryAddress ?? '',
      email: o.customer.email ?? undefined,
      orderNotes: o.customer.orderNotes ?? undefined,
    },
    items: o.items.map((item) => {
      const p = item.product;
      const product = p && typeof p === 'object' ? p : null;
      const image = Array.isArray(product?.image) ? product?.image[0] : product?.image;
      return {
        productId: product?._id ?? (typeof p === 'string' ? p : ''),
        productName: product?.name ?? 'Product no longer available',
        productImage: image ?? '',
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
      };
    }),
    subtotal: o.subtotal,
    shippingFee: o.shippingFee,
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod,
    clientIp: o.clientIp,
    whatsappQueryUrl: whatsappUrl(o.customer.phone, o.customer.fullName, o.orderNumber),
  };
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrders: builder.query<OrderList, OrderListArgs | void>({
      query: (args) => {
        const { page = 1, limit = 10, searchTerm, status } = args ?? {};
        return {
          url: '/order/get-all',
          params: {
            page,
            limit,
            ...(searchTerm ? { searchTerm } : {}),
            ...(status ? { status } : {}),
          },
        };
      },
      transformResponse: (res: ApiResponse<ApiOrder[]> & { pagination: Pagination }) => ({
        orders: res.data.map(toOrder),
        pagination: res.pagination,
      }),
      providesTags: ['Order'],
    }),
  }),
});

export const { useGetAllOrdersQuery } = orderApi;
