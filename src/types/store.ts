export type StoreView = 'storefront' | 'sandboxes' | 'licenses' | 'studio';

export type ProductCategory = 'All' | 'Web Apps' | 'Courses' | 'Launch Kits';

export type LicenseTierId = 'personal' | 'studio' | 'extended';

export type SandboxEngineType =
  | 'saas-billing'
  | 'commerce'
  | 'kanban'
  | 'portal'
  | 'cymatic'
  | 'docs'
  | 'course-syllabus'
  | 'offer-finder';

export interface LicenseTierMeta {
  id: LicenseTierId;
  name: string;
  scope: string;
  multiplier: number;
}

export interface WebAppProduct {
  id: string;
  title: string;
  category: Exclude<ProductCategory, 'All'>;
  tagline: string;
  description: string;
  stack: string;
  version: string;
  imageUrl: string;
  basePrice: number;
  localPriceLabel?: string;
  deliverables: string[];
  sandboxType: SandboxEngineType;
  liveDemoUrl?: string;
  selarUrl?: string;
  featured: boolean;
  archived: boolean;
  salesCount: number;
  ownerId?: string;
}

export interface CartItem {
  productId: string;
  tier: LicenseTierId;
}

export interface OrderLineItem {
  productId: string;
  productTitle: string;
  tier: LicenseTierId;
  unitPrice: number;
}

export interface LicenseOrder {
  id: string;
  ownerId?: string;
  licenseKey: string;
  buyerName: string;
  buyerEmail: string;
  createdAt: string;
  items: OrderLineItem[];
  subtotal: number;
  discountAmount: number;
  totalPaid: number;
}

export interface StorefrontBundleConfig {
  id: string;
  bundleTitle: string;
  bundleTagline: string;
  bundlePriceUsd: number;
  bundleLocalPriceLabel?: string;
  bundleSelarUrl?: string;
  bundleEnabled: boolean;
  ownerId?: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  roleOrLocation: string;
  productTitle: string;
  quote: string;
  resultMetric?: string;
  published: boolean;
  ownerId?: string;
}

export type WaitlistInterest = 'Courses' | 'Launch Kits' | 'Both';

export interface WaitlistEntry {
  id: string;
  name: string;
  email: string;
  interest: WaitlistInterest;
  createdAt: string;
}
