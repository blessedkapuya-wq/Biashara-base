import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  LicenseOrder,
  ProductCategory,
  SandboxEngineType,
  StorefrontBundleConfig,
  TestimonialItem,
  WaitlistEntry,
  WaitlistInterest,
  WebAppProduct,
} from '../types/store';
import { OperationType, db, handleFirestoreError } from './firebase';

// Blueprint-synchronized volumetric limits
export const PRODUCT_LIMITS = {
  idMax: 128,
  titleMin: 2,
  titleMax: 120,
  taglineMin: 4,
  taglineMax: 240,
  descriptionMin: 4,
  descriptionMax: 1200,
  stackMin: 2,
  stackMax: 120,
  versionMin: 1,
  versionMax: 24,
  imageUrlMax: 300,
  localPriceLabelMax: 40,
  urlMax: 300,
  deliverablesMaxCount: 12,
  deliverableItemMax: 200,
  priceMin: 1,
  priceMax: 9999,
} as const;

export const PROOF_LIMITS = {
  authorMax: 80,
  roleMax: 80,
  productMax: 120,
  quoteMax: 400,
  metricMax: 60,
} as const;

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const ALLOWED_CATEGORIES: Exclude<ProductCategory, 'All'>[] = [
  'Web Apps',
  'Courses',
  'Launch Kits',
];
const ALLOWED_SANDBOXES: SandboxEngineType[] = [
  'saas-billing',
  'commerce',
  'kanban',
  'portal',
  'cymatic',
  'docs',
  'course-syllabus',
  'offer-finder',
];

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, PRODUCT_LIMITS.idMax);
  return VALID_ID_REGEX.test(cleaned) ? cleaned : `item-${Date.now()}`;
}

function clampString(val: string, min: number, max: number, fallback: string): string {
  const trimmed = val.trim().slice(0, max);
  return trimmed.length >= min ? trimmed : fallback;
}

export function sanitizeProductForFirestore(
  product: WebAppProduct,
  ownerId: string,
  isNew: boolean
): Record<string, unknown> {
  const safeCategory = ALLOWED_CATEGORIES.includes(product.category)
    ? product.category
    : 'Web Apps';
  const safeSandbox = ALLOWED_SANDBOXES.includes(product.sandboxType)
    ? product.sandboxType
    : 'saas-billing';

  const safeDeliverables = (product.deliverables || [])
    .map((d) => d.trim().slice(0, PRODUCT_LIMITS.deliverableItemMax))
    .filter(Boolean)
    .slice(0, PRODUCT_LIMITS.deliverablesMaxCount);

  if (safeDeliverables.length === 0) {
    safeDeliverables.push('Instant digital access via Selar');
  }

  const payload: Record<string, unknown> = {
    id: sanitizeId(product.id),
    title: clampString(
      product.title,
      PRODUCT_LIMITS.titleMin,
      PRODUCT_LIMITS.titleMax,
      'Digital Product'
    ),
    category: safeCategory,
    tagline: clampString(
      product.tagline,
      PRODUCT_LIMITS.taglineMin,
      PRODUCT_LIMITS.taglineMax,
      'Beginner-friendly digital product'
    ),
    description: clampString(
      product.description || product.tagline,
      PRODUCT_LIMITS.descriptionMin,
      PRODUCT_LIMITS.descriptionMax,
      'Beginner-friendly digital product delivered via Selar.'
    ),
    stack: clampString(
      product.stack,
      PRODUCT_LIMITS.stackMin,
      PRODUCT_LIMITS.stackMax,
      'BiasharaBase · Instant Selar Delivery'
    ),
    version: clampString(
      product.version,
      PRODUCT_LIMITS.versionMin,
      PRODUCT_LIMITS.versionMax,
      'v1.0'
    ),
    imageUrl: clampString(
      product.imageUrl,
      1,
      PRODUCT_LIMITS.imageUrlMax,
      '/src/assets/images/webapp_saas_billing_kit_1795765115499.jpg'
    ),
    basePrice: Math.min(
      PRODUCT_LIMITS.priceMax,
      Math.max(PRODUCT_LIMITS.priceMin, Math.round(Number(product.basePrice) || 10))
    ),
    localPriceLabel: (product.localPriceLabel ?? '')
      .trim()
      .slice(0, PRODUCT_LIMITS.localPriceLabelMax),
    deliverables: safeDeliverables,
    sandboxType: safeSandbox,
    liveDemoUrl: (product.liveDemoUrl ?? '').trim().slice(0, PRODUCT_LIMITS.urlMax),
    selarUrl: (product.selarUrl ?? '').trim().slice(0, PRODUCT_LIMITS.urlMax),
    featured: Boolean(product.featured),
    archived: Boolean(product.archived),
    salesCount: Math.max(0, Math.min(1000000, Math.round(Number(product.salesCount) || 0))),
    ownerId: sanitizeId(ownerId),
    updatedAt: serverTimestamp(),
  };

  if (isNew) {
    payload.createdAt = serverTimestamp();
  }

  return payload;
}

function docToProduct(data: Record<string, unknown>, docId: string): WebAppProduct {
  return {
    id: (data.id as string) || docId,
    title: String(data.title || 'Untitled Product'),
    category: ALLOWED_CATEGORIES.includes(data.category as Exclude<ProductCategory, 'All'>)
      ? (data.category as Exclude<ProductCategory, 'All'>)
      : 'Web Apps',
    tagline: String(data.tagline || ''),
    description: String(data.description || ''),
    stack: String(data.stack || ''),
    version: String(data.version || 'v1.0'),
    imageUrl: String(
      data.imageUrl || '/src/assets/images/webapp_saas_billing_kit_1795765115499.jpg'
    ),
    basePrice: Number(data.basePrice) || 10,
    localPriceLabel: data.localPriceLabel ? String(data.localPriceLabel) : undefined,
    deliverables: Array.isArray(data.deliverables)
      ? data.deliverables.map((x) => String(x))
      : [],
    sandboxType: ALLOWED_SANDBOXES.includes(data.sandboxType as SandboxEngineType)
      ? (data.sandboxType as SandboxEngineType)
      : 'saas-billing',
    liveDemoUrl: data.liveDemoUrl ? String(data.liveDemoUrl) : undefined,
    selarUrl: data.selarUrl ? String(data.selarUrl) : undefined,
    featured: Boolean(data.featured),
    archived: Boolean(data.archived),
    salesCount: Number(data.salesCount) || 0,
    ownerId: data.ownerId ? String(data.ownerId) : undefined,
  };
}

export function subscribeProducts(
  isAdminUser: boolean,
  onData: (products: WebAppProduct[], fromCloud: boolean) => void
): () => void {
  const productsRef = collection(db, 'products');
  const q = isAdminUser
    ? productsRef
    : query(productsRef, where('archived', '==', false));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => docToProduct(d.data() as Record<string, unknown>, d.id))
        .filter((p) => p.id !== 'prod-design-bundle');
      const stepOrder: Record<string, number> = {
        'prod-offer-finder': 0,
        'prod-product-validator': 1,
        'prod-sale-page-studio': 2,
        'prod-quiet-sales-engine': 3,
      };
      items.sort((a, b) => {
        const orderA = stepOrder[a.id] ?? 99;
        const orderB = stepOrder[b.id] ?? 99;
        if (orderA !== orderB) return orderA - orderB;
        return Number(b.featured) - Number(a.featured);
      });
      onData(items, !snapshot.empty);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );
}

export function subscribeOrders(
  userId: string,
  isAdminUser: boolean,
  onData: (orders: LicenseOrder[]) => void
): () => void {
  const ordersRef = collection(db, 'orders');
  const q = isAdminUser
    ? ordersRef
    : query(ordersRef, where('ownerId', '==', userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const rawCreatedAt = data.createdAt;
        const isoCreated =
          rawCreatedAt instanceof Timestamp
            ? rawCreatedAt.toDate().toISOString()
            : typeof rawCreatedAt === 'string'
              ? rawCreatedAt
              : new Date().toISOString();

        return {
          id: String(data.id || d.id),
          ownerId: data.ownerId ? String(data.ownerId) : undefined,
          licenseKey: String(data.licenseKey || ''),
          buyerName: String(data.buyerName || ''),
          buyerEmail: String(data.buyerEmail || ''),
          createdAt: isoCreated,
          items: Array.isArray(data.items)
            ? (data.items as LicenseOrder['items'])
            : [],
          subtotal: Number(data.subtotal) || 0,
          discountAmount: Number(data.discountAmount) || 0,
          totalPaid: Number(data.totalPaid) || 0,
        } satisfies LicenseOrder;
      });

      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}

export async function publishProductToCloud(
  product: WebAppProduct,
  ownerId: string
): Promise<void> {
  const safeId = sanitizeId(product.id);
  const path = `products/${safeId}`;
  try {
    const payload = sanitizeProductForFirestore({ ...product, id: safeId }, ownerId, true);
    await setDoc(doc(db, 'products', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductFullInCloud(
  product: WebAppProduct,
  fallbackOwnerId: string
): Promise<void> {
  const safeId = sanitizeId(product.id);
  const path = `products/${safeId}`;
  try {
    const docRef = doc(db, 'products', safeId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const payload = sanitizeProductForFirestore(
        { ...product, id: safeId },
        fallbackOwnerId,
        true
      );
      await setDoc(docRef, payload);
      return;
    }

    const sanitized = sanitizeProductForFirestore(
      { ...product, id: safeId },
      product.ownerId || fallbackOwnerId,
      false
    );

    await updateDoc(docRef, {
      title: sanitized.title,
      category: sanitized.category,
      tagline: sanitized.tagline,
      description: sanitized.description,
      stack: sanitized.stack,
      version: sanitized.version,
      imageUrl: sanitized.imageUrl,
      basePrice: sanitized.basePrice,
      localPriceLabel: sanitized.localPriceLabel,
      deliverables: sanitized.deliverables,
      sandboxType: sanitized.sandboxType,
      liveDemoUrl: sanitized.liveDemoUrl,
      selarUrl: sanitized.selarUrl,
      featured: sanitized.featured,
      archived: sanitized.archived,
      salesCount: sanitized.salesCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateProductPriceInCloud(
  productId: string,
  nextBasePrice: number
): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `products/${safeId}`;
  const clamped = Math.min(
    PRODUCT_LIMITS.priceMax,
    Math.max(PRODUCT_LIMITS.priceMin, Math.round(nextBasePrice))
  );
  try {
    await updateDoc(doc(db, 'products', safeId), {
      basePrice: clamped,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductArchiveInCloud(
  productId: string,
  nextArchived: boolean
): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `products/${safeId}`;
  try {
    await updateDoc(doc(db, 'products', safeId), {
      archived: nextArchived,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedProductsToCloud(
  products: WebAppProduct[],
  ownerId: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const prod of products) {
      const safeId = sanitizeId(prod.id);
      const payload = sanitizeProductForFirestore({ ...prod, id: safeId }, ownerId, true);
      batch.set(doc(db, 'products', safeId), payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function createOrderInCloud(
  order: LicenseOrder,
  ownerId: string
): Promise<void> {
  const safeId = sanitizeId(order.id);
  const path = `orders/${safeId}`;
  try {
    await setDoc(doc(db, 'orders', safeId), {
      id: safeId,
      ownerId: sanitizeId(ownerId),
      licenseKey: order.licenseKey.slice(0, 48),
      buyerName: clampString(order.buyerName, 1, 120, 'Customer'),
      buyerEmail: clampString(order.buyerEmail, 3, 160, 'customer@example.com'),
      createdAt: serverTimestamp(),
      items: order.items.slice(0, 20),
      subtotal: Math.max(0, Math.min(100000, Math.round(order.subtotal))),
      discountAmount: Math.max(0, Math.min(100000, Math.round(order.discountAmount))),
      totalPaid: Math.max(0, Math.min(100000, Math.round(order.totalPaid))),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Storefront Bundle Config ---

export function subscribeBundleConfig(
  onData: (config: StorefrontBundleConfig | null) => void
): () => void {
  const docRef = doc(db, 'siteConfig', 'storefront');
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      onData({
        id: String(data.id || 'storefront'),
        bundleTitle: String(data.bundleTitle || 'Complete 3-Step Beginner Bundle'),
        bundleTagline: String(data.bundleTagline || ''),
        bundlePriceUsd: Number(data.bundlePriceUsd) || 32,
        bundleLocalPriceLabel: data.bundleLocalPriceLabel
          ? String(data.bundleLocalPriceLabel)
          : undefined,
        bundleSelarUrl: data.bundleSelarUrl ? String(data.bundleSelarUrl) : undefined,
        bundleEnabled: Boolean(data.bundleEnabled),
        ownerId: data.ownerId ? String(data.ownerId) : undefined,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'siteConfig/storefront');
    }
  );
}

export async function saveBundleConfigToCloud(
  config: StorefrontBundleConfig,
  ownerId: string
): Promise<void> {
  const path = 'siteConfig/storefront';
  const docRef = doc(db, 'siteConfig', 'storefront');
  const fields = {
    bundleTitle: clampString(
      config.bundleTitle,
      PRODUCT_LIMITS.titleMin,
      PRODUCT_LIMITS.titleMax,
      'Complete 3-Step Beginner Bundle'
    ),
    bundleTagline: clampString(
      config.bundleTagline,
      PRODUCT_LIMITS.taglineMin,
      PRODUCT_LIMITS.taglineMax,
      'Get all three beginner tools together.'
    ),
    bundlePriceUsd: Math.min(
      PRODUCT_LIMITS.priceMax,
      Math.max(PRODUCT_LIMITS.priceMin, Math.round(Number(config.bundlePriceUsd) || 32))
    ),
    bundleLocalPriceLabel: (config.bundleLocalPriceLabel ?? '')
      .trim()
      .slice(0, PRODUCT_LIMITS.localPriceLabelMax),
    bundleSelarUrl: (config.bundleSelarUrl ?? '').trim().slice(0, PRODUCT_LIMITS.urlMax),
    bundleEnabled: Boolean(config.bundleEnabled),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, fields);
    } else {
      await setDoc(docRef, {
        id: 'storefront',
        ownerId: sanitizeId(ownerId),
        ...fields,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Buyer Wins / Testimonials ---

export function subscribeTestimonials(
  isAdminUser: boolean,
  onData: (items: TestimonialItem[]) => void
): () => void {
  const ref = collection(db, 'testimonials');
  const q = isAdminUser ? ref : query(ref, where('published', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: String(data.id || d.id),
          authorName: String(data.authorName || ''),
          roleOrLocation: String(data.roleOrLocation || ''),
          productTitle: String(data.productTitle || ''),
          quote: String(data.quote || ''),
          resultMetric: data.resultMetric ? String(data.resultMetric) : undefined,
          published: Boolean(data.published),
          ownerId: data.ownerId ? String(data.ownerId) : undefined,
        } satisfies TestimonialItem;
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'testimonials');
    }
  );
}

export async function publishTestimonialToCloud(
  item: TestimonialItem,
  ownerId: string
): Promise<void> {
  const safeId = sanitizeId(item.id);
  const path = `testimonials/${safeId}`;
  try {
    await setDoc(doc(db, 'testimonials', safeId), {
      id: safeId,
      authorName: clampString(item.authorName, 2, PROOF_LIMITS.authorMax, 'Founder'),
      roleOrLocation: clampString(
        item.roleOrLocation,
        2,
        PROOF_LIMITS.roleMax,
        'Verified Buyer'
      ),
      productTitle: clampString(
        item.productTitle,
        2,
        PROOF_LIMITS.productMax,
        'BiasharaBase Tool'
      ),
      quote: clampString(item.quote, 8, PROOF_LIMITS.quoteMax, 'Great beginner tool.'),
      resultMetric: (item.resultMetric ?? '').trim().slice(0, PROOF_LIMITS.metricMax),
      published: Boolean(item.published),
      ownerId: sanitizeId(ownerId),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleTestimonialPublishedInCloud(
  item: TestimonialItem
): Promise<void> {
  const safeId = sanitizeId(item.id);
  const path = `testimonials/${safeId}`;
  try {
    await updateDoc(doc(db, 'testimonials', safeId), {
      authorName: clampString(item.authorName, 2, PROOF_LIMITS.authorMax, 'Founder'),
      roleOrLocation: clampString(
        item.roleOrLocation,
        2,
        PROOF_LIMITS.roleMax,
        'Verified Buyer'
      ),
      productTitle: clampString(
        item.productTitle,
        2,
        PROOF_LIMITS.productMax,
        'BiasharaBase Tool'
      ),
      quote: clampString(item.quote, 8, PROOF_LIMITS.quoteMax, 'Great beginner tool.'),
      resultMetric: (item.resultMetric ?? '').trim().slice(0, PROOF_LIMITS.metricMax),
      published: !item.published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTestimonialFromCloud(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `testimonials/${safeId}`;
  try {
    await deleteDoc(doc(db, 'testimonials', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Upcoming Course & Launch Kit Waitlist ---

export async function submitWaitlistEntry(
  name: string,
  email: string,
  interest: WaitlistInterest
): Promise<void> {
  const safeId = sanitizeId(`wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `waitlist/${safeId}`;
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  const cleanName = clampString(name, 1, 80, 'Creator');

  try {
    await setDoc(doc(db, 'waitlist', safeId), {
      id: safeId,
      name: cleanName,
      email: cleanEmail,
      interest,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeWaitlist(
  isAdminUser: boolean,
  onData: (entries: WaitlistEntry[]) => void
): () => void {
  if (!isAdminUser) {
    onData([]);
    return () => {};
  }

  return onSnapshot(
    collection(db, 'waitlist'),
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const rawCreated = data.createdAt;
        const isoCreated =
          rawCreated instanceof Timestamp
            ? rawCreated.toDate().toISOString()
            : typeof rawCreated === 'string'
              ? rawCreated
              : new Date().toISOString();

        return {
          id: String(data.id || d.id),
          name: String(data.name || ''),
          email: String(data.email || ''),
          interest: (data.interest as WaitlistInterest) || 'Both',
          createdAt: isoCreated,
        } satisfies WaitlistEntry;
      });
      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'waitlist');
    }
  );
}

export async function deleteWaitlistEntry(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `waitlist/${safeId}`;
  try {
    await deleteDoc(doc(db, 'waitlist', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
