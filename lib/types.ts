export interface TechnicalSpecs {
  display: string;
  battery: string;
  sensors: string[];
  connectivity: string;
  dimensions: string;
  weight: string;
  materials: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  stockCount: number;
  badge?: string;
  rating: number;
  reviewCount: number;
  image: string;
  additionalImages?: string[];
  features: string[];
  description: string;
  technicalSpecs: TechnicalSpecs;
  inTheBox: string[];
}

export interface FeatureItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  badge?: string;
  glowColor?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Customer {
  fullName: string;
  phone: string;
  deliveryAddress: string;
  email?: string;
  orderNotes?: string;
}

export type OrderStatus =
  | 'Pending Confirmation'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Paid' | 'Refunded';

export interface Order {
  /** Backend _id (absent on legacy mock orders) */
  id?: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  whatsappQueryUrl: string;
  clientIp?: string;
  updatedAt?: string;
}

export interface ProductSale {
  productId: string;
  units: number;
}

export interface SalesPeriodData {
  label: string;
  revenue: number;
  orders: number;
  units: number;
  products: ProductSale[];
}


export type PolicyType = 'privacy' | 'return' | 'terms';

export interface PolicyDocument {
  id: PolicyType;
  title: string;
  slug: string;
  summary: string;
  content: string;
  isPublished: boolean;
  lastUpdated: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Resolved';

// Messages sent from the "Get In Touch" form on the customer website
export interface Inquiry {
  id: string;
  name: string;
  email?: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}
