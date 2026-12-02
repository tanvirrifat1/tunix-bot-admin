import { baseApi, type ApiResponse } from '../../api/baseApi';
import type { Product, TechnicalSpecs } from '@/lib/types';

/** Product exactly as the backend sends it */
export interface ApiProduct {
  _id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  stockCount: number;
  badge?: string;
  rating?: number;
  reviewCount?: number;
  /** First image is the cover, the rest are gallery images */
  image: string[];
  features: string[];
  technicalSpecs: TechnicalSpecs;
  inTheBox: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ProductListArgs {
  page?: number;
  limit?: number;
  searchTerm?: string;
}

export interface ProductList {
  products: Product[];
  pagination: Pagination;
}

/** Map the backend shape onto the app's Product type used by cards and modals */
export function toProduct(p: ApiProduct): Product {
  const images = Array.isArray(p.image) ? p.image : p.image ? [p.image] : [];
  return {
    id: p._id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline ?? '',
    description: p.description ?? '',
    price: p.price,
    originalPrice: p.originalPrice,
    inStock: p.inStock,
    stockCount: p.stockCount ?? 0,
    badge: p.badge,
    rating: p.rating ?? 0,
    reviewCount: p.reviewCount ?? 0,
    image: images[0] ?? '',
    additionalImages: images.slice(1),
    features: p.features ?? [],
    technicalSpecs: p.technicalSpecs,
    inTheBox: p.inTheBox ?? [],
  };
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllProducts: builder.query<ProductList, ProductListArgs | void>({
      query: (args) => {
        const { page = 1, limit = 10, searchTerm } = args ?? {};
        return {
          url: '/product/get-all',
          params: { page, limit, ...(searchTerm ? { searchTerm } : {}) },
        };
      },
      transformResponse: (res: ApiResponse<ApiProduct[]> & { pagination: Pagination }) => ({
        products: res.data.map(toProduct),
        pagination: res.pagination,
      }),
      providesTags: (result) => [
        'Product',
        ...(result?.products.map((p) => ({ type: 'Product' as const, id: p.id })) ?? []),
      ],
    }),
    getProductDetails: builder.query<ProductDetails, string>({
      query: (id) => `/product/get-details/${id}`,
      transformResponse: (res: ApiResponse<ApiProduct>) => ({
        ...toProduct(res.data),
        createdAt: res.data.createdAt,
        updatedAt: res.data.updatedAt,
      }),
      providesTags: (_res, _err, id) => [{ type: 'Product', id }],
    }),
    /** multipart/form-data: `image` = one entry per file (first is the cover), `data` = JSON string */
    createProduct: builder.mutation<Product, { data: ProductPayload; images: File[] }>({
      query: ({ data, images }) => {
        const body = new FormData();
        images.forEach((file) => body.append('image', file));
        body.append('data', JSON.stringify(data));
        return { url: '/product/create', method: 'POST', body };
      },
      transformResponse: (res: ApiResponse<ApiProduct>) => toProduct(res.data),
      invalidatesTags: ['Product'],
    }),
    /**
     * multipart/form-data: `image` = newly added files, `data` = JSON string,
     * `removeImages[]` = one entry per existing image URL to delete
     */
    updateProduct: builder.mutation<
      Product,
      { id: string; data: Partial<ProductPayload>; images: File[]; removeImages: string[] }
    >({
      query: ({ id, data, images, removeImages }) => {
        const body = new FormData();
        images.forEach((file) => body.append('image', file));
        body.append('data', JSON.stringify(data));
        removeImages.forEach((url) => body.append('removeImages[]', url));
        return { url: `/product/update/${id}`, method: 'PATCH', body };
      },
      transformResponse: (res: ApiResponse<ApiProduct>) => toProduct(res.data),
      invalidatesTags: (_res, _err, { id }) => ['Product', { type: 'Product', id }],
    }),
    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({ url: `/product/delete/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),
  }),
});

/** Fields sent in the `data` part of create/update requests */
export type ProductPayload = Omit<
  ApiProduct,
  '_id' | 'image' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'
>;

export type ProductDetails = Product & { createdAt: string; updatedAt: string };

export const {
  useGetAllProductsQuery,
  useGetProductDetailsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;

/** Pull the backend's error message out of an RTK Query error */
export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  const data = (err as { data?: { message?: string } } | undefined)?.data;
  return data?.message || fallback;
}
