import { useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { LICENSE_TIERS, getTierPrice } from '../data/catalog';
import { LicenseTierId, WebAppProduct } from '../types/store';
import { LiveSandboxStage } from './LiveSandboxStage';

interface ProductInspectorModalProps {
  product: WebAppProduct;
  onClose: () => void;
  onAddToBag: (productId: string, tier: LicenseTierId) => void;
}

export function ProductInspectorModal({
  product,
  onClose,
  onAddToBag,
}: ProductInspectorModalProps) {
  const [selectedTier, setSelectedTier] = useState<LicenseTierId>('personal');
  const price = getTierPrice(product.basePrice, selectedTier);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-xs"
    >
      <div className="relative flex flex-col lg:flex-row w-full max-w-[1160px] max-h-[90vh] overflow-hidden rounded-lg border border-[#1F2937] bg-[#11161F]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded border border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1] transition-colors hover:border-[#E5A93C] hover:text-[#EDF2F7] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left 60%: Interactive Live Sandbox or Hosted App URL */}
        <div className="w-full lg:w-[60%] border-b lg:border-b-0 lg:border-r border-[#1F2937] p-4 overflow-y-auto bg-[#0A0D12]">
          <LiveSandboxStage
            sandboxType={product.sandboxType}
            productTitle={product.title}
            liveDemoUrl={product.liveDemoUrl}
          />
        </div>

        {/* Right 40%: Contiguous Purchase Module */}
        <div className="w-full lg:w-[40%] p-6 overflow-y-auto flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-xs text-[#8B97A8]">
                <span>{product.category}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="font-mono">{product.version}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{product.stack}</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#EDF2F7] pr-8">
                {product.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                {product.description}
              </p>
            </div>

            {/* Pricing / License Section */}
            {product.selarUrl ? (
              <div className="rounded border border-[#1F2937] bg-[#0B0F15] p-4 space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#CBD5E1]">
                    Selar Checkout Price
                  </span>
                  <span className="font-mono text-base font-semibold text-[#E5A93C] tabular-nums">
                    ${product.basePrice} USD
                  </span>
                </div>
                {product.localPriceLabel && (
                  <div className="flex items-center justify-between text-[11px] text-[#8B97A8]">
                    <span>Local currency equivalent</span>
                    <span className="font-mono tabular-nums">{product.localPriceLabel}</span>
                  </div>
                )}
                <p className="pt-1 text-[11px] text-[#8B97A8]">
                  Fulfilled automatically via Selar &amp; Make upon payment confirmation.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#CBD5E1]">
                  Select Commercial License
                </div>
                <div className="space-y-2">
                  {(['personal', 'studio', 'extended'] as LicenseTierId[]).map((tierId) => {
                    const meta = LICENSE_TIERS[tierId];
                    const tierPrice = getTierPrice(product.basePrice, tierId);
                    const active = selectedTier === tierId;
                    return (
                      <button
                        key={tierId}
                        type="button"
                        onClick={() => setSelectedTier(tierId)}
                        className={`w-full flex items-center justify-between gap-3 rounded border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#E5A93C] bg-[#E5A93C]/10'
                            : 'border-[#1F2937] bg-[#0B0F15] hover:border-[#334155]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#EDF2F7]">
                            {meta.name} License
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#8B97A8]">
                            {meta.scope}
                          </div>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#E5A93C] tabular-nums shrink-0">
                          ${tierPrice}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Concrete Deliverables */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-medium text-[#CBD5E1]">
                Included Deliverables
              </div>
              <ul className="space-y-1.5">
                {product.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[#94A3B8]">
                    <Check
                      className="h-3.5 w-3.5 mt-0.5 text-[#E5A93C] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-[#1F2937] pt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-[#8B97A8]">One-time purchase</div>
              <div className="font-mono text-2xl font-semibold text-[#EDF2F7] tabular-nums">
                ${product.selarUrl ? product.basePrice : price}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {product.selarUrl ? (
                <a
                  href={product.selarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E5A93C] px-5 py-2.5 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] whitespace-nowrap"
                >
                  <span>Buy on Selar · ${product.basePrice}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product.id, selectedTier);
                    onClose();
                  }}
                  className="rounded-md bg-[#E5A93C] px-4 py-2.5 text-xs font-semibold text-[#0A0D12] transition-colors hover:bg-[#F3C15A] whitespace-nowrap cursor-pointer"
                >
                  Add to Bag · ${price}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
