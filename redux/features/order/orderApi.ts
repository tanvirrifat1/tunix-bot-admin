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

/** Body for POST /order/create — prices and totals are calculated by the server */
export interface CreateOrderPayload {
  customer: {
    fullName: string;
    phone: string;
    deliveryAddress: string;
    email?: string;
    orderNotes?: string;
  };
  items: { product: string; quantity: number }[];
  paymentMethod: string;
  shippingFee: number;
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrderDetails: builder.query<Order, string>({
      query: (id) => `/order/get-details/${id}`,
      transformResponse: (res: ApiResponse<ApiOrder>) => toOrder(res.data),
      providesTags: (_res, _err, id) => [{ type: 'Order', id }],
    }),
    /** PATCH /order/update-status/:id — send either or both fields */
    updateOrderStatus: builder.mutation<
      Order,
      { id: string; status?: OrderStatus; paymentStatus?: PaymentStatus }
    >({
      query: ({ id, ...body }) => ({
        url: `/order/update-status/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiResponse<ApiOrder>) => toOrder(res.data),
      // Optimistically patch every cached list page and the details entry; roll back on error
      async onQueryStarted({ id, ...changes }, { dispatch, getState, queryFulfilled }) {
        const patches = [
          dispatch(
            orderApi.util.updateQueryData('getOrderDetails', id, (draft) => {
              Object.assign(draft, changes);
            })
          ),
          ...orderApi.util
            .selectInvalidatedBy(getState(), ['Order'])
            .filter((entry) => entry.endpointName === 'getAllOrders')
            .map((entry) =>
              dispatch(
                orderApi.util.updateQueryData(
                  'getAllOrders',
                  entry.originalArgs as OrderListArgs | void,
                  (draft) => {
                    const order = draft.orders.find((o) => o.id === id);
                    if (order) Object.assign(order, changes);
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
      invalidatesTags: (_res, _err, { id }) => ['Order', { type: 'Order', id }],
    }),
    deleteOrder: builder.mutation<void, string>({
      query: (id) => ({ url: `/order/delete/${id}`, method: 'DELETE' }),
      invalidatesTags: (_res, _err, id) => ['Order', { type: 'Order', id }],
    }),
    createOrder: builder.mutation<Order, CreateOrderPayload>({
      query: (body) => ({ url: '/order/create', method: 'POST', body }),
      transformResponse: (res: ApiResponse<ApiOrder>) => toOrder(res.data),
      // A new order also creates a notification
      invalidatesTags: ['Order', 'Notification'],
    }),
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

export const {
  useGetAllOrdersQuery,
  useGetOrderDetailsQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
} = orderApi;
