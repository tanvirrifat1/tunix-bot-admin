'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { formatBDDateTime } from '@/lib/time';
import { useGetFeatureDetailsQuery, useDeleteFeatureMutation } from '@/redux/features/feature/featureApi';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import FeatureModal from '@/components/FeatureModal';
import FeatureIcon, { isUnknownIconName } from '@/components/FeatureIcon';
import {
  ArrowLeft,
  Edit,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Clock,
  FileText,
  Eye,
  Trash2,
} from 'lucide-react';

export default function FeatureDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: feature, isLoading, isFetching, isError, refetch } = useGetFeatureDetailsQuery(id);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const router = useRouter();
  const { showToast } = useAdmin();
  const [deleteFeature, { isSuccess: isDeleted }] = useDeleteFeatureMutation();

  const backLink = (
    <Link
      href="/features"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" /> Back to Features
    </Link>
  );

  // After a delete, show the spinner (not a 404) while navigating back to the list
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

  if (isError || !feature) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load this feature</h3>
          <p className="text-xs text-slate-500 mt-1">It may have been deleted, or the API is unreachable.</p>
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

  const badIcon = isUnknownIconName(feature.icon);

  return (
    <div className={`space-y-6 animate-in fade-in duration-300 ${isFetching ? 'opacity-80' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-2 min-w-0">
          {backLink}
          <h1 className="text-2xl font-black text-white truncate">{feature.title}</h1>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-colors cursor-pointer"
            title="Delete feature"
            aria-label="Delete feature"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsEditOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" /> Edit Feature
          </button>
        </div>
      </div>

      {badIcon && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            The stored icon <code className="font-mono text-amber-100">&quot;{feature.icon}&quot;</code> is
            not a valid Lucide icon name, so the homepage can&apos;t draw it. Edit this feature and pick a
            valid icon.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Homepage card preview */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 mb-4 border-b border-slate-800/60">
            <Eye className="w-4 h-4 text-cyan-400" /> Card Preview
          </h3>
          <div className="max-w-xs rounded-2xl p-5 border border-slate-800/80 bg-slate-900/40 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center text-2xl text-cyan-400 mb-4">
              <FeatureIcon name={feature.icon} className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">{feature.title}</h4>
            <p className="text-xs text-slate-400 mt-2">{feature.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Fields */}
          <div className="glass-card rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 mb-3 border-b border-slate-800/60">
              <FileText className="w-4 h-4 text-cyan-400" /> Content
            </h3>
            <dl className="divide-y divide-slate-800/60 text-xs">
              <Row label="Icon name">
                <span className={`font-mono ${badIcon ? 'text-amber-300' : 'text-slate-200'}`}>
                  {feature.icon || '—'}
                </span>
              </Row>
              <Row label="Title">{feature.title}</Row>
              <Row label="Description">
                <span className="whitespace-pre-line">{feature.description || '—'}</span>
              </Row>
            </dl>
          </div>

          {/* Record info */}
          <div className="glass-card rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 mb-3 border-b border-slate-800/60">
              <Clock className="w-4 h-4 text-cyan-400" /> Record Info
            </h3>
            <dl className="divide-y divide-slate-800/60 text-xs">
              <Row label="Feature ID">
                <span className="font-mono">{feature.id}</span>
              </Row>
              <Row label="Created">{feature.createdAt ? formatBDDateTime(feature.createdAt) : '—'}</Row>
              <Row label="Last updated">{feature.updatedAt ? formatBDDateTime(feature.updatedAt) : '—'}</Row>
            </dl>
          </div>
        </div>
      </div>

      <FeatureModal
        key={isEditOpen ? `edit-${feature.updatedAt ?? feature.id}` : 'closed'}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        featureToEdit={feature}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await deleteFeature(feature.id).unwrap();
            showToast(`Feature "${feature.title}" deleted.`, 'success');
            router.replace('/features');
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete feature.'), 'error');
            throw err;
          }
        }}
        title="Delete Feature"
        message="Are you sure you want to remove this feature card from the homepage?"
        itemName={feature.title}
        confirmText="Yes, Delete Feature"
      />
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-slate-500 shrink-0">{label}</dt>
      <dd className="text-slate-200 text-right min-w-0 break-words">{children}</dd>
    </div>
  );
}
