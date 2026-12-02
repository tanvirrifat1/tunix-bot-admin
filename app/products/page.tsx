'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { Product } from '@/lib/types';
import {
  useGetAllProductsQuery,
  useDeleteProductMutation,
  getApiErrorMessage,
} from '@/redux/features/product/productApi';
import ProductModal from '@/components/ProductModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Star,
  Layers,
  Sparkles,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PAGE_SIZE = 12;

export default function ProductsPage() {
  const { toggleStock, showToast } = useAdmin();
  const [deleteProduct] = useDeleteProductMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [stockFilter, setStockFilter] = useState<'all' | 'inStock' | 'outOfStock'>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Wait for the user to stop typing before hitting the API; new search starts at page 1
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data, isLoading, isFetching, isError, refetch } = useGetAllProductsQuery({
    page,
    limit: PAGE_SIZE,
    searchTerm: debouncedSearch || undefined,
  });
  const products = data?.products ?? [];
  const pagination = data?.pagination;

  // Search runs on the server; this local match also covers backends that ignore searchTerm
  const q = debouncedSearch.toLowerCase();
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.features.some((f) => f.toLowerCase().includes(q));

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'inStock' && p.inStock) ||
      (stockFilter === 'outOfStock' && !p.inStock);

    return matchesSearch && matchesStock;
  });

  const handleOpenAdd = () => {
    setProductToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setProductToEdit(p);
    setIsModalOpen(true);
  };

  const handleRequestDelete = (product: Product) => {
    setProductToDelete(product);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Package className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Inventory & Catalog
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Robot Products Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Add new robots, update prices, specs, descriptions, and toggle stock availability
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Deploy New Robot</span>
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by robot name, slug, features..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Stock Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Inventory</option>
            <option value="inStock">In Stock Only</option>
            <option value="outOfStock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {isError && !data ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-rose-500/30">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">Could not load products</h3>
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
      ) : filteredProducts.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-800">
          <Package className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-300">No robot products found</h3>
          <p className="text-xs text-slate-500 mt-1">Try resetting your filters or deploy a new robot.</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="glass-card rounded-2xl p-5 border border-slate-800/80 flex flex-col justify-between group hover:border-cyan-500/40 transition-all relative overflow-hidden"
            >
              <div>
                {/* Image & Badge Header */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80 mb-4">
                  <Link href={`/products/${product.id}`} aria-label={`View ${product.name}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </Link>
                  {product.badge && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/80 text-cyan-400 border border-cyan-500/30 backdrop-blur-md">
                      {product.badge}
                    </span>
                  )}
                  <span
                    onClick={() => toggleStock(product.id)}
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md cursor-pointer transition-colors ${
                      product.inStock
                        ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40 hover:bg-rose-950/80 hover:text-rose-400'
                        : 'bg-rose-950/80 text-rose-400 border-rose-500/40 hover:bg-emerald-950/80 hover:text-emerald-400'
                    }`}
                    title="Click to toggle stock availability"
                  >
                    {product.inStock ? `${product.stockCount} in stock` : 'Out of stock'}
                  </span>
                </div>

                {/* Title & Tagline */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      <Link href={`/products/${product.id}`} className="hover:underline">
                        {product.name}
                      </Link>
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-emerald-400 font-mono whitespace-nowrap">
                      ৳{product.price.toLocaleString()}
                    </div>
                    {product.originalPrice ? (
                      <div className="text-xs text-slate-500 line-through font-mono">
                        ৳{product.originalPrice.toLocaleString()}
                      </div>
                    ) : null}
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2">{product.tagline}</p>

                {/* Specs Snippets */}
                <div className="mt-3.5 pt-3 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                  <div className="truncate">
                    <span className="text-slate-500">Screen:</span> {product.technicalSpecs?.display || 'OLED'}
                  </div>
                  <div className="truncate">
                    <span className="text-slate-500">Battery:</span> {product.technicalSpecs?.battery || 'Li-Ion'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3.5 border-t border-slate-800 flex items-center justify-between gap-2">
                <a
                  href={`http://localhost:3000/shop/${product.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-slate-900 border border-slate-800 transition-colors"
                  title="Preview on Live Shop"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/products/${product.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800 hover:border-cyan-500/30 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>View</span>
                  </Link>
                  <button
                    onClick={() => handleOpenEdit(product)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800 hover:border-cyan-500/30 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleRequestDelete(product)}
                    className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-colors cursor-pointer"
                    title="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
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
            of <span className="font-mono text-slate-200">{pagination.total}</span> robots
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

      {/* Add / Edit Product Modal */}
      <ProductModal
        key={isModalOpen ? productToEdit?.id ?? 'new' : 'closed'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
      />

      {/* Custom Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onConfirm={async () => {
          if (!productToDelete) return;
          try {
            await deleteProduct(productToDelete.id).unwrap();
            showToast(`Product "${productToDelete.name}" deleted.`, 'success');
            // Step back if that was the only product on the last page
            if (products.length === 1 && page > 1) setPage(page - 1);
          } catch (err) {
            showToast(getApiErrorMessage(err, 'Could not delete product.'), 'error');
            throw err;
          }
        }}
        itemName={productToDelete?.name}
        itemImage={productToDelete?.image}
        itemPrice={productToDelete?.price}      />
    </div>
  );
}

