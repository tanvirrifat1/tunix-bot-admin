/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { formatBDDateTime } from '@/lib/time';
import {
  useGetProductDetailsQuery,
  useDeleteProductMutation,
  getApiErrorMessage,
} from '@/redux/features/product/productApi';
import ProductModal from '@/components/ProductModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import {
  ArrowLeft,
  Edit,
  ExternalLink,
  Package,
  CheckCircle2,
  XCircle,
  Cpu,
  Gift,
  Sparkles,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Clock,
  ImageOff,
  Trash2,
} from 'lucide-react';

const SPEC_LABELS = [
  ['display', 'Display'],
  ['battery', 'Battery'],
  ['connectivity', 'Connectivity'],
  ['dimensions', 'Dimensions'],
  ['weight', 'Weight'],
  ['materials', 'Materials'],
] as const;

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useAdmin();
  const [deleteProduct, { isSuccess: isDeleted }] = useDeleteProductMutation();
  const { data: product, isLoading, isFetching, isError, refetch } = useGetProductDetailsQuery(id);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const backLink = (
    <Link
      href="/products"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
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

  if (isError || !product) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load this product</h3>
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

  const images = [product.image, ...(product.additionalImages ?? [])].filter(Boolean);
  // Fall back to the cover if the selected image was removed by an edit
  const mainImage = activeImage && images.includes(activeImage) ? activeImage : images[0];
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
  const specs = product.technicalSpecs;

  return (
    <div className={`space-y-6 animate-in fade-in duration-300 ${isFetching ? 'opacity-80' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-2 min-w-0">
          {backLink}
          <div>
            <h1 className="text-2xl font-black text-white truncate">{product.name}</h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">/{product.slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-colors cursor-pointer"
            title="Delete product"
            aria-label="Delete product"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <a
            href={`http://localhost:3000/shop/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" /> Live Preview
          </a>
          <button
            onClick={() => setIsEditOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" /> Edit Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Gallery */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
            {mainImage ? (
              <img src={mainImage} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-600">
                <ImageOff className="w-10 h-10" />
                <span className="text-xs">No images</span>
              </div>
            )}
            {product.badge && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 text-cyan-400 border border-cyan-500/30 backdrop-blur-md">
                {product.badge}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, idx) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(img)}
                  className={`relative aspect-square rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    img === mainImage
                      ? 'border-cyan-500 ring-2 ring-cyan-500/30'
                      : 'border-slate-800 hover:border-slate-600 opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`Show image ${idx + 1}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Overview */}
        <div className="lg:col-span-3 space-y-5">
          <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
            {product.tagline && <p className="text-sm text-slate-300">{product.tagline}</p>}

            <div className="flex items-end gap-3 flex-wrap">
              <span className="text-3xl font-black text-emerald-400 font-mono">
                ৳{product.price.toLocaleString()}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base text-slate-500 line-through font-mono">
                    ৳{product.originalPrice!.toLocaleString()}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Stat
                label="Availability"
                value={
                  product.inStock ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" /> In stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-rose-400">
                      <XCircle className="w-4 h-4" /> Out of stock
                    </span>
                  )
                }
              />
              <Stat
                label="Stock Count"
                value={<span className="font-mono">{product.stockCount.toLocaleString()} units</span>}
              />
              <Stat label="Images" value={<span className="font-mono">{images.length}</span>} />
            </div>

            {product.description && (
              <div className="pt-4 border-t border-slate-800/60">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Description
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>

          {/* Features */}
          <Section icon={Sparkles} title="Key Features" empty={product.features.length === 0}>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.features.map((f, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Technical specs */}
        <Section icon={Cpu} title="Technical Specifications" empty={!specs}>
          <dl className="divide-y divide-slate-800/60 text-xs">
            {SPEC_LABELS.map(([key, label]) => (
              <div key={key} className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500 shrink-0">{label}</dt>
                <dd className="text-slate-200 text-right">{specs?.[key] || '—'}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-slate-500 shrink-0">Sensors</dt>
              <dd className="flex flex-wrap justify-end gap-1.5">
                {specs?.sensors?.length ? (
                  specs.sensors.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700/80 text-[11px] text-slate-200"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-200">—</span>
                )}
              </dd>
            </div>
          </dl>
        </Section>

        <div className="space-y-6">
          {/* In the box */}
          <Section icon={Gift} title="In The Box" empty={product.inTheBox.length === 0}>
            <div className="flex flex-wrap gap-2">
              {product.inTheBox.map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300"
                >
                  <Package className="w-3 h-3 text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </Section>

          {/* Record info */}
          <Section icon={Clock} title="Record Info">
            <dl className="divide-y divide-slate-800/60 text-xs">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Product ID</dt>
                <dd className="text-slate-300 font-mono truncate">{product.id}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Created</dt>
                <dd className="text-slate-300">{formatBDDateTime(product.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Last updated</dt>
                <dd className="text-slate-300">{formatBDDateTime(product.updatedAt)}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </div>

      <ProductModal
        key={isEditOpen ? `edit-${product.updatedAt}` : 'closed'}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        productToEdit={product}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await deleteProduct(product.id).unwrap();
            showToast(`Product "${product.name}" deleted.`, 'success');
            router.replace('/products');
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete product.'), 'error');
            throw err;
          }
        }}
        itemName={product.name}
        itemImage={product.image}
        itemPrice={product.price}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
      <p className="text-[11px] text-slate-500">{label}</p>
      <div className="text-sm font-semibold text-slate-200 mt-1">{value}</div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  empty,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  empty?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800">
      <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 mb-3 border-b border-slate-800/60">
        <Icon className="w-4 h-4 text-cyan-400" /> {title}
      </h3>
      {empty ? <p className="text-xs text-slate-500">Nothing added yet.</p> : children}
    </div>
  );
}
