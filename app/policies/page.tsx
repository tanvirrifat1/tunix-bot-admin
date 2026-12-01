'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { formatBDDate } from '@/lib/time';
import { PolicyType } from '@/lib/types';
import {
  FileText,
  ShieldCheck,
  RotateCcw,
  ScrollText,
  Save,
  Eye,
  EyeOff,
  PencilLine,
  Undo2,
  ExternalLink,
  Clock,
} from 'lucide-react';

const POLICY_TABS: { id: PolicyType; label: string; icon: React.ElementType }[] = [
  { id: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
  { id: 'return', label: 'Return Policy', icon: RotateCcw },
  { id: 'terms', label: 'Terms & Conditions', icon: ScrollText },
];

interface Draft {
  title: string;
  summary: string;
  content: string;
}

// Renders the simple policy format: "## " = heading, "- " = bullet, blank line = paragraph break
function PolicyPreview({ content }: { content: string }) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = (key: string) => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={key} className="list-disc pl-5 space-y-1 text-slate-300">
        {bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  content.split('\n').forEach((raw, idx) => {
    const line = raw.trim();
    if (line.startsWith('- ')) {
      bullets.push(line.slice(2));
      return;
    }
    flushBullets(`ul-${idx}`);
    if (!line) return;
    if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={idx} className="text-sm font-bold text-cyan-300 pt-3">
          {line.slice(3)}
        </h3>
      );
    } else {
      blocks.push(
        <p key={idx} className="text-slate-300">
          {line}
        </p>
      );
    }
  });
  flushBullets('ul-end');

  return <div className="space-y-2.5 text-xs leading-relaxed">{blocks}</div>;
}

export default function PoliciesPage() {
  const { policies, updatePolicy, togglePolicyPublished, resetPolicy } = useAdmin();
  const [activeId, setActiveId] = useState<PolicyType>('privacy');
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  const policy = policies.find((p) => p.id === activeId) ?? policies[0];

  // Unsaved edits per policy; when there is no draft the editor shows the saved policy
  const [drafts, setDrafts] = useState<Partial<Record<PolicyType, Draft>>>({});
  const draft = drafts[activeId];
  const title = draft?.title ?? policy.title;
  const summary = draft?.summary ?? policy.summary;
  const content = draft?.content ?? policy.content;

  const editDraft = (field: keyof Draft, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeId]: { title, summary, content, ...prev[activeId], [field]: value },
    }));
  };

  const clearDraft = (id: PolicyType) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const isDirty =
    title !== policy.title || summary !== policy.summary || content !== policy.content;

  const switchTab = (id: PolicyType) => setActiveId(id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    updatePolicy(activeId, {
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
    });
    clearDraft(activeId);
  };

  const handleReset = () => {
    if (confirm(`Restore "${policy.title}" to the default template? Your edits will be lost.`)) {
      resetPolicy(activeId);
      clearDraft(activeId);
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <FileText className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Legal & Store Policies
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Policies</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the Privacy Policy, Return Policy and Terms & Conditions shown to customers
          </p>
        </div>
      </div>

      {/* Policy cards / tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {POLICY_TABS.map((tab) => {
          const p = policies.find((x) => x.id === tab.id);
          const Icon = tab.icon;
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`text-left glass-card rounded-2xl p-4 border transition-all cursor-pointer ${
                active
                  ? 'border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  <Icon className={`w-4 h-4 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {p?.title || tab.label}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${
                    p?.isPublished
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  {p?.isPublished ? 'Published' : 'Hidden'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Updated {p ? formatBDDate(p.lastUpdated) : '—'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Editor */}
      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800 self-start">
            {(['edit', 'preview'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                  mode === m
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m === 'edit' ? <PencilLine className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {m}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`http://localhost:3000/${policy.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" /> /{policy.slug}
            </a>
            <button
              type="button"
              onClick={() => togglePolicyPublished(activeId)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            >
              {policy.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {policy.isPublished ? 'Hide from store' : 'Publish'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-amber-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" /> Reset to default
            </button>
          </div>
        </div>

        {mode === 'edit' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Page Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => editDraft('title', e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Summary</label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => editDraft('summary', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">Policy Content *</label>
                <span className="text-[10px] text-slate-500 font-mono">{wordCount} words</span>
              </div>
              <textarea
                value={content}
                onChange={(e) => editDraft('content', e.target.value)}
                required
                rows={20}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-cyan-500 resize-y"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Tip: start a line with <code className="text-cyan-400">## </code> for a heading and{' '}
                <code className="text-cyan-400">- </code> for a bullet point. Leave a blank line between paragraphs.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-5">
            <h2 className="text-lg font-black text-white">{title || 'Untitled policy'}</h2>
            {summary && <p className="text-xs text-slate-400 mt-1">{summary}</p>}
            <div className="mt-4">
              <PolicyPreview content={content} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <span className={`text-[11px] ${isDirty ? 'text-amber-400' : 'text-slate-500'}`}>
            {isDirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <button
            type="submit"
            disabled={!isDirty}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            <span>Save Policy</span>
          </button>
        </div>
      </form>
    </div>
  );
}
