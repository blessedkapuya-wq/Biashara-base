import React, { useState } from 'react';
import { Check, Download, Trash2, X } from 'lucide-react';
import { LICENSE_TIERS, getTierPrice } from '../data/catalog';
import { CartItem, LicenseOrder, LicenseTierId, WebAppProduct } from '../types/store';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: WebAppProduct[];
  onChangeTier: (productId: string, tier: LicenseTierId) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteOrder: (buyerName: string, buyerEmail: string) => LicenseOrder;
  onOpenStorefront: () => void;
}

export function downloadLicenseCertificate(order: LicenseOrder) {
  const payload = {
    issuer: 'BiasharaBase Digital Products',
    orderId: order.id,
    licenseKey: order.licenseKey,
    licensee: {
      name: order.buyerName,
      email: order.buyerEmail,
    },
    issuedAt: order.createdAt,
    coveredProducts: order.items.map((item) => ({
      title: item.productTitle,
      tier: LICENSE_TIERS[item.tier].name,
      rights: LICENSE_TIERS[item.tier].scope,
      priceUsd: item.unitPrice,
    })),
    subtotalUsd: order.subtotal,
    bundleDiscountUsd: order.discountAmount,
    totalPaidUsd: order.totalPaid,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${order.licenseKey}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  onChangeTier,
  onRemoveItem,
  onCompleteOrder,
  onOpenStorefront,
}: CartDrawerProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<LicenseOrder | null>(null);

  if (!isOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
        price: getTierPrice(product.basePrice, item.tier),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.price, 0);
  const qualifiesBundle = resolvedItems.length >= 2;
  const discountAmount = qualifiesBundle ? Math.round(subtotal * 0.2) : 0;
  const total = subtotal - discountAmount;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerEmail.includes('@')) {
      setErrorMsg('Enter your full name and a valid email address for license delivery.');
      return;
    }
    setErrorMsg('');
    const order = onCompleteOrder(buyerName.trim(), buyerEmail.trim());
    setConfirmedOrder(order);
    setBuyerName('');
    setBuyerEmail('');
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-[440px] flex-col border-l border-[#1F2937] bg-[#11161F]">
        <div className="flex items-center justify-between border-b border-[#1F2937] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            {confirmedOrder ? 'License Issued' : `Your Bag (${resolvedItems.length})`}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="rounded border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Order {confirmedOrder.id} Confirmed</span>
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Digital source bundle and license grant issued to{' '}
                  <span className="font-medium text-[#EDF2F7]">
                    {confirmedOrder.buyerEmail}
                  </span>
                  .
                </p>
              </div>

              <div className="rounded border border-[#1F2937] bg-[#0B0F15] p-4 space-y-3">
                <div className="text-[11px] text-[#8B97A8]">Active License Key</div>
                <div className="font-mono text-base font-semibold tracking-wide text-[#E5A93C] select-all">
                  {confirmedOrder.licenseKey}
                </div>
                <div className="border-t border-[#1F2937] pt-3 space-y-1.5 text-xs">
                  {confirmedOrder.items.map((item) => (
                    <div key={`${item.productId}-${item.tier}`} className="flex justify-between">
                      <span className="text-[#CBD5E1]">
                        {item.productTitle} ({LICENSE_TIERS[item.tier].name})
                      </span>
                      <span className="font-mono tabular-nums text-[#EDF2F7]">
                        ${item.unitPrice}
                      </span>
                    </div>
                  ))}
                  {confirmedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>20% Multi-App Bundle</span>
                      <span className="font-mono tabular-nums">
                        -${confirmedOrder.discountAmount}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#1F2937] pt-2 font-semibold text-[#EDF2F7]">
                    <span>Total Paid</span>
                    <span className="font-mono tabular-nums">${confirmedOrder.totalPaid}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => downloadLicenseCertificate(confirmedOrder)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download License Certificate (.json)</span>
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
              <p className="text-sm text-[#8B97A8]">
                Your bag is empty. Add any digital product to preview licensing or test instant checkout.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenStorefront();
                }}
                className="rounded border border-[#2B3547] bg-[#161D29] px-4 py-2 text-xs font-medium text-[#EDF2F7] hover:border-[#E5A93C] cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded border border-[#1F2937] bg-[#0B0F15] px-3.5 py-2.5 text-xs text-[#CBD5E1]">
                {qualifiesBundle
                  ? '20% Multi-Product Bundle discount applied automatically.'
                  : 'Add 1 more product to unlock a 20% bundle discount.'}
              </div>

              <div className="divide-y divide-[#1F2937] border border-[#1F2937] rounded bg-[#0B0F15]">
                {resolvedItems.map((item) => (
                  <div key={item.productId} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold text-[#EDF2F7]">
                          {item.product.title}
                        </div>
                        <div className="text-[11px] text-[#8B97A8]">
                          {item.product.version} · {item.product.category}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId)}
                        aria-label={`Remove ${item.product.title}`}
                        className="text-[#8B97A8] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <select
                        aria-label={`License tier for ${item.product.title}`}
                        value={item.tier}
                        onChange={(e) =>
                          onChangeTier(item.productId, e.target.value as LicenseTierId)
                        }
                        className="rounded border border-[#2B3547] bg-[#11161F] px-2.5 py-1 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
                      >
                        <option value="personal">Personal (1 Project)</option>
                        <option value="studio">Studio (5 Projects)</option>
                        <option value="extended">Extended (Unlimited SaaS)</option>
                      </select>

                      <span className="font-mono text-sm font-semibold text-[#E5A93C] tabular-nums">
                        ${item.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {!confirmedOrder && resolvedItems.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="border-t border-[#1F2937] bg-[#0B0F15] p-5 space-y-3"
          >
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#8B97A8]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Bundle Savings (20%)</span>
                  <span className="font-mono tabular-nums">-${discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-semibold text-[#EDF2F7] pt-1">
                <span>Total</span>
                <span className="font-mono tabular-nums">${total}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Full name or company"
                className="w-full rounded border border-[#2B3547] bg-[#11161F] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
              <input
                type="email"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="Delivery email for license key"
                className="w-full rounded border border-[#2B3547] bg-[#11161F] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full rounded-md bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] cursor-pointer"
            >
              Issue Instant License · ${total}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
