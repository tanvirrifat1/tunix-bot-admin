'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Bell,
  Search,
  Plus,
  ShoppingBag,
  Mail,
  PackagePlus,
  ShieldCheck,
  CheckCircle,
  LogOut,
  Loader2,
  CheckCheck,
} from 'lucide-react';
import {
  LATEST_NOTIFICATIONS_ARGS,
  NOTIFICATION_POLL_MS,
  useGetAllNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '@/redux/features/notification/notificationApi';
import { useAuth } from '@/context/AuthContext';
import { timeAgo } from '@/lib/timeAgo';
import ThemeToggle from '@/components/ThemeToggle';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenNewOrder: () => void;
  onOpenNewProduct: () => void;
}

export default function Header({
  onToggleSidebar,
  onOpenNewOrder,
  onOpenNewProduct,
}: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);

  // Badge polls the cheap count endpoint; the list is fetched only while the dropdown is open
  const { data: unreadNotificationCount = 0 } = useGetUnreadNotificationCountQuery(undefined, {
    pollingInterval: NOTIFICATION_POLL_MS,
  });
  const [markAllNotificationsRead, { isLoading: isMarkingAll }] =
    useMarkAllNotificationsReadMutation();
  const [markNotificationRead] = useMarkNotificationReadMutation();
  const { data: notificationData, isFetching: isFetchingNotifications } =
    useGetAllNotificationsQuery(LATEST_NOTIFICATIONS_ARGS, {
      skip: !showNotifications,
      refetchOnMountOrArgChange: true,
    });

  const latestNotifications = notificationData?.notifications ?? [];

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & Global quick search */}
      <div className="flex items-center gap-3 flex-1 max-w-lg">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full hidden sm:block">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search products, orders, customers..."
            className="w-full bg-slate-900/90 border border-slate-800 text-sm rounded-xl pl-9 pr-4 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
          />
        </div>
      </div>

      {/* Right: Quick Actions & Admin Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Fast Action: New Order (POS) */}
        <button
          onClick={onOpenNewOrder}
          className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="hidden sm:inline">New Order (POS)</span>
          <span className="sm:hidden">Order</span>
        </button>

        {/* Fast Action: Add Product */}
        <button
          onClick={onOpenNewProduct}
          className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold border border-slate-700/80 hover:border-slate-600 transition-all cursor-pointer"
        >
          <PackagePlus className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Add Product</span>
          <span className="sm:hidden">+ Product</span>
        </button>

        {/* Dark / Light mode */}
        <ThemeToggle />

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 relative transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-cyan-500 text-slate-950 font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse">
                {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-2 w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">Notifications</span>
                    <span className="text-[11px] text-cyan-400 font-semibold bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded-full">
                      {unreadNotificationCount} Unread
                    </span>
                  </div>
                  {unreadNotificationCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      disabled={isMarkingAll}
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer disabled:opacity-50"
                      title="Mark all as read"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Read all
                    </button>
                  )}
                </div>

                {!notificationData && isFetchingNotifications ? (
                  <div className="py-6 flex justify-center">
                    <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                  </div>
                ) : latestNotifications.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">
                    <CheckCircle className="w-6 h-6 mx-auto mb-2 text-emerald-400/60" />
                    No notifications yet
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {latestNotifications.map((n) => {
                      const Icon = n.kind === 'order' ? ShoppingBag : n.kind === 'message' ? Mail : Bell;
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.isRead) markNotificationRead(n.id);
                            setShowNotifications(false);
                            router.push(n.href);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-start gap-2.5 cursor-pointer ${
                            n.isRead
                              ? 'bg-slate-900/40 border-slate-800/50 opacity-70 hover:opacity-100'
                              : 'bg-slate-900/80 border-slate-800/70 hover:border-cyan-500/30'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              n.kind === 'order' ? 'text-cyan-400' : 'text-amber-400'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-200 truncate">{n.title}</div>
                            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">{timeAgo(n.createdAt)}</p>
                          </div>
                          {!n.isRead && <span className="w-2 h-2 mt-1 shrink-0 rounded-full bg-cyan-400" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <Link
                  href="/notifications"
                  onClick={() => setShowNotifications(false)}
                  className="mt-3 block text-center text-xs font-semibold text-cyan-400 hover:text-cyan-300 pt-3 border-t border-slate-800/80"
                >
                  View all notifications
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Admin Profile Chip & Sign Out */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 border-l border-slate-800/80">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-md uppercase">
              {user?.avatarLetter || 'RK'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
              {user?.name || 'Rifat Khan'}
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 inline" />
            </div>
            <p className="text-[10px] text-slate-400">{user?.role || 'Super Admin'}</p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-all cursor-pointer ml-1"
            title="Sign Out of Mission Control"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

