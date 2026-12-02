'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatBDDateTime } from '@/lib/time';
import { Inquiry, InquiryStatus } from '@/lib/types';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { useAdmin } from '@/context/AdminContext';
import {
  useGetAllInquiriesQuery,
  useUpdateInquiryStatusMutation,
  useDeleteInquiryMutation,
} from '@/redux/features/contact/contactApi';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import {
  Loader2,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MessageCircle,
  Search,
  Trash2,
  Clock,
  Inbox,
  User,
} from 'lucide-react';

const STATUSES: InquiryStatus[] = ['New', 'Contacted', 'Resolved'];

const PAGE_SIZE = 10;

const STATUS_STYLES: Record<InquiryStatus, string> = {
  New: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Contacted: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

// Turns a local BD number (01XXXXXXXXX) into WhatsApp format (8801XXXXXXXXX)
function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.startsWith('0') ? `88${digits}` : digits;
}

export default function MessagesPage() {
  const { showToast } = useAdmin();
  const [updateStatus] = useUpdateInquiryStatusMutation();
  const [deleteInquiry] = useDeleteInquiryMutation();
  const [filter, setFilter] = useState<'All' | InquiryStatus>('All');

  const changeStatus = async (inq: Inquiry, status: InquiryStatus) => {
    try {
      await updateStatus({ id: inq.id, status }).unwrap();
      showToast(`Message from ${inq.name} marked as ${status}`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update message status.'), 'error');
    }
  };
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);

  // Wait for the user to stop typing before hitting the API; new search starts at page 1
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isFetching, isError, refetch } = useGetAllInquiriesQuery({
    page,
    limit: PAGE_SIZE,
    searchTerm: debouncedSearch || undefined,
    status: filter === 'All' ? undefined : filter,
  });
  const inquiries = data?.inquiries ?? [];
  const pagination = data?.pagination;

  // Search and status run on the server; this local match also covers backends that ignore them
  const q = debouncedSearch.toLowerCase();
  const visible = inquiries
    .filter((i) => filter === 'All' || i.status === filter)
    .filter(
      (i) =>
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.phone.includes(q) ||
        (i.email || '').toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );

  const handleDelete = (id: string) => {
    setToDelete(inquiries.find((i) => i.id === id) || null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Mail className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Get In Touch Inbox
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Customer Messages</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Messages sent by customers from the &quot;Get In Touch&quot; form on the website
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, message..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Status filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', ...STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setFilter(s);
              setPage(1);
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filter === s
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {s}
            {/* The API returns one total per query, so only the active tab has a count */}
            {filter === s && pagination && (
              <span className="text-[10px] px-1.5 rounded-full font-mono bg-slate-950/20">
                {pagination.total}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Messages list */}
      {isError && !data ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load messages</h3>
          <p className="text-xs text-slate-500 mt-1">Check that the API server is running and reachable.</p>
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
          <p className="text-sm font-semibold text-slate-300 mt-3">No messages found</p>
          <p className="text-xs text-slate-500 mt-1">
            {filter === 'All' && !debouncedSearch
              ? 'Messages from the Get In Touch form will appear here.'
              : 'Try a different filter or search.'}
          </p>
        </div>
      ) : (
        <div className={`space-y-3 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          {visible.map((inq) => (
            <div
              key={inq.id}
              className={`glass-card rounded-2xl border p-5 transition-all ${
                inq.status === 'New' ? 'border-amber-500/30' : 'border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/messages/${inq.id}`}
                        className="text-sm font-bold text-white hover:text-cyan-300 hover:underline"
                      >
                        {inq.name}
                      </Link>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${STATUS_STYLES[inq.status]}`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-x-4 gap-y-1 flex-wrap mt-1 text-[11px] text-slate-400">
                      <a href={`tel:${inq.phone}`} className="flex items-center gap-1 hover:text-cyan-300 font-mono">
                        <Phone className="w-3 h-3" /> {inq.phone}
                      </a>
                      {inq.email && (
                        <a href={`mailto:${inq.email}`} className="flex items-center gap-1 hover:text-cyan-300">
                          <Mail className="w-3 h-3" /> {inq.email}
                        </a>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatBDDateTime(inq.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) => changeStatus(inq, e.target.value as InquiryStatus)}
                    className="text-[11px] font-bold px-2 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none cursor-pointer"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <a
                    href={`https://wa.me/${toWhatsAppNumber(inq.phone)}?text=${encodeURIComponent(
                      `Hello ${inq.name}! This is Zovion Tech support replying to your message.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Reply on WhatsApp"
                    className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(inq.id)}
                    title="Delete message"
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-slate-950/50 border border-slate-800/80 rounded-xl p-3.5">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPage > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-400">
          <span>
            Showing{' '}
            <span className="font-mono text-slate-200">
              {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{' '}
            of <span className="font-mono text-slate-200">{pagination.total}</span> messages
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
            <span className="font-mono text-slate-300">
              {pagination.page} / {pagination.totalPage}
            </span>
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

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deleteInquiry(toDelete.id).unwrap();
            showToast(`Message from ${toDelete.name} deleted.`, 'success');
            // Step back if that was the only message on the last page
            if (inquiries.length === 1 && page > 1) setPage(page - 1);
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete message.'), 'error');
            throw err;
          }
        }}
        title="Delete Message"
        message="Are you sure you want to delete this customer message?"
        itemName={toDelete?.name}
        itemCategory={toDelete?.phone}
        confirmText="Yes, Delete Message"
      />
    </div>
  );
}
