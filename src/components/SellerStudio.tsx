import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  Edit3,
  Eye,
  LogIn,
  LogOut,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { LICENSE_TIERS } from '../data/catalog';
import { ADMIN_EMAIL } from '../lib/firebase';
import { PRODUCT_LIMITS, PROOF_LIMITS } from '../lib/firestoreStore';
import {
  LicenseOrder,
  ProductCategory,
  SandboxEngineType,
  StorefrontBundleConfig,
  TestimonialItem,
  WaitlistEntry,
  WebAppProduct,
} from '../types/store';

type StudioTab = 'catalog' | 'bundle-proof' | 'waitlist';

interface SellerStudioProps {
  products: WebAppProduct[];
  orders: LicenseOrder[];
  bundleConfig: StorefrontBundleConfig;
  testimonials: TestimonialItem[];
  waitlist: WaitlistEntry[];
  user: User | null;
  isAdmin: boolean;
  cloudSynced: boolean;
  authNotice: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onSeedCatalog: () => Promise<void>;
  onPublishProduct: (product: WebAppProduct) => Promise<void>;
  onUpdateProductFull: (product: WebAppProduct) => Promise<void>;
  onUpdatePrice: (productId: string, nextBasePrice: number) => Promise<void>;
  onToggleArchive: (productId: string) => Promise<void>;
  onSaveBundleConfig: (config: StorefrontBundleConfig) => Promise<void>;
  onAddTestimonial: (item: TestimonialItem) => Promise<void>;
  onToggleTestimonial: (item: TestimonialItem) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
  onDeleteWaitlistEntry: (id: string) => Promise<void>;
  onPreviewProduct: (product: WebAppProduct) => void;
  onOpenOfferFinder?: () => void;
  onBackToStore?: () => void;
}

export function SellerStudio({
  products,
  orders,
  bundleConfig,
  testimonials,
  waitlist,
  user,
  isAdmin,
  cloudSynced,
  authNotice,
  onSignIn,
  onSignOut,
  onSeedCatalog,
  onPublishProduct,
  onUpdateProductFull,
  onUpdatePrice,
  onToggleArchive,
  onSaveBundleConfig,
  onAddTestimonial,
  onToggleTestimonial,
  onDeleteTestimonial,
  onDeleteWaitlistEntry,
  onPreviewProduct,
  onOpenOfferFinder,
  onBackToStore,
}: SellerStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('catalog');

  // Publish / Edit Product state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'All'>>('Web Apps');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [stack, setStack] = useState('BiasharaBase · Beginner Friendly · Instant Selar Delivery');
  const [version, setVersion] = useState('v1.0');
  const [basePrice, setBasePrice] = useState('15');
  const [localPriceLabel, setLocalPriceLabel] = useState('');
  const [salesCount, setSalesCount] = useState('0');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [selarUrl, setSelarUrl] = useState('');
  const [sandboxType, setSandboxType] = useState<SandboxEngineType>('saas-billing');
  const [deliverablesRaw, setDeliverablesRaw] = useState(
    'Full interactive product access\nInstant delivery via Selar & Make automation\nBeginner walkthrough & future updates'
  );
  const [featured, setFeatured] = useState(false);
  const [formNotice, setFormNotice] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Bundle config form state
  const [bundleTitle, setBundleTitle] = useState(bundleConfig.bundleTitle);
  const [bundleTagline, setBundleTagline] = useState(bundleConfig.bundleTagline);
  const [bundlePriceUsd, setBundlePriceUsd] = useState(String(bundleConfig.bundlePriceUsd));
  const [bundleLocalLabel, setBundleLocalLabel] = useState(
    bundleConfig.bundleLocalPriceLabel ?? ''
  );
  const [bundleSelarUrl, setBundleSelarUrl] = useState(bundleConfig.bundleSelarUrl ?? '');
  const [bundleEnabled, setBundleEnabled] = useState(bundleConfig.bundleEnabled);
  const [bundleNotice, setBundleNotice] = useState('');

  // Buyer Win form state
  const [proofAuthor, setProofAuthor] = useState('');
  const [proofRole, setProofRole] = useState('');
  const [proofProduct, setProofProduct] = useState('The Quiet Sales Engine');
  const [proofMetric, setProofMetric] = useState('');
  const [proofQuote, setProofQuote] = useState('');
  const [proofNotice, setProofNotice] = useState('');
  const [zipBlobUrl, setZipBlobUrl] = useState<string | null>(null);
  const [zipSizeLabel, setZipSizeLabel] = useState<string>('');
  const [zipStatus, setZipStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [offerFinderZipUrl, setOfferFinderZipUrl] = useState<string | null>(null);
  const [offerFinderZipSize, setOfferFinderZipSize] = useState<string>('');

  useEffect(() => {
    setBundleTitle(bundleConfig.bundleTitle);
    setBundleTagline(bundleConfig.bundleTagline);
    setBundlePriceUsd(String(bundleConfig.bundlePriceUsd));
    setBundleLocalLabel(bundleConfig.bundleLocalPriceLabel ?? '');
    setBundleSelarUrl(bundleConfig.bundleSelarUrl ?? '');
    setBundleEnabled(bundleConfig.bundleEnabled);
  }, [bundleConfig]);

  const grossRevenue = orders.reduce((sum, o) => sum + o.totalPaid, 0);
  const activeCount = products.filter((p) => !p.archived).length;
  const publishedProofCount = testimonials.filter((t) => t.published).length;
  const hasBundleSelarLink = Boolean(bundleConfig.bundleSelarUrl?.trim());

  const jumpToBundleProof = (focusId: 'bundle-selar' | 'proof-author') => {
    setActiveTab('bundle-proof');
    window.setTimeout(() => {
      const el = document.getElementById(focusId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }, 60);
  };

  const normalizeUrl = (raw: string): string | undefined => {
    const trimmed = raw.trim().slice(0, PRODUCT_LIMITS.urlMax);
    if (!trimmed) return undefined;
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const prepareZipDownload = async (signal?: AbortSignal) => {
    setZipStatus('loading');
    try {
      const res = await fetch('/biasharabase-website.zip', {
        credentials: 'include',
        cache: 'no-store',
        signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const buffer = await res.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error('Invalid ZIP header');
      }
      const blob = new Blob([buffer], { type: 'application/zip' });
      const nextUrl = URL.createObjectURL(blob);
      setZipBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setZipSizeLabel(`${(bytes.length / (1024 * 1024)).toFixed(1)} MB`);
      setZipStatus('ready');
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setZipStatus('error');
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    void prepareZipDownload(controller.signal);
    fetch('/niche-offer-finder-standalone.zip', {
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return;
        const buf = await res.arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) return;
        const url = URL.createObjectURL(new Blob([buf], { type: 'application/zip' }));
        setOfferFinderZipUrl(url);
        setOfferFinderZipSize(`${Math.max(1, Math.round(bytes.length / 1024))} KB`);
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, [isAdmin]);

  useEffect(() => {
    return () => {
      if (zipBlobUrl) {
        URL.revokeObjectURL(zipBlobUrl);
      }
      if (offerFinderZipUrl) {
        URL.revokeObjectURL(offerFinderZipUrl);
      }
    };
  }, [zipBlobUrl, offerFinderZipUrl]);

  const resetProductForm = () => {
    setEditingProductId(null);
    setTitle('');
    setCategory('Web Apps');
    setTagline('');
    setDescription('');
    setStack('BiasharaBase · Beginner Friendly · Instant Selar Delivery');
    setVersion('v1.0');
    setBasePrice('15');
    setLocalPriceLabel('');
    setSalesCount('0');
    setLiveDemoUrl('');
    setSelarUrl('');
    setSandboxType('saas-billing');
    setDeliverablesRaw(
      'Full interactive product access\nInstant delivery via Selar & Make automation\nBeginner walkthrough & future updates'
    );
    setFeatured(false);
  };

  const startEditingProduct = (prod: WebAppProduct) => {
    setEditingProductId(prod.id);
    setTitle(prod.title);
    setCategory(prod.category);
    setTagline(prod.tagline);
    setDescription(prod.description);
    setStack(prod.stack);
    setVersion(prod.version);
    setBasePrice(String(prod.basePrice));
    setLocalPriceLabel(prod.localPriceLabel ?? '');
    setSalesCount(String(prod.salesCount));
    setLiveDemoUrl(prod.liveDemoUrl ?? '');
    setSelarUrl(prod.selarUrl ?? '');
    setSandboxType(prod.sandboxType);
    setDeliverablesRaw(prod.deliverables.join('\n'));
    setFeatured(prod.featured);
    setFormNotice(`Editing "${prod.title}"`);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setFormNotice(`Sign in as ${ADMIN_EMAIL} to publish changes to BiasharaBase Cloud.`);
      return;
    }

    const numericPrice = Math.min(
      PRODUCT_LIMITS.priceMax,
      Math.max(PRODUCT_LIMITS.priceMin, Math.round(Number(basePrice) || 15))
    );
    const numericSales = Math.max(0, Math.min(1000000, Math.round(Number(salesCount) || 0)));

    if (
      title.trim().length < PRODUCT_LIMITS.titleMin ||
      tagline.trim().length < PRODUCT_LIMITS.taglineMin
    ) {
      setFormNotice('Enter a product title and short tagline to save.');
      return;
    }

    const fallbackImages: Record<SandboxEngineType, string> = {
      'saas-billing': '/src/assets/images/webapp_saas_billing_kit_1795765115499.jpg',
      commerce: '/src/assets/images/webapp_commerce_storefront_1795765116557.jpg',
      kanban: '/src/assets/images/webapp_workspace_kanban_1795765117370.jpg',
      portal: '/src/assets/images/webapp_client_portal_1795765117793.jpg',
      cymatic: '/src/assets/images/webapp_audio_studio_1795765117471.jpg',
      docs: '/src/assets/images/webapp_docs_workspace_1795765117550.jpg',
      'course-syllabus': '/src/assets/images/webapp_client_portal_1795765117793.jpg',
      'offer-finder': '/src/assets/images/webapp_docs_workspace_1795765117550.jpg',
    };

    const deliverables = deliverablesRaw
      .split('\n')
      .map((line) => line.trim().slice(0, PRODUCT_LIMITS.deliverableItemMax))
      .filter(Boolean)
      .slice(0, PRODUCT_LIMITS.deliverablesMaxCount);

    const existing = editingProductId
      ? products.find((p) => p.id === editingProductId)
      : undefined;

    const productPayload: WebAppProduct = {
      id: existing ? existing.id : `prod-${Date.now()}`,
      title: title.trim().slice(0, PRODUCT_LIMITS.titleMax),
      category,
      tagline: tagline.trim().slice(0, PRODUCT_LIMITS.taglineMax),
      description: (description.trim() || tagline.trim()).slice(
        0,
        PRODUCT_LIMITS.descriptionMax
      ),
      stack: (stack.trim() || 'BiasharaBase · Instant Selar Delivery').slice(
        0,
        PRODUCT_LIMITS.stackMax
      ),
      version: (version.trim() || 'v1.0').slice(0, PRODUCT_LIMITS.versionMax),
      imageUrl: existing?.imageUrl ?? fallbackImages[sandboxType],
      basePrice: numericPrice,
      localPriceLabel:
        localPriceLabel.trim().slice(0, PRODUCT_LIMITS.localPriceLabelMax) || undefined,
      deliverables:
        deliverables.length > 0
          ? deliverables
          : ['Complete product access', 'Instant Selar digital delivery'],
      sandboxType,
      liveDemoUrl: normalizeUrl(liveDemoUrl),
      selarUrl: normalizeUrl(selarUrl),
      featured,
      archived: existing?.archived ?? false,
      salesCount: numericSales,
      ownerId: existing?.ownerId,
    };

    setIsSaving(true);
    try {
      if (existing) {
        await onUpdateProductFull(productPayload);
        setFormNotice(`Updated "${productPayload.title}" in BiasharaBase Cloud.`);
      } else {
        await onPublishProduct(productPayload);
        setFormNotice(`Published "${productPayload.title}" to BiasharaBase Cloud.`);
      }
      resetProductForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setBundleNotice(`Sign in as ${ADMIN_EMAIL} to save bundle settings.`);
      return;
    }
    setIsSaving(true);
    try {
      await onSaveBundleConfig({
        id: 'storefront',
        bundleTitle: bundleTitle.trim(),
        bundleTagline: bundleTagline.trim(),
        bundlePriceUsd: Math.max(1, Math.round(Number(bundlePriceUsd) || 32)),
        bundleLocalPriceLabel: bundleLocalLabel.trim() || undefined,
        bundleSelarUrl: normalizeUrl(bundleSelarUrl),
        bundleEnabled,
      });
      setBundleNotice('Starter Bundle saved to BiasharaBase Cloud.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setProofNotice(`Sign in as ${ADMIN_EMAIL} to add customer wins.`);
      return;
    }
    if (proofAuthor.trim().length < 2 || proofQuote.trim().length < 8) {
      setProofNotice('Add a buyer name and short result quote (at least 8 characters).');
      return;
    }
    setIsSaving(true);
    try {
      await onAddTestimonial({
        id: `win-${Date.now()}`,
        authorName: proofAuthor.trim().slice(0, PROOF_LIMITS.authorMax),
        roleOrLocation: (proofRole.trim() || 'Verified Buyer').slice(
          0,
          PROOF_LIMITS.roleMax
        ),
        productTitle: proofProduct.trim().slice(0, PROOF_LIMITS.productMax),
        quote: proofQuote.trim().slice(0, PROOF_LIMITS.quoteMax),
        resultMetric: proofMetric.trim().slice(0, PROOF_LIMITS.metricMax) || undefined,
        published: true,
      });
      setProofAuthor('');
      setProofRole('');
      setProofMetric('');
      setProofQuote('');
      setProofNotice('Buyer win published to storefront.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[540px] py-10">
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-6 sm:p-8 space-y-5 text-center">
          <div className="font-mono text-xs text-[#E5A93C]">
            Restricted Creator Workspace
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#EDF2F7]">
            BiasharaBase Creator Studio
          </h1>
          <p className="text-xs sm:text-sm leading-relaxed text-[#94A3B8]">
            {user
              ? `Signed in as ${user.email}. Only the verified store owner (${ADMIN_EMAIL}) can open Creator Studio.`
              : `Sign in with your authorized creator Google account (${ADMIN_EMAIL}) to manage products, Selar links, customer wins, and waitlist leads.`}
          </p>

          {authNotice && (
            <p className="rounded border border-[#E5A93C]/30 bg-[#E5A93C]/10 px-3 py-2 text-xs text-[#E5A93C]">
              {authNotice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 rounded-md border border-[#2B3547] bg-[#0B0F15] px-4 py-2.5 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out ({user.email})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-5 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            )}
            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#0B0F15] px-4 py-2.5 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
              >
                <span>Back to Storefront</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 py-2">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1F2937] pb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#EDF2F7]">
            BiasharaBase Creator Studio
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Manage your products, Starter Bundle link, customer wins, and waitlist leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenOfferFinder && (
            <button
              type="button"
              onClick={onOpenOfferFinder}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Offer Finder App</span>
            </button>
          )}
          {offerFinderZipUrl && (
            <a
              href={offerFinderZipUrl}
              download="niche-offer-finder-standalone.zip"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Offer Finder ZIP ({offerFinderZipSize})</span>
            </a>
          )}
          {zipStatus === 'ready' && zipBlobUrl ? (
            <a
              href={zipBlobUrl}
              download="biasharabase-website.zip"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5A93C]/60 bg-[#E5A93C]/12 px-3.5 py-2 text-xs font-medium text-[#E5A93C] hover:bg-[#E5A93C]/20 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Website ZIP ({zipSizeLabel})</span>
            </a>
          ) : zipStatus === 'error' ? (
            <button
              type="button"
              onClick={() => void prepareZipDownload()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry ZIP Verification</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#8B97A8] whitespace-nowrap shrink-0">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preparing Verified ZIP...</span>
            </span>
          )}
          {user ? (
            <>
              <div className="text-right text-xs">
                <div className="font-medium text-[#EDF2F7]">{user.email}</div>
                <div className="text-[11px] text-[#8B97A8]">
                  {isAdmin
                    ? cloudSynced
                      ? 'Cloud Synced · Admin Access'
                      : 'Admin Signed In'
                    : `Read-only · Sign in as ${ADMIN_EMAIL} to edit`}
                </div>
              </div>
              {isAdmin && !cloudSynced && (
                <button
                  type="button"
                  onClick={() => void onSeedCatalog()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5A93C]/50 bg-[#E5A93C]/10 px-3.5 py-2 text-xs font-medium text-[#E5A93C] hover:bg-[#E5A93C]/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sync Starter Catalog</span>
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign in with Google to Manage Store</span>
            </button>
          )}
        </div>
      </div>

      {authNotice && (
        <div className="rounded-lg border border-[#E5A93C]/40 bg-[#E5A93C]/10 px-4 py-3 text-xs text-[#FDE68A]">
          {authNotice}
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4">
          <div className="text-xs text-[#8B97A8]">Active Storefront Products</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#E5A93C] tabular-nums">
            {activeCount} / {products.length}
          </div>
        </div>
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4">
          <div className="text-xs text-[#8B97A8]">Published Buyer Wins</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#EDF2F7] tabular-nums">
            {testimonials.filter((t) => t.published).length}
          </div>
        </div>
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4">
          <div className="text-xs text-[#8B97A8]">Waitlist Signups</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#EDF2F7] tabular-nums">
            {isAdmin ? waitlist.length : 'Sign in'}
          </div>
        </div>
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4">
          <div className="text-xs text-[#8B97A8]">License Orders</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#EDF2F7] tabular-nums">
            ${grossRevenue.toLocaleString()}
          </div>
        </div>
      </section>

      {/* Quick Launch Checklist when Bundle Selar URL or First Buyer Win is missing */}
      {(!hasBundleSelarLink || publishedProofCount === 0) && (
        <section className="rounded-lg border border-[#E5A93C]/40 bg-[#141A24] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#E5A93C]">
              Storefront Launch Checklist
            </div>
            <p className="text-xs text-[#CBD5E1]">
              Finish these two items to switch your bundle checkout to Selar and show real buyer
              proof on the storefront:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {!hasBundleSelarLink && (
              <button
                type="button"
                onClick={() => jumpToBundleProof('bundle-selar')}
                className="rounded-md bg-[#E5A93C] px-3.5 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer whitespace-nowrap"
              >
                Paste Selar Bundle Link &rarr;
              </button>
            )}
            {publishedProofCount === 0 && (
              <button
                type="button"
                onClick={() => jumpToBundleProof('proof-author')}
                className="rounded-md border border-[#E5A93C]/50 bg-[#0B0F15] px-3.5 py-2 text-xs font-medium text-[#E5A93C] hover:border-[#E5A93C] cursor-pointer whitespace-nowrap"
              >
                Add First Buyer Win &rarr;
              </button>
            )}
          </div>
        </section>
      )}

      {/* Studio Sub-Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-lg border border-[#1F2937] bg-[#11161F] p-1 w-fit">
        {(
          [
            { id: 'catalog', label: 'Catalog & Editing' },
            { id: 'bundle-proof', label: 'Starter Bundle & Proof' },
            { id: 'waitlist', label: `Waitlist Leads (${isAdmin ? waitlist.length : 0})` },
          ] as { id: StudioTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#E5A93C] text-[#0A0D12]'
                : 'text-[#8B97A8] hover:text-[#EDF2F7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Publish / Edit Product Form */}
          <form
            onSubmit={(e) => void handleSaveProduct(e)}
            className="lg:col-span-5 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                {editingProductId ? 'Edit Product Details' : 'Publish New Product'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={() => {
                    resetProductForm();
                    setFormNotice('');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#8B97A8] hover:text-[#EDF2F7] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-title" className="block text-xs text-[#CBD5E1]">
                Product Title
              </label>
              <input
                id="pub-title"
                type="text"
                maxLength={PRODUCT_LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., First Sale Starter Course"
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label htmlFor="pub-cat" className="block text-xs text-[#CBD5E1]">
                  Format
                </label>
                <select
                  id="pub-cat"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<ProductCategory, 'All'>)
                  }
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                >
                  <option value="Web Apps">Web Apps</option>
                  <option value="Courses">Courses</option>
                  <option value="Launch Kits">Launch Kits</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="pub-price" className="block text-xs text-[#CBD5E1]">
                  USD ($)
                </label>
                <input
                  id="pub-price"
                  type="number"
                  min={PRODUCT_LIMITS.priceMin}
                  max={PRODUCT_LIMITS.priceMax}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 font-mono text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pub-sales" className="block text-xs text-[#CBD5E1]">
                  Sales Count
                </label>
                <input
                  id="pub-sales"
                  type="number"
                  min={0}
                  max={1000000}
                  value={salesCount}
                  onChange={(e) => setSalesCount(e.target.value)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 font-mono text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="pub-local-price" className="block text-xs text-[#CBD5E1]">
                  Local Price Label
                </label>
                <input
                  id="pub-local-price"
                  type="text"
                  maxLength={PRODUCT_LIMITS.localPriceLabelMax}
                  value={localPriceLabel}
                  onChange={(e) => setLocalPriceLabel(e.target.value)}
                  placeholder="e.g., TZS 25,000"
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pub-sandbox" className="block text-xs text-[#CBD5E1]">
                  Preview Style
                </label>
                <select
                  id="pub-sandbox"
                  value={sandboxType}
                  onChange={(e) => setSandboxType(e.target.value as SandboxEngineType)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                >
                  <option value="offer-finder">Niche &amp; Offer Finder</option>
                  <option value="saas-billing">Web App Preview</option>
                  <option value="course-syllabus">Course Curriculum</option>
                  <option value="commerce">Page Builder</option>
                  <option value="kanban">Validator Board</option>
                  <option value="portal">Client Portal</option>
                  <option value="docs">Docs Search</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-tagline" className="block text-xs text-[#CBD5E1]">
                One-Line Pitch
              </label>
              <input
                id="pub-tagline"
                type="text"
                maxLength={PRODUCT_LIMITS.taglineMax}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="How this app, course, or launch kit helps beginners start."
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-desc" className="block text-xs text-[#CBD5E1]">
                Full Description
              </label>
              <textarea
                id="pub-desc"
                rows={2}
                maxLength={PRODUCT_LIMITS.descriptionMax}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed description shown in the Live Preview modal."
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1">
                <label htmlFor="pub-stack" className="block text-xs text-[#CBD5E1]">
                  Format Subtitle
                </label>
                <input
                  id="pub-stack"
                  type="text"
                  maxLength={PRODUCT_LIMITS.stackMax}
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pub-version" className="block text-xs text-[#CBD5E1]">
                  Version
                </label>
                <input
                  id="pub-version"
                  type="text"
                  maxLength={PRODUCT_LIMITS.versionMax}
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 font-mono text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="pub-live-url" className="block text-xs text-[#CBD5E1]">
                  Live App URL
                </label>
                <input
                  id="pub-live-url"
                  type="text"
                  maxLength={PRODUCT_LIMITS.urlMax}
                  value={liveDemoUrl}
                  onChange={(e) => setLiveDemoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pub-selar-url" className="block text-xs text-[#CBD5E1]">
                  Selar Checkout Link
                </label>
                <input
                  id="pub-selar-url"
                  type="text"
                  maxLength={PRODUCT_LIMITS.urlMax}
                  value={selarUrl}
                  onChange={(e) => setSelarUrl(e.target.value)}
                  placeholder="https://selar.com/..."
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-deliv" className="block text-xs text-[#CBD5E1]">
                Deliverables (one per line)
              </label>
              <textarea
                id="pub-deliv"
                rows={3}
                value={deliverablesRaw}
                onChange={(e) => setDeliverablesRaw(e.target.value)}
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            {formNotice && <p className="text-xs text-[#E5A93C]">{formNotice}</p>}

            <button
              type="submit"
              disabled={!isAdmin || isSaving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {editingProductId ? (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isSaving
                  ? 'Saving to Cloud...'
                  : editingProductId
                    ? 'Save Product Changes'
                    : isAdmin
                      ? 'Publish to Storefront'
                      : 'Sign in as Creator to Publish'}
              </span>
            </button>
          </form>

          {/* Right 7 cols: Catalog Manager & License Ledger */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] overflow-hidden">
              <div className="border-b border-[#1F2937] px-5 py-3.5 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                  Catalog Pricing &amp; Editing
                </h2>
                <span className="font-mono text-xs text-[#8B97A8]">
                  {products.length} Products
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1F2937] bg-[#0E131B] text-[#8B97A8]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium text-right">USD ($)</th>
                      <th className="px-4 py-3 font-medium text-right">Sales</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937]">
                    {products.map((prod) => (
                      <tr
                        key={prod.id}
                        className={
                          editingProductId === prod.id
                            ? 'bg-[#171E29]'
                            : 'hover:bg-[#141A24]'
                        }
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#EDF2F7]">{prod.title}</div>
                          <div className="text-[11px] text-[#8B97A8]">
                            {prod.category}
                            {prod.localPriceLabel && ` · ${prod.localPriceLabel}`}
                            {prod.selarUrl && ' · Selar'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <input
                            type="number"
                            min={PRODUCT_LIMITS.priceMin}
                            max={PRODUCT_LIMITS.priceMax}
                            disabled={!isAdmin}
                            aria-label={`Base price for ${prod.title}`}
                            value={prod.basePrice}
                            onChange={(e) =>
                              void onUpdatePrice(
                                prod.id,
                                Math.max(1, Number(e.target.value) || 1)
                              )
                            }
                            className="w-16 rounded border border-[#2B3547] bg-[#0B0F15] px-2 py-1 text-right font-mono text-xs tabular-nums text-[#E5A93C] focus:border-[#E5A93C] focus:outline-none disabled:opacity-60"
                          />
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#CBD5E1]">
                          {prod.salesCount}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditingProduct(prod)}
                              className="inline-flex items-center gap-1 rounded border border-[#2B3547] bg-[#0B0F15] px-2 py-1 text-[11px] text-[#E5A93C] hover:border-[#E5A93C] cursor-pointer"
                            >
                              <Edit3 className="h-3 w-3" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onPreviewProduct(prod)}
                              className="inline-flex items-center gap-1 rounded border border-[#2B3547] bg-[#0B0F15] px-2 py-1 text-[11px] text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() => void onToggleArchive(prod.id)}
                              className={`rounded border px-2 py-1 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                                prod.archived
                                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                                  : 'border-[#2B3547] bg-[#0B0F15] text-[#8B97A8] hover:text-[#EDF2F7]'
                              }`}
                            >
                              {prod.archived ? 'Restore' : 'Archive'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] overflow-hidden">
              <div className="border-b border-[#1F2937] px-5 py-3.5 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                  Recent License Orders
                </h2>
                <span className="font-mono text-xs text-[#8B97A8]">
                  {orders.length} Records
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1F2937] bg-[#0E131B] text-[#8B97A8]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order / Key</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Products</th>
                      <th className="px-4 py-3 font-medium text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937]">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#141A24]">
                        <td className="px-4 py-3">
                          <div className="font-mono font-medium text-[#E5A93C]">
                            {ord.licenseKey}
                          </div>
                          <div className="font-mono text-[11px] text-[#8B97A8]">{ord.id}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-[#EDF2F7]">{ord.buyerName}</div>
                          <div className="text-[11px] text-[#8B97A8]">{ord.buyerEmail}</div>
                        </td>
                        <td className="px-4 py-3 text-[#CBD5E1]">
                          {ord.items
                            .map((i) => `${i.productTitle} (${LICENSE_TIERS[i.tier].name})`)
                            .join(', ')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#EDF2F7]">
                          ${ord.totalPaid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bundle-proof' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Starter Bundle Editor */}
          <form
            onSubmit={(e) => void handleSaveBundle(e)}
            className="lg:col-span-5 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                All-in-One Starter Bundle
              </h2>
              <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={bundleEnabled}
                  onChange={(e) => setBundleEnabled(e.target.checked)}
                  className="accent-[#E5A93C]"
                />
                <span>Show on Storefront</span>
              </label>
            </div>

            <div className="space-y-1">
              <label htmlFor="bundle-title" className="block text-xs text-[#CBD5E1]">
                Bundle Title
              </label>
              <input
                id="bundle-title"
                type="text"
                maxLength={PRODUCT_LIMITS.titleMax}
                value={bundleTitle}
                onChange={(e) => setBundleTitle(e.target.value)}
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="bundle-tagline" className="block text-xs text-[#CBD5E1]">
                Bundle Summary
              </label>
              <textarea
                id="bundle-tagline"
                rows={2}
                maxLength={PRODUCT_LIMITS.taglineMax}
                value={bundleTagline}
                onChange={(e) => setBundleTagline(e.target.value)}
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="bundle-price" className="block text-xs text-[#CBD5E1]">
                  Bundle Price (USD $)
                </label>
                <input
                  id="bundle-price"
                  type="number"
                  min={1}
                  max={9999}
                  value={bundlePriceUsd}
                  onChange={(e) => setBundlePriceUsd(e.target.value)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 font-mono text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="bundle-local" className="block text-xs text-[#CBD5E1]">
                  Local Price Label
                </label>
                <input
                  id="bundle-local"
                  type="text"
                  maxLength={PRODUCT_LIMITS.localPriceLabelMax}
                  value={bundleLocalLabel}
                  onChange={(e) => setBundleLocalLabel(e.target.value)}
                  placeholder="TZS 85,000"
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="bundle-selar" className="block text-xs text-[#CBD5E1]">
                Selar Bundle Checkout Link
              </label>
              <input
                id="bundle-selar"
                type="text"
                maxLength={PRODUCT_LIMITS.urlMax}
                value={bundleSelarUrl}
                onChange={(e) => setBundleSelarUrl(e.target.value)}
                placeholder="https://selar.com/your-bundle-link"
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            {bundleNotice && <p className="text-xs text-[#E5A93C]">{bundleNotice}</p>}

            <button
              type="submit"
              disabled={!isAdmin || isSaving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Starter Bundle</span>
            </button>
          </form>

          {/* Buyer Wins Manager */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={(e) => void handleCreateProof(e)}
              className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-4"
            >
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                Add Customer Win / Proof Quote
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  id="proof-author"
                  type="text"
                  maxLength={PROOF_LIMITS.authorMax}
                  value={proofAuthor}
                  onChange={(e) => setProofAuthor(e.target.value)}
                  placeholder="Buyer name"
                  className="rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={PROOF_LIMITS.roleMax}
                  value={proofRole}
                  onChange={(e) => setProofRole(e.target.value)}
                  placeholder="City or role (e.g., Dar es Salaam · Creator)"
                  className="rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={PROOF_LIMITS.productMax}
                  value={proofProduct}
                  onChange={(e) => setProofProduct(e.target.value)}
                  placeholder="Product used"
                  className="rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={PROOF_LIMITS.metricMax}
                  value={proofMetric}
                  onChange={(e) => setProofMetric(e.target.value)}
                  placeholder="Result highlight (optional, e.g., First sale in 4 days)"
                  className="rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>

              <textarea
                rows={2}
                maxLength={PROOF_LIMITS.quoteMax}
                value={proofQuote}
                onChange={(e) => setProofQuote(e.target.value)}
                placeholder="What changed for this customer after using the tool?"
                className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />

              {proofNotice && <p className="text-xs text-[#E5A93C]">{proofNotice}</p>}

              <button
                type="submit"
                disabled={!isAdmin || isSaving}
                className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish Buyer Win</span>
              </button>
            </form>

            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] divide-y divide-[#1F2937]">
              <div className="px-5 py-3.5 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#EDF2F7]">
                  Saved Customer Proof ({testimonials.length})
                </h3>
              </div>
              {testimonials.length === 0 ? (
                <p className="px-5 py-6 text-xs text-[#8B97A8]">
                  No custom testimonials published yet. Until you add one, the storefront
                  shows verified product milestones without clutter.
                </p>
              ) : (
                testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="px-5 py-4 flex items-start justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-medium text-[#EDF2F7]">
                        {t.authorName} · <span className="text-[#8B97A8]">{t.roleOrLocation}</span>
                      </div>
                      <div className="text-[#E5A93C]">
                        {t.productTitle}
                        {t.resultMetric ? ` · ${t.resultMetric}` : ''}
                      </div>
                      <p className="text-[#CBD5E1]">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => void onToggleTestimonial(t)}
                        className="rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-1 text-[11px] text-[#CBD5E1] cursor-pointer"
                      >
                        {t.published ? 'Hide' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => void onDeleteTestimonial(t.id)}
                        aria-label={`Delete quote from ${t.authorName}`}
                        className="rounded border border-[#2B3547] bg-[#0B0F15] p-1.5 text-[#8B97A8] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'waitlist' && (
        <div className="rounded-lg border border-[#1F2937] bg-[#11161F] overflow-hidden">
          <div className="border-b border-[#1F2937] px-5 py-3.5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                Upcoming Course &amp; Launch Kit Waitlist
              </h2>
              <p className="mt-0.5 text-xs text-[#8B97A8]">
                Private leads visible only to {ADMIN_EMAIL}.
              </p>
            </div>
            <span className="font-mono text-xs text-[#8B97A8]">
              {waitlist.length} Subscribers
            </span>
          </div>

          {!isAdmin ? (
            <div className="p-8 text-center text-xs text-[#8B97A8]">
              Sign in with {ADMIN_EMAIL} to view waitlist subscriber emails.
            </div>
          ) : waitlist.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8B97A8]">
              No waitlist signups yet. Beginners can subscribe right from the homepage.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1F2937] bg-[#0E131B] text-[#8B97A8]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Interested In</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2937]">
                  {waitlist.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#141A24]">
                      <td className="px-4 py-3 font-medium text-[#EDF2F7]">{entry.name}</td>
                      <td className="px-4 py-3 font-mono text-[#E5A93C]">{entry.email}</td>
                      <td className="px-4 py-3 text-[#CBD5E1]">{entry.interest}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#8B97A8]">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteWaitlistEntry(entry.id)}
                          aria-label={`Remove ${entry.email}`}
                          className="rounded border border-[#2B3547] bg-[#0B0F15] p-1.5 text-[#8B97A8] hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
