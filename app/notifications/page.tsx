'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ShoppingBag,
  Mail,
  Clock,
  Inbox,
  ChevronRight,
  ChevronLeft,
  Loader2,
  AlertTriangle,
  RefreshCw,
  CheckCheck,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import {
  useGetAllNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useDeleteNotificationMutation,
  type AppNotification,
  type NotificationListArgs,
} from '@/redux/features/notification/notificationApi';
import { timeAgo } from '@/lib/timeAgo';

type Filter = 'All' | 'Unread' | 'Orders' | 'Messages';

const PAGE_SIZE = 10;

const FILTER_ARGS: Record<Filter, Pick<NotificationListArgs, 'type' | 'isRead'>> = {
  All: {},
  Unread: { isRead: false },
  Orders: { type: 'ORDER' },
  Messages: { type: 'CONTACT_US' },
};

export default function NotificationsPage() {
  const router = useRouter();
  const { showToast } = useAdmin();
  const [markAllNotificationsRead, { isLoading: isMarkingAll }] =
    useMarkAllNotificationsReadMutation();
  const [markNotificationRead] = useMarkNotificationReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('All');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } = useGetAllNotificationsQuery({
    page,
    limit: PAGE_SIZE,
    ...FILTER_ARGS[filter],
  });
  const notifications = data?.notifications ?? [];
  const pagination = data?.pagination;
  const unreadCount = data?.unreadCount ?? 0;

  // Filters run on the server; this local match also covers backends that ignore them
  const visible = notifications.filter((n) => {
    if (filter === 'Unread') return !n.isRead;
    if (filter === 'Orders') return n.kind === 'order';
    if (filter === 'Messages') return n.kind === 'message';
    return true;
  });

  const openNotification = (n: AppNotification) => {
    // Fire-and-forget: navigation shouldn't wait on the read receipt
    if (!n.isRead) markNotificationRead(n.id);
    router.push(n.href);
  };

  const removeNotification = async (n: AppNotification) => {
    setDeletingId(n.id);
    try {
      await deleteNotification(n.id).unwrap();
      showToast('Notification deleted.', 'success');
      // Step back if that was the only notification on the last page
      if (notifications.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete notification.'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsRead().unwrap();
      showToast('All notifications marked as read.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not mark notifications as read.'), 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Bell className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Activity Feed
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Notifications</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            New orders and &quot;Get In Touch&quot; messages from customers
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0 || isMarkingAll}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isMarkingAll ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCheck className="w-4 h-4" />
          )}
          Mark all as read
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(Object.keys(FILTER_ARGS) as Filter[]).map((f) => {
          // The API returns one total per query, so only the active tab has a count (plus unread)
          const count =
            f === 'Unread' ? unreadCount : filter === f && pagination ? pagination.total : null;
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filter === f
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {f}
              {count !== null && (
                <span
                  className={`text-[10px] px-1.5 rounded-full font-mono ${
                    filter === f ? 'bg-slate-950/20' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feed */}
      {isError && !data ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load notifications</h3>
          <p className="text-xs text-slate-500 mt-1">
            Check that the API server is running and reachable.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center border border-slate-800">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="glass-card rounded-2xl border border-slate-800 p-12 text-center">
          <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300 mt-3">
            {filter === 'Unread' ? "You're all caught up!" : 'No notifications yet'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            New orders and customer messages will appear here.
          </p>
        </div>
      ) : (
        <div className={`space-y-2.5 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          {visible.map((n) => {
            const isOrder = n.kind === 'order';
            const Icon = isOrder ? ShoppingBag : n.kind === 'message' ? Mail : Bell;
            const isDeleting = deletingId === n.id;
            return (
              <div
                key={n.id}
                className={`relative ${isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => openNotification(n)}
                  className={`w-full text-left glass-card rounded-2xl border p-4 pr-12 flex items-start gap-3.5 transition-all cursor-pointer group ${
                    n.isRead
                      ? 'border-slate-800 opacity-70 hover:opacity-100'
                      : 'border-cyan-500/30 hover:border-cyan-500/60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center ${
                      isOrder
                        ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      {!n.isRead && <span className="w-2 h-2 shrink-0 rounded-full bg-cyan-400" />}
                      <h3 className="text-sm font-bold text-white truncate">{n.title}</h3>
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{n.message}</p>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {timeAgo(n.createdAt)}
                      </span>
                      <span className="flex items-center gap-0.5 group-hover:text-cyan-400 transition-colors">
                        {isOrder ? 'View orders' : n.kind === 'message' ? 'View messages' : 'Open'}{' '}
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* Sibling of the card button (buttons can't nest) */}
                <button
                  type="button"
                  onClick={() => removeNotification(n)}
                  disabled={isDeleting}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Delete notification"
                  aria-label="Delete notification"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPage > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-400">
          <span>
            Page <span className="font-mono text-slate-200">{pagination.page}</span> of{' '}
            <span className="font-mono text-slate-200">{pagination.totalPage}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page <= 1 || isFetching}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPage, p + 1))}
              disabled={pagination.page >= pagination.totalPage || isFetching}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
