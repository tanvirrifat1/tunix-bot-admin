'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { formatBDDateTime } from '@/lib/time';
import { InquiryStatus } from '@/lib/types';
import {
  useGetInquiryDetailsQuery,
  useUpdateInquiryStatusMutation,
  useDeleteInquiryMutation,
} from '@/redux/features/contact/contactApi';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import {
  ArrowLeft,
  Mail,
  Phone,
  MessageCircle,
  Clock,
  User,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';

const STATUSES: InquiryStatus[] = ['New', 'Contacted', 'Resolved'];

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

export default function MessageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useAdmin();
  const { data: inquiry, isLoading, isFetching, isError, refetch } = useGetInquiryDetailsQuery(id);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateInquiryStatusMutation();
  const [deleteInquiry, { isSuccess: isDeleted }] = useDeleteInquiryMutation();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const router = useRouter();

  const backLink = (
    <Link
      href="/messages"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" /> Back to Messages
    </Link>
  );

  // After a delete, show the spinner (not an error) while navigating back to the list
  if (isLoading || isDeleted) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="glass-card rounded-2xl p-16 flex items-center justify-center border border-slate-800">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      </div>
    );
  }

  if (isError || !inquiry) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load this message</h3>
          <p className="text-xs text-slate-500 mt-1">
            It may have been deleted, or the API server is unreachable.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const changeStatus = async (status: InquiryStatus) => {
    try {
      await updateStatus({ id: inquiry.id, status }).unwrap();
      showToast(`Marked as ${status}`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update message status.'), 'error');
    }
  };

  const copyContact = () => {
    navigator.clipboard.writeText(
      [inquiry.name, `Phone: ${inquiry.phone}`, inquiry.email && `Email: ${inquiry.email}`]
        .filter(Boolean)
        .join('\n')
    );
    showToast('Contact details copied to clipboard!', 'info');
  };

  return (
    <div
      className={`space-y-6 max-w-3xl animate-in fade-in duration-300 transition-opacity ${
        isFetching ? 'opacity-70' : ''
      }`}
    >
      {backLink}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-12 h-12 shrink-0 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
            <User className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-white break-words">{inquiry.name}</h1>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${STATUS_STYLES[inquiry.status]}`}
              >
                {inquiry.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {formatBDDateTime(inquiry.createdAt)}{' '}
              <span className="text-slate-500">(GMT+6)</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={inquiry.status}
            onChange={(e) => changeStatus(e.target.value as InquiryStatus)}
            disabled={isUpdating}
            aria-label="Message status"
            className="text-xs font-bold px-2.5 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer disabled:opacity-60"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <a
            href={`https://wa.me/${toWhatsAppNumber(inquiry.phone)}?text=${encodeURIComponent(
              `Hello ${inquiry.name}! This is Zovion Tech support replying to your message.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Reply on WhatsApp
          </a>
          <button
            type="button"
            onClick={copyContact}
            className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
            title="Copy contact details"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
            title="Delete message"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contact info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={`tel:${inquiry.phone}`}
          className="glass-card rounded-2xl border border-slate-800 hover:border-cyan-500/40 p-4 flex items-center gap-3 transition-colors"
        >
          <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Phone</p>
            <p className="text-sm text-white font-mono truncate">{inquiry.phone}</p>
          </div>
        </a>
        {inquiry.email ? (
          <a
            href={`mailto:${inquiry.email}`}
            className="glass-card rounded-2xl border border-slate-800 hover:border-cyan-500/40 p-4 flex items-center gap-3 transition-colors"
          >
            <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Email</p>
              <p className="text-sm text-white truncate">{inquiry.email}</p>
            </div>
          </a>
        ) : (
          <div className="glass-card rounded-2xl border border-slate-800 p-4 flex items-center gap-3 opacity-60">
            <Mail className="w-4 h-4 text-slate-500 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Email</p>
              <p className="text-sm text-slate-500">Not provided</p>
            </div>
          </div>
        )}
      </div>

      {/* Message */}
      <div className="glass-card rounded-2xl border border-slate-800 p-5">
        <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3">Message</h2>
        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line break-words">
          {inquiry.message}
        </p>
      </div>

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await deleteInquiry(inquiry.id).unwrap();
            showToast(`Message from ${inquiry.name} deleted.`, 'success');
            router.replace('/messages');
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete message.'), 'error');
            throw err;
          }
        }}
        title="Delete Message"
        message="Are you sure you want to delete this customer message?"
        itemName={inquiry.name}
        itemCategory={inquiry.phone}
        confirmText="Yes, Delete Message"
      />
    </div>
  );
}
