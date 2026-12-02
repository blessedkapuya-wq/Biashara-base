import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Eye,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { LicenseLookup } from './components/LicenseLookup';
import { LiveCardFrame } from './components/LiveCardFrame';
import { LiveSandboxStage } from './components/LiveSandboxStage';
import { OfferFinderApp } from './components/OfferFinderApp';
import { ProductInspectorModal } from './components/ProductInspectorModal';
import { SellerStudio } from './components/SellerStudio';
import { StoreTopBar } from './components/StoreTopBar';
import {
  DEFAULT_BUNDLE_CONFIG,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  getTierPrice,
} from './data/catalog';
import {
  ADMIN_EMAIL,
  auth,
  signInWithGoogle,
  signOutCreator,
} from './lib/firebase';
import {
  createOrderInCloud,
  deleteProductFromCloud,
  deleteTestimonialFromCloud,
  deleteWaitlistEntry,
  publishProductToCloud,
  publishTestimonialToCloud,
  saveBundleConfigToCloud,
  seedProductsToCloud,
  submitWaitlistEntry,
  subscribeBundleConfig,
  subscribeOrders,
  subscribeProducts,
  subscribeTestimonials,
  subscribeWaitlist,
  toggleProductArchiveInCloud,
  toggleTestimonialPublishedInCloud,
  updateProductFullInCloud,
  updateProductPriceInCloud,
} from './lib/firestoreStore';
import {
  CartItem,
  LicenseOrder,
  LicenseTierId,
  ProductCategory,
  StoreView,
  StorefrontBundleConfig,
  TestimonialItem,
  WaitlistEntry,
  WaitlistInterest,
  WebAppProduct,
} from './types/store';

const STORAGE_CART_KEY = 'biasharabase_cart_v1';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Web Apps',
  'Courses',
  'Launch Kits',
];

type BeginnerStage = 'need-idea' | 'no-idea' | 'idea-ready' | 'page-ready';
type CurrencyDisplay = 'both' | 'usd' | 'tzs';

function generateLicenseKey(): string {
  const seg = () =>
    Math.random().toString(16).substring(2, 6).toUpperCase().padEnd(4, '0');
  return `BB-${seg()}-${seg()}-${seg()}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<StoreView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('download') === 'zip' || params.get('studio') === '1') {
        return 'studio';
      }
    }
    return 'storefront';
  });
  const [showStandaloneOfferFinder, setShowStandaloneOfferFinder] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('app') === 'offer-finder';
    }
    return false;
  });
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const [products, setProducts] = useState<WebAppProduct[]>(INITIAL_PRODUCTS);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [orders, setOrders] = useState<LicenseOrder[]>(INITIAL_ORDERS);
  const [bundleConfig, setBundleConfig] =
    useState<StorefrontBundleConfig>(DEFAULT_BUNDLE_CONFIG);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);

  const [beginnerStage, setBeginnerStage] = useState<BeginnerStage>('no-idea');
  const [currencyDisplay, setCurrencyDisplay] = useState<CurrencyDisplay>('both');
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistInterest, setWaitlistInterest] =
    useState<WaitlistInterest>('Courses');
  const [waitlistState, setWaitlistState] = useState<
    'idle' | 'submitting' | 'joined' | 'error'
  >('idle');
  const [waitlistError, setWaitlistError] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });

  const [category, setCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedProduct, setInspectedProduct] = useState<WebAppProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeSandboxProductId, setActiveSandboxProductId] = useState<string>(
    INITIAL_PRODUCTS.find((p) => !p.archived)?.id ?? INITIAL_PRODUCTS[0].id
  );

  const autoSeededRef = useRef(false);
  const designBundleCleanedRef = useRef(false);

  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeProducts(isAdmin, (cloudProducts, fromCloud) => {
      if (fromCloud) {
        if (isAdmin && user && !designBundleCleanedRef.current) {
          designBundleCleanedRef.current = true;
          try {
            localStorage.removeItem('bb_design_bundle_cloud_managed');
          } catch {
            // Ignore storage error
          }
          void deleteProductFromCloud('prod-design-bundle');
        }
        setProducts(cloudProducts);
        setCloudSynced(true);
      } else {
        setProducts(INITIAL_PRODUCTS);
        setCloudSynced(false);
        if (isAdmin && user && !autoSeededRef.current) {
          autoSeededRef.current = true;
          void seedProductsToCloud(INITIAL_PRODUCTS, user.uid);
        }
      }
    });
    return () => unsub();
  }, [isAdmin, user]);

  useEffect(() => {
    const unsub = subscribeBundleConfig((cloudConfig) => {
      if (cloudConfig) {
        setBundleConfig(cloudConfig);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeTestimonials(isAdmin, (items) => {
      setTestimonials(items);
    });
    return () => unsub();
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setWaitlist([]);
      return;
    }
    const unsub = subscribeWaitlist(isAdmin, (entries) => {
      setWaitlist(entries);
    });
    return () => unsub();
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setOrders(INITIAL_ORDERS);
      return;
    }
    const unsub = subscribeOrders(user.uid, isAdmin, (cloudOrders) => {
      setOrders(cloudOrders.length > 0 ? cloudOrders : INITIAL_ORDERS);
    });
    return () => unsub();
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const handleSignIn = async () => {
    setAuthNotice('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in cancelled.';
      setAuthNotice(message);
    }
  };

  const handleSignOut = async () => {
    setAuthNotice('');
    await signOutCreator();
  };

  const activeProducts = products.filter((p) => !p.archived);
  const featuredProduct =
    activeProducts.find((p) => p.featured) ?? activeProducts[0] ?? products[0];

  const filteredProducts = activeProducts.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.stack.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleAddToBag = (productId: string, tier: LicenseTierId = 'personal') => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, tier } : item
        );
      }
      return [...prev, { productId, tier }];
    });
    setIsCartOpen(true);
  };

  const handleAddStarterBundleToBag = () => {
    const bundleIds = [
      'prod-product-validator',
      'prod-sale-page-studio',
      'prod-quiet-sales-engine',
    ].filter((id) => activeProducts.some((p) => p.id === id));

    const targetIds =
      bundleIds.length > 0 ? bundleIds : activeProducts.slice(0, 3).map((p) => p.id);

    setCart((prev) => {
      const next = [...prev];
      for (const id of targetIds) {
        if (!next.some((item) => item.productId === id)) {
          next.push({ productId: id, tier: 'personal' });
        }
      }
      return next;
    });
    setIsCartOpen(true);
  };

  const handleChangeCartTier = (productId: string, tier: LicenseTierId) => {
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, tier } : item))
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleCompleteOrder = (buyerName: string, buyerEmail: string): LicenseOrder => {
    const lineItems = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productTitle: prod.title,
          tier: item.tier,
          unitPrice: getTierPrice(prod.basePrice, item.tier),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = lineItems.reduce((s, i) => s + i.unitPrice, 0);
    const discountAmount = lineItems.length >= 2 ? Math.round(subtotal * 0.2) : 0;
    const totalPaid = subtotal - discountAmount;

    const order: LicenseOrder = {
      id: `ORD-${Date.now()}`,
      ownerId: user?.uid,
      licenseKey: generateLicenseKey(),
      buyerName,
      buyerEmail,
      createdAt: new Date().toISOString(),
      items: lineItems,
      subtotal,
      discountAmount,
      totalPaid,
    };

    if (user?.emailVerified) {
      void createOrderInCloud(order, user.uid);
    } else {
      setOrders((prev) => [order, ...prev]);
    }
    setCart([]);
    return order;
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = waitlistEmail.trim();
    if (!waitlistName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setWaitlistError('Enter your name and a valid email address.');
      return;
    }
    setWaitlistError('');
    setWaitlistState('submitting');
    try {
      await submitWaitlistEntry(waitlistName.trim(), trimmedEmail, waitlistInterest);
      setWaitlistName('');
      setWaitlistEmail('');
      setWaitlistState('joined');
    } catch {
      setWaitlistState('error');
      setWaitlistError('Could not save right now. Please try again.');
    }
  };

  const sandboxProduct =
    activeProducts.find((p) => p.id === activeSandboxProductId) ?? activeProducts[0];

  const offerFinderProduct = activeProducts.find(
    (p) => p.id === 'prod-offer-finder'
  );
  const validatorProduct = activeProducts.find(
    (p) => p.id === 'prod-product-validator'
  );
  const studioProduct = activeProducts.find(
    (p) => p.id === 'prod-sale-page-studio'
  );
  const quietSalesProduct = activeProducts.find(
    (p) => p.id === 'prod-quiet-sales-engine'
  );
  const heroProduct = validatorProduct ?? featuredProduct;

  const publishedTestimonials = testimonials.filter((t) => t.published).slice(0, 3);
  const totalVerifiedSales = activeProducts.reduce((sum, p) => sum + p.salesCount, 0);

  const formatStorePrice = (usdPrice: number, localLabel?: string) => {
    if (currencyDisplay === 'tzs' && localLabel) return localLabel;
    if (currencyDisplay === 'usd' || !localLabel) return `$${usdPrice} USD`;
    return `$${usdPrice} · ${localLabel}`;
  };

  if (showStandaloneOfferFinder) {
    return (
      <OfferFinderApp
        onBackToStore={() => {
          setShowStandaloneOfferFinder(false);
          if (typeof window !== 'undefined' && window.location.search.includes('app=')) {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0D12] text-[#EDF2F7]">
      <StoreTopBar
        activeView={activeView}
        onSelectView={setActiveView}
        cartCount={cart.length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6">
        {activeView === 'storefront' && (
          <div className="space-y-12">
            {/* Section 1: Flagship Split Hero Tailored to Beginners */}
            {heroProduct && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#1F2937] pb-10">
                <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-2">
                  <div className="space-y-4">
                    <p className="text-xs font-mono text-[#E5A93C]">
                      <span>BiasharaBase</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>Built for Beginners</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>Instant Selar Delivery</span>
                    </p>
                    <h1
                      className="font-display font-semibold tracking-tight text-[#EDF2F7] text-balance leading-[1.08]"
                      style={{ fontSize: 'clamp(2.15rem, 3.5vw, 3.25rem)' }}
                    >
                      Start your digital product business without the guesswork.
                    </h1>
                    <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#94A3B8]">
                      Made for beginners launching their first online business. Test real web
                      apps, beginner courses, and launch kits right in your browser, then check
                      out instantly through Selar.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setInspectedProduct(heroProduct)}
                        className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-5 py-2.5 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] whitespace-nowrap cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Start with Step 1: Idea Validator</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('sandboxes')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-5 py-2.5 text-xs font-medium text-[#EDF2F7] transition-colors hover:border-[#E5A93C]/60 whitespace-nowrap cursor-pointer"
                      >
                        <span>Try Live Previews</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-[#8B97A8]">
                      <span>No coding needed</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>Runs on phone &amp; laptop</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>Mobile Money &amp; Card via Selar</span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="flex flex-col h-full min-h-[280px] overflow-hidden rounded-lg border border-[#1F2937] bg-[#11161F]">
                    <div className="flex items-center justify-between gap-2 border-b border-[#1F2937] bg-[#0E131B] px-3.5 py-2 text-[11px] font-mono text-[#8B97A8]">
                      <span className="truncate text-[#CBD5E1]">
                        {heroProduct.title} ·{' '}
                        {formatStorePrice(heroProduct.basePrice, heroProduct.localPriceLabel)}
                      </span>
                      <a
                        href={heroProduct.selarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E5A93C] hover:underline whitespace-nowrap shrink-0"
                      >
                        Buy on Selar
                      </a>
                    </div>
                    <div className="relative flex-1 min-h-[260px]">
                      <LiveCardFrame
                        url={heroProduct.liveDemoUrl}
                        title={heroProduct.title}
                        fallbackImage={heroProduct.imageUrl}
                        sandboxType={heroProduct.sandboxType}
                        interactive
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Section 2: Guided Launch Path + Inline "Where Should I Start?" Selector + Starter Bundle */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#EDF2F7]">
                    Where Should You Start?
                  </h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Pick where you are right now to highlight your starting tool.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Beginner starting stage"
                  className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#11161F] p-1 overflow-x-auto"
                >
                  {(
                    [
                      ...(offerFinderProduct
                        ? [{ id: 'need-idea' as BeginnerStage, label: 'Need an idea' }]
                        : []),
                      { id: 'no-idea' as BeginnerStage, label: 'No proof yet' },
                      { id: 'idea-ready' as BeginnerStage, label: 'Idea validated' },
                      { id: 'page-ready' as BeginnerStage, label: 'Ready to sell' },
                    ]
                  ).map((stage) => {
                    const active = beginnerStage === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setBeginnerStage(stage.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#E5A93C] text-[#0A0D12]'
                            : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                        }`}
                      >
                        {stage.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`grid grid-cols-1 gap-5 ${
                  offerFinderProduct ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
                }`}
              >
                {[
                  ...(offerFinderProduct
                    ? [
                        {
                          stage: 'need-idea' as BeginnerStage,
                          step: '00. Find Your Offer',
                          price: formatStorePrice(
                            offerFinderProduct.basePrice,
                            offerFinderProduct.localPriceLabel
                          ),
                          summary:
                            'Turn your skills into a clear digital product idea using Niche & First Offer Finder.',
                          product: offerFinderProduct,
                        },
                      ]
                    : []),
                  {
                    stage: 'no-idea' as BeginnerStage,
                    step: '01. Validate Your Idea',
                    price: formatStorePrice(
                      validatorProduct?.basePrice ?? 7,
                      validatorProduct?.localPriceLabel ?? 'TZS 15,000'
                    ),
                    summary:
                      'Confirm real buyer demand before spending time or money using Product Idea Validator Kit.',
                    product: validatorProduct,
                  },
                  {
                    stage: 'idea-ready' as BeginnerStage,
                    step: '02. Build Your Sales Page',
                    price: formatStorePrice(
                      studioProduct?.basePrice ?? 24,
                      studioProduct?.localPriceLabel ?? 'TZS 67,500'
                    ),
                    summary:
                      'Put together a clean, beginner-ready offer page in minutes with BiasharaBase Page Studio.',
                    product: studioProduct,
                  },
                  {
                    stage: 'page-ready' as BeginnerStage,
                    step: '03. Make Calm Sales',
                    price: formatStorePrice(
                      quietSalesProduct?.basePrice ?? 10,
                      quietSalesProduct?.localPriceLabel ?? 'TZS 25,000'
                    ),
                    summary:
                      'Follow a simple, repeatable pipeline to turn interest into sales using The Quiet Sales Engine.',
                    product: quietSalesProduct,
                  },
                ].map((card) => {
                  const isRecommended = beginnerStage === card.stage;
                  return (
                    <button
                      key={card.step}
                      type="button"
                      onClick={() => card.product && setInspectedProduct(card.product)}
                      className={`rounded-lg border p-5 space-y-2.5 text-left transition-colors cursor-pointer ${
                        isRecommended
                          ? 'border-[#E5A93C] bg-[#141A24]'
                          : 'border-[#1F2937] bg-[#11161F] hover:border-[#334155]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                        <span className="text-[#E5A93C]">{card.price}</span>
                        {isRecommended && (
                          <span className="text-[#E5A93C]">Recommended Start</span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                        {card.step}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#94A3B8]">
                        {card.summary}
                      </p>
                      <div className="pt-1 text-xs font-medium text-[#E5A93C]">
                        Open Live Preview &rarr;
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sleek All-in-One Starter Bundle Strip */}
              {bundleConfig.bundleEnabled && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#2B3547] bg-[#11161F] px-6 py-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#E5A93C] tabular-nums">
                      <span>All-in-One Bundle</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatStorePrice(
                          bundleConfig.bundlePriceUsd,
                          bundleConfig.bundleLocalPriceLabel
                        )}
                      </span>
                      <span className="text-[#8B97A8] line-through">$41 USD separate</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#EDF2F7]">
                      {bundleConfig.bundleTitle}
                    </h3>
                    <p className="text-xs text-[#94A3B8]">{bundleConfig.bundleTagline}</p>
                  </div>

                  {bundleConfig.bundleSelarUrl ? (
                    <a
                      href={bundleConfig.bundleSelarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-5 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] whitespace-nowrap shrink-0"
                    >
                      <span>Get Bundle on Selar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddStarterBundleToBag}
                      className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-5 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bundle All 3 Tools</span>
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Section 3: Filterable Beginner Digital Product Catalog */}
            <section className="border-t border-[#1F2937] pt-10 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 overflow-x-auto rounded-lg border border-[#1F2937] bg-[#11161F] p-1">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#E5A93C] text-[#0A0D12]'
                              : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="group"
                    aria-label="Display currency"
                    className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#11161F] p-1"
                  >
                    {(
                      [
                        { id: 'both', label: 'USD + TZS' },
                        { id: 'usd', label: 'USD' },
                        { id: 'tzs', label: 'TZS' },
                      ] as { id: CurrencyDisplay; label: string }[]
                    ).map((opt) => {
                      const active = currencyDisplay === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCurrencyDisplay(opt.id)}
                          className={`px-2.5 py-1.5 text-[11px] font-mono rounded transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#1D2636] text-[#E5A93C]'
                              : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative w-full lg:w-[290px]">
                  <Search
                    className="absolute left-3 top-2.5 h-4 w-4 text-[#8B97A8]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by tool, course, or keyword..."
                    className="w-full rounded-md border border-[#1F2937] bg-[#11161F] pl-9 pr-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                  />
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-10 text-center space-y-3">
                  <p className="text-sm text-[#8B97A8]">
                    {category === 'All'
                      ? 'No products match your search query.'
                      : `No ${category} available yet. Join our early access waitlist below to be notified first.`}
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('All');
                        setSearchQuery('');
                      }}
                      className="rounded border border-[#2B3547] bg-[#161D29] px-4 py-2 text-xs font-medium text-[#EDF2F7] cursor-pointer"
                    >
                      View All Products
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="flex flex-col rounded-lg border border-[#1F2937] bg-[#11161F] overflow-hidden transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedProduct(product)}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0F15] text-left cursor-pointer group border-b border-[#1F2937]"
                      >
                        <LiveCardFrame
                          url={product.liveDemoUrl}
                          title={product.title}
                          fallbackImage={product.imageUrl}
                          sandboxType={product.sandboxType}
                        />
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#8B97A8]">
                            <span>
                              {product.category} · {product.version}
                            </span>
                            <span className="font-mono font-semibold text-[#E5A93C] tabular-nums">
                              {formatStorePrice(product.basePrice, product.localPriceLabel)}
                            </span>
                          </div>
                          <h2 className="mt-1.5 font-display text-base font-semibold text-[#EDF2F7]">
                            {product.title}
                          </h2>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                            {product.tagline}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5 border-t border-[#1F2937] pt-4">
                          <button
                            type="button"
                            onClick={() => setInspectedProduct(product)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded border border-[#2B3547] bg-[#0E131B] px-3 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#E5A93C]/60 hover:text-[#EDF2F7] whitespace-nowrap cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Live Preview</span>
                          </button>
                          {product.selarUrl ? (
                            <a
                              href={product.selarUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded bg-[#E5A93C] px-3 py-2 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] whitespace-nowrap"
                            >
                              <span>Buy on Selar</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddToBag(product.id, 'personal')}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded bg-[#E5A93C] px-3 py-2 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] whitespace-nowrap cursor-pointer"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add to Bag</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Section 4: Compact Closing Band (Buyer Wins + Upcoming Course Waitlist) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-[#1F2937] pt-10 items-start">
              {/* Left 7 cols: Buyer Wins & Storefront Proof */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#EDF2F7]">
                      Built &amp; Tested in the Real World
                    </h2>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Real milestones and early buyer feedback from BiasharaBase users.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('licenses')}
                    className="text-xs font-medium text-[#E5A93C] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    How Access Works
                  </button>
                </div>

                {publishedTestimonials.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {publishedTestimonials.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4 space-y-2.5"
                      >
                        <div className="text-[11px] font-mono text-[#E5A93C]">
                          {item.productTitle}
                          {item.resultMetric ? ` · ${item.resultMetric}` : ''}
                        </div>
                        <p className="text-xs leading-relaxed text-[#CBD5E1]">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                        <div className="text-[11px] text-[#8B97A8]">
                          {item.authorName} · {item.roleOrLocation}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4 space-y-1">
                      <div className="font-mono text-lg font-semibold text-[#E5A93C] tabular-nums">
                        {Math.max(1, totalVerifiedSales)}+
                      </div>
                      <div className="text-xs font-medium text-[#EDF2F7]">
                        Verified Selar Sale
                      </div>
                      <p className="text-[11px] text-[#8B97A8]">
                        The Quiet Sales Engine live &amp; actively fulfilling.
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4 space-y-1">
                      <div className="font-mono text-lg font-semibold text-[#EDF2F7] tabular-nums">
                        {activeProducts.length} Live Apps
                      </div>
                      <div className="text-xs font-medium text-[#EDF2F7]">
                        Try Before Buying
                      </div>
                      <p className="text-[11px] text-[#8B97A8]">
                        Hosted demos run directly in your browser.
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-4 space-y-1">
                      <div className="font-mono text-lg font-semibold text-[#EDF2F7]">
                        USD + TZS
                      </div>
                      <div className="text-xs font-medium text-[#EDF2F7]">
                        Instant Automation
                      </div>
                      <p className="text-[11px] text-[#8B97A8]">
                        Selar + Make delivers access in seconds.
                      </p>
                    </div>
                  </div>
                )}

                <p className="text-xs text-[#8B97A8]">
                  Questions before buying?{' '}
                  <a
                    href={`mailto:${ADMIN_EMAIL}?subject=Question%20about%20BiasharaBase`}
                    className="text-[#E5A93C] hover:underline"
                  >
                    Email {ADMIN_EMAIL}
                  </a>
                </p>
              </div>

              {/* Right 5 cols: Upcoming Courses & Launch Kits Waitlist */}
              <form
                onSubmit={(e) => void handleJoinWaitlist(e)}
                className="lg:col-span-5 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3"
              >
                <div>
                  <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                    Early Access: Courses &amp; Launch Kits
                  </h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Get notified when our beginner digital business courses and kits open.
                  </p>
                </div>

                {waitlistState === 'joined' ? (
                  <div className="rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>You are on the list. We will email you on launch day.</span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        maxLength={80}
                        value={waitlistName}
                        onChange={(e) => setWaitlistName(e.target.value)}
                        placeholder="First name"
                        className="rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                      />
                      <select
                        aria-label="Waitlist topic interest"
                        value={waitlistInterest}
                        onChange={(e) =>
                          setWaitlistInterest(e.target.value as WaitlistInterest)
                        }
                        className="rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-2 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                      >
                        <option value="Courses">Courses</option>
                        <option value="Launch Kits">Launch Kits</option>
                        <option value="Both">Courses &amp; Kits</option>
                      </select>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="email"
                        maxLength={160}
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                        placeholder="Your email address"
                        className="flex-1 rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={waitlistState === 'submitting'}
                        className="rounded bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] whitespace-nowrap cursor-pointer disabled:opacity-60"
                      >
                        {waitlistState === 'submitting' ? 'Saving...' : 'Join Waitlist'}
                      </button>
                    </div>

                    {waitlistError && (
                      <p className="text-[11px] text-rose-400">{waitlistError}</p>
                    )}
                  </>
                )}
              </form>
            </section>
          </div>
        )}

        {activeView === 'sandboxes' && sandboxProduct && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 rounded-lg border border-[#1F2937] bg-[#11161F] divide-y divide-[#1F2937]">
              <div className="px-4 py-3.5">
                <h1 className="font-display text-base font-semibold text-[#EDF2F7]">
                  BiasharaBase Live Previews
                </h1>
                <p className="mt-0.5 text-xs text-[#8B97A8]">
                  Test every tool interactively before buying.
                </p>
              </div>
              {activeProducts.map((prod) => {
                const active = prod.id === sandboxProduct.id;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setActiveSandboxProductId(prod.id)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#171E29]' : 'hover:bg-[#141A24]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold truncate ${
                          active ? 'text-[#E5A93C]' : 'text-[#EDF2F7]'
                        }`}
                      >
                        {prod.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#8B97A8] truncate">
                        {prod.category} · {prod.stack}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#EDF2F7] tabular-nums shrink-0">
                      ${prod.basePrice}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#1F2937] bg-[#11161F] px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#EDF2F7]">
                    {sandboxProduct.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{sandboxProduct.tagline}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setInspectedProduct(sandboxProduct)}
                    className="rounded border border-[#2B3547] bg-[#0B0F15] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer whitespace-nowrap"
                  >
                    Product Details
                  </button>
                  {sandboxProduct.selarUrl ? (
                    <a
                      href={sandboxProduct.selarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] whitespace-nowrap"
                    >
                      <span>Buy on Selar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddToBag(sandboxProduct.id, 'personal')}
                      className="rounded bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer whitespace-nowrap"
                    >
                      Add to Bag · ${sandboxProduct.basePrice}
                    </button>
                  )}
                </div>
              </div>

              <div className="min-h-[520px]">
                <LiveSandboxStage
                  sandboxType={sandboxProduct.sandboxType}
                  productTitle={sandboxProduct.title}
                  liveDemoUrl={sandboxProduct.liveDemoUrl}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'licenses' && (
          <LicenseLookup
            orders={orders}
            products={activeProducts}
            bundleConfig={bundleConfig}
            onInspectProduct={(prod) => setInspectedProduct(prod)}
          />
        )}

        {activeView === 'studio' && (
          <SellerStudio
            products={products}
            orders={orders}
            bundleConfig={bundleConfig}
            testimonials={testimonials}
            waitlist={waitlist}
            user={user}
            isAdmin={isAdmin}
            cloudSynced={cloudSynced}
            authNotice={authNotice}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onSeedCatalog={async () => {
              if (!user) return;
              await seedProductsToCloud(INITIAL_PRODUCTS, user.uid);
            }}
            onPublishProduct={async (newProd) => {
              if (!user) return;
              await publishProductToCloud(newProd, user.uid);
            }}
            onUpdateProductFull={async (updatedProd) => {
              if (!user) return;
              await updateProductFullInCloud(updatedProd, user.uid);
            }}
            onUpdatePrice={async (productId, nextBasePrice) => {
              await updateProductPriceInCloud(productId, nextBasePrice);
            }}
            onToggleArchive={async (productId) => {
              const target = products.find((p) => p.id === productId);
              if (!target) return;
              await toggleProductArchiveInCloud(productId, !target.archived);
            }}
            onSaveBundleConfig={async (config) => {
              if (!user) return;
              await saveBundleConfigToCloud(config, user.uid);
            }}
            onAddTestimonial={async (item) => {
              if (!user) return;
              await publishTestimonialToCloud(item, user.uid);
            }}
            onToggleTestimonial={async (item) => {
              await toggleTestimonialPublishedInCloud(item);
            }}
            onDeleteTestimonial={async (id) => {
              await deleteTestimonialFromCloud(id);
            }}
            onDeleteWaitlistEntry={async (id) => {
              await deleteWaitlistEntry(id);
            }}
            onPreviewProduct={(prod) => setInspectedProduct(prod)}
            onOpenOfferFinder={() => setShowStandaloneOfferFinder(true)}
            onBackToStore={() => setActiveView('storefront')}
          />
        )}
      </main>

      <footer className="border-t border-[#1F2937] bg-[#0A0D12]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[#8B97A8]">
          <span>BiasharaBase · Web Apps, Courses &amp; Launch Kits for Beginners</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="hover:text-[#EDF2F7] cursor-pointer"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => setActiveView('sandboxes')}
              className="hover:text-[#EDF2F7] cursor-pointer"
            >
              Live Previews
            </button>
            <button
              type="button"
              onClick={() => setActiveView('licenses')}
              className="hover:text-[#EDF2F7] cursor-pointer"
            >
              How Access Works
            </button>
            <button
              type="button"
              onClick={() => setActiveView('studio')}
              className="text-[#64748B] hover:text-[#CBD5E1] cursor-pointer"
            >
              {isAdmin ? 'Creator Studio' : 'Creator Login'}
            </button>
          </div>
        </div>
      </footer>

      {inspectedProduct && (
        <ProductInspectorModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
          onAddToBag={handleAddToBag}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        onChangeTier={handleChangeCartTier}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
        onOpenStorefront={() => setActiveView('storefront')}
      />
    </div>
  );
}
