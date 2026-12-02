'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { FeatureItem } from '@/lib/types';
import { formatBDDate } from '@/lib/time';
import {
  useGetAllFeaturesQuery,
  useDeleteFeatureMutation,
} from '@/redux/features/feature/featureApi';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import FeatureModal from '@/components/FeatureModal';
import FeatureIcon, { isUnknownIconName } from '@/components/FeatureIcon';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import {
  Sparkles,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';

const PAGE_SIZE = 12;

export default function FeaturesPage() {
  const { showToast } = useAdmin();
  const [deleteFeature] = useDeleteFeatureMutation();

  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, refetch } = useGetAllFeaturesQuery({
    page,
    limit: PAGE_SIZE,
  });
  const features = data?.features ?? [];
  const pagination = data?.pagination;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [featureToEdit, setFeatureToEdit] = useState<FeatureItem | null>(null);
  const [featureToDelete, setFeatureToDelete] = useState<FeatureItem | null>(null);

  const handleOpenAdd = () => {
    setFeatureToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: FeatureItem) => {
    setFeatureToEdit(f);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Landing Page CMS
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Features Section CMS</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the interactive highlights and selling points shown on Zovion Tech&apos;s homepage
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="http://localhost:3000/features"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            <span>Frontend Preview</span>
          </a>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Feature Card</span>
          </button>
        </div>
      </div>

      {isError && !data ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load features</h3>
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
      ) : features.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-800">
          <Sparkles className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">No feature cards yet</h3>
          <p className="text-xs text-slate-500 mt-1">Add your first selling point for the homepage.</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {features.map((feature) => {
            const badIcon = isUnknownIconName(feature.icon);
            return (
              <div
                key={feature.id}
                className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-cyan-500/50 flex flex-col justify-between group transition-all relative overflow-hidden"
              >
                {/* Ambient background glow */}
                <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center text-2xl text-cyan-400 shadow-inner group-hover:scale-110 transition-transform">
                      <FeatureIcon name={feature.icon} className="w-6 h-6" />
                    </div>

                    {badIcon && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30"
                        title={`"${feature.icon}" is not a valid Lucide icon name`}
                      >
                        <AlertTriangle className="w-3 h-3" /> Invalid icon
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    <Link href={`/features/${feature.id}`} className="hover:underline">
                      {feature.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3">{feature.description}</p>
                </div>

                {/* Actions footer */}
                <div className="mt-5 pt-3.5 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500 truncate">
                    {feature.createdAt ? `Added ${formatBDDate(feature.createdAt)}` : feature.icon}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/features/${feature.id}`}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-cyan-500/30 transition-colors"
                      title="View details"
                      aria-label="View details"
                    >
                      <Eye className="w-3 h-3 text-cyan-400" />
                    </Link>
                    <button
                      onClick={() => handleOpenEdit(feature)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800 hover:border-cyan-500/30 transition-colors cursor-pointer"
                    >
                      <Edit className="w-3 h-3 text-cyan-400" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => setFeatureToDelete(feature)}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
            of <span className="font-mono text-slate-200">{pagination.total}</span> features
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

      <FeatureModal
        key={isModalOpen ? featureToEdit?.id ?? 'new' : 'closed'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFeatureToEdit(null);
        }}
        featureToEdit={featureToEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(featureToDelete)}
        onClose={() => setFeatureToDelete(null)}
        onConfirm={async () => {
          if (!featureToDelete) return;
          try {
            await deleteFeature(featureToDelete.id).unwrap();
            showToast(`Feature "${featureToDelete.title}" deleted.`, 'success');
            // Step back if that was the only feature on the last page
            if (features.length === 1 && page > 1) setPage(page - 1);
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete feature.'), 'error');
            throw err;
          }
        }}
        title="Delete Feature"
        message="Are you sure you want to remove this feature card from the homepage?"
        itemName={featureToDelete?.title}
        confirmText="Yes, Delete Feature"
      />
    </div>
  );
}
