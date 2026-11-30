'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin, AdminNotification } from '@/context/AdminContext';
import { Bell, ShoppingBag, Mail, CheckCheck, Clock, Inbox, ChevronRight } from 'lucide-react';

import { timeAgo } from '@/lib/timeAgo';

type Filter = 'All' | 'Unread' | 'Orders' | 'Messages';

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } =
    useAdmin();
  const [filter, setFilter] = useState<Filter>('All');

  const counts: Record<Filter, number> = {
    All: notifications.length,
    Unread: unreadNotificationCount,
    Orders: notifications.filter((n) => n.type === 'order').length,
    Messages: notifications.filter((n) => n.type === 'message').length,
  };

  const visible = notifications.filter((n) => {
    if (filter === 'Unread') return !n.isRead;
    if (filter === 'Orders') return n.type === 'order';
    if (filter === 'Messages') return n.type === 'message';
    return true;
  });

  const openNotification = (n: AdminNotification) => {
    markNotificationRead(n.id);
    router.push(n.href);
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
          onClick={markAllNotificationsRead}
          disabled={unreadNotificationCount === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <CheckCheck className="w-4 h-4" />
          Mark all as read
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(Object.keys(counts) as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filter === f
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {f}
            <span
              className={`text-[10px] px-1.5 rounded-full font-mono ${
                filter === f ? 'bg-slate-950/20' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      {/* Feed */}
      {visible.length === 0 ? (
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
        <div className="space-y-2.5">
          {visible.map((n) => {
            const isOrder = n.type === 'order';
            const Icon = isOrder ? ShoppingBag : Mail;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => openNotification(n)}
                className={`w-full text-left glass-card rounded-2xl border p-4 flex items-start gap-3.5 transition-all cursor-pointer group ${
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
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {!n.isRead && <span className="w-2 h-2 shrink-0 rounded-full bg-cyan-400" />}
                      <h3 className="text-sm font-bold text-white truncate">{n.title}</h3>
                    </div>
                    {n.amount !== undefined && (
                      <span className="text-sm font-bold text-emerald-400 font-mono shrink-0">
                        ৳{n.amount.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">{n.description}</p>
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{n.detail}</p>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {timeAgo(n.createdAt)}
                    </span>
                    <span className="flex items-center gap-0.5 group-hover:text-cyan-400 transition-colors">
                      {isOrder ? 'View orders' : 'View messages'} <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
