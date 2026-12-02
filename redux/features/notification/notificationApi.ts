import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { Pagination } from '../product/productApi';

export type ApiNotificationType = 'ORDER' | 'CONTACT_US';

/** Notification exactly as the backend sends it */
export interface ApiNotification {
  _id: string;
  type: ApiNotificationType | string;
  title: string;
  message: string;
  /** Id of the order / contact message this notification is about */
  referenceId: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NotificationKind = 'order' | 'message' | 'other';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  referenceId: string;
  isRead: boolean;
  createdAt: string;
  /** Admin page that handles this notification */
  href: string;
}

export interface NotificationListArgs {
  page?: number;
  limit?: number;
  type?: ApiNotificationType;
  isRead?: boolean;
}

export interface NotificationList {
  notifications: AppNotification[];
  unreadCount: number;
  pagination: Pagination;
}

export function toNotification(n: ApiNotification): AppNotification {
  const kind: NotificationKind =
    n.type === 'ORDER' ? 'order' : n.type === 'CONTACT_US' ? 'message' : 'other';
  return {
    id: n._id,
    kind,
    title: n.title,
    message: n.message,
    referenceId: n.referenceId,
    isRead: n.isRead,
    createdAt: n.createdAt,
    // Contact notifications open the exact message; orders go to the list
    href:
      kind === 'order'
        ? '/orders'
        : kind === 'message'
          ? n.referenceId
            ? `/messages/${n.referenceId}`
            : '/messages'
          : '/notifications',
  };
}

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllNotifications: builder.query<NotificationList, NotificationListArgs | void>({
      query: (args) => {
        const { page = 1, limit = 10, type, isRead } = args ?? {};
        return {
          url: '/notification/get-all',
          params: {
            page,
            limit,
            ...(type ? { type } : {}),
            ...(isRead !== undefined ? { isRead } : {}),
          },
        };
      },
      transformResponse: (
        res: ApiResponse<{ unreadCount: number; notifications: ApiNotification[] }> & {
          pagination: Pagination;
        }
      ) => ({
        notifications: res.data.notifications.map(toNotification),
        unreadCount: res.data.unreadCount,
        pagination: res.pagination,
      }),
      providesTags: ['Notification'],
    }),
    /** Lightweight count for the bell / sidebar badges */
    getUnreadNotificationCount: builder.query<number, void>({
      query: () => '/notification/unread-count',
      transformResponse: (res: ApiResponse<{ unreadCount: number }>) => res.data.unreadCount,
      providesTags: ['Notification'],
    }),
    /** PATCH /notification/read/:id — marks one notification as read */
    markNotificationRead: builder.mutation<void, string>({
      query: (id) => ({ url: `/notification/read/${id}`, method: 'PATCH' }),
      // Update badges and dots immediately; roll back if the request fails
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const listEntries = notificationApi.util
          .selectInvalidatedBy(getState(), ['Notification'])
          .filter((entry) => entry.endpointName === 'getAllNotifications');

        // Only lower the count if a cached copy shows it was actually unread
        const wasUnread = listEntries.some((entry) => {
          const cached = notificationApi.endpoints.getAllNotifications.select(
            entry.originalArgs as NotificationListArgs | void
          )(getState()).data;
          return cached?.notifications.some((n) => n.id === id && !n.isRead);
        });

        const patches = [
          ...(wasUnread
            ? [
                dispatch(
                  notificationApi.util.updateQueryData(
                    'getUnreadNotificationCount',
                    undefined,
                    (count) => Math.max(0, count - 1)
                  )
                ),
              ]
            : []),
          ...listEntries.map((entry) =>
            dispatch(
              notificationApi.util.updateQueryData(
                'getAllNotifications',
                entry.originalArgs as NotificationListArgs | void,
                (draft) => {
                  const n = draft.notifications.find((x) => x.id === id);
                  if (n && !n.isRead) {
                    n.isRead = true;
                    draft.unreadCount = Math.max(0, draft.unreadCount - 1);
                  }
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
      invalidatesTags: ['Notification'],
    }),
    /** DELETE /notification/delete/:id */
    deleteNotification: builder.mutation<void, string>({
      query: (id) => ({ url: `/notification/delete/${id}`, method: 'DELETE' }),
      // Refetches lists and the unread count (deleting an unread one lowers it)
      invalidatesTags: ['Notification'],
    }),
    /** PATCH /notification/read-all — marks every notification as read */
    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({ url: '/notification/read-all', method: 'PATCH' }),
      // Clear badges and unread dots immediately; roll back if the request fails
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        const patches = [
          dispatch(
            notificationApi.util.updateQueryData('getUnreadNotificationCount', undefined, () => 0)
          ),
          ...notificationApi.util
            .selectInvalidatedBy(getState(), ['Notification'])
            .filter((entry) => entry.endpointName === 'getAllNotifications')
            .map((entry) =>
              dispatch(
                notificationApi.util.updateQueryData(
                  'getAllNotifications',
                  entry.originalArgs as NotificationListArgs | void,
                  (draft) => {
                    draft.unreadCount = 0;
                    draft.notifications.forEach((n) => {
                      n.isRead = true;
                    });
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
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetAllNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;

/** Args for the header dropdown's latest-notifications list */
export const LATEST_NOTIFICATIONS_ARGS: NotificationListArgs = { page: 1, limit: 5 };
/** New orders / messages should show up without a page reload */
export const NOTIFICATION_POLL_MS = 30_000;
