'use client';

import React, { useMemo, useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { formatBDDateTime } from '@/lib/time';
import { Inquiry, InquiryStatus } from '@/lib/types';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import {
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
  const { inquiries, updateInquiryStatus, deleteInquiry } = useAdmin();
  const [filter, setFilter] = useState<'All' | InquiryStatus>('All');
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: inquiries.length };
    STATUSES.forEach((s) => (c[s] = inquiries.filter((i) => i.status === s).length));
    return c;
  }, [inquiries]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...inquiries]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((i) => filter === 'All' || i.status === filter)
      .filter(
        (i) =>
          !q ||
          i.name.toLowerCase().includes(q) ||
          i.phone.includes(q) ||
          (i.email || '').toLowerCase().includes(q) ||
          i.message.toLowerCase().includes(q)
      );
  }, [inquiries, filter, search]);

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
            onClick={() => setFilter(s)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filter === s
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {s}
            <span
              className={`text-[10px] px-1.5 rounded-full font-mono ${
                filter === s ? 'bg-slate-950/20' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      {/* Messages list */}
      {visible.length === 0 ? (
        <div className="glass-card rounded-2xl border border-slate-800 p-12 text-center">
          <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300 mt-3">No messages found</p>
          <p className="text-xs text-slate-500 mt-1">
            {inquiries.length === 0
              ? 'Messages from the Get In Touch form will appear here.'
              : 'Try a different filter or search.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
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
                      <h3 className="text-sm font-bold text-white">{inq.name}</h3>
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
                    onChange={(e) => updateInquiryStatus(inq.id, e.target.value as InquiryStatus)}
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
      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteInquiry(toDelete.id);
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
