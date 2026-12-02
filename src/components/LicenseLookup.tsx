import { Check, ExternalLink, Eye, Mail } from 'lucide-react';
import { ADMIN_EMAIL } from '../lib/firebase';
import {
  LicenseOrder,
  StorefrontBundleConfig,
  WebAppProduct,
} from '../types/store';

interface LicenseLookupProps {
  orders: LicenseOrder[];
  products: WebAppProduct[];
  bundleConfig: StorefrontBundleConfig;
  onInspectProduct: (product: WebAppProduct) => void;
}

const DELIVERY_STEPS = [
  {
    step: '01. Preview Before Paying',
    body: 'Open any web app, course overview, or launch kit in your browser first so you know exactly what you are getting.',
  },
  {
    step: '02. Pay Safely on Selar',
    body: 'Click Buy on Selar and pay in USD or TZS using Mobile Money or card on Selar’s checkout page.',
  },
  {
    step: '03. Instant Browser Access',
    body: 'Right after checkout, Selar and Make.com deliver your personal access link to your confirmation screen and email—nothing to install.',
  },
];

const BUYER_FAQS = [
  {
    q: 'Where do I find my product after paying on Selar?',
    a: 'Your access link opens right on Selar’s confirmation page and is also emailed automatically via our Make.com delivery workflow. Check your Promotions or Spam folder if you do not see it within 2 minutes.',
  },
  {
    q: 'Do I need coding skills or special software?',
    a: 'No. All BiasharaBase tools run directly in Chrome, Safari, or Edge on your phone or laptop.',
  },
  {
    q: 'What if I buy the All-in-One Starter Bundle?',
    a: 'Your single Selar bundle confirmation delivers direct links to every tool included in the bundle so you can move smoothly from Step 1 to Step 3.',
  },
];

export function LicenseLookup({
  orders,
  products,
  bundleConfig,
  onInspectProduct,
}: LicenseLookupProps) {
  return (
    <div className="mx-auto max-w-[1160px] space-y-8 py-2">
      <div className="border-b border-[#1F2937] pb-5">
        <div className="font-mono text-xs text-[#E5A93C]">
          Selar Checkout · Make.com Instant Delivery
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#EDF2F7]">
          How Delivery &amp; Access Works
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#94A3B8]">
          Every BiasharaBase tool, course, and launch kit is delivered automatically after
          Selar checkout so you can start using it immediately in your browser.
        </p>
      </div>

      {/* 3-Step Delivery Walkthrough */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {DELIVERY_STEPS.map((item) => (
          <div
            key={item.step}
            className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-2"
          >
            <h2 className="font-display text-base font-semibold text-[#E5A93C]">
              {item.step}
            </h2>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">{item.body}</p>
          </div>
        ))}
      </section>

      {/* Active Products & Checkout Links */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#EDF2F7]">
            Direct Links to Live Tools &amp; Selar Checkout
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Already know which step you need? Open a live preview or go straight to Selar.
          </p>
        </div>

        <div className="divide-y divide-[#1F2937] rounded-lg border border-[#1F2937] bg-[#11161F]">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0 max-w-xl space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B97A8]">
                  <span>{product.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#E5A93C] tabular-nums">
                    ${product.basePrice} USD
                    {product.localPriceLabel ? ` · ${product.localPriceLabel}` : ''}
                  </span>
                </div>
                <div className="font-display text-sm font-semibold text-[#EDF2F7]">
                  {product.title}
                </div>
                <p className="text-xs text-[#94A3B8]">{product.tagline}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="inline-flex items-center gap-1.5 rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>
                {product.selarUrl && (
                  <a
                    href={product.selarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded bg-[#E5A93C] px-3.5 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A]"
                  >
                    <span>Buy on Selar</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}

          {bundleConfig.bundleEnabled && bundleConfig.bundleSelarUrl && (
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#141A24] px-5 py-4">
              <div className="space-y-1">
                <div className="font-mono text-xs text-[#E5A93C] tabular-nums">
                  All-in-One Bundle · ${bundleConfig.bundlePriceUsd} USD
                  {bundleConfig.bundleLocalPriceLabel
                    ? ` · ${bundleConfig.bundleLocalPriceLabel}`
                    : ''}
                </div>
                <div className="font-display text-sm font-semibold text-[#EDF2F7]">
                  {bundleConfig.bundleTitle}
                </div>
                <p className="text-xs text-[#94A3B8]">{bundleConfig.bundleTagline}</p>
              </div>
              <a
                href={bundleConfig.bundleSelarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] shrink-0"
              >
                <span>Get Bundle on Selar</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Common Questions + Order Support */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            Common Questions After Checkout
          </h2>
          <div className="divide-y divide-[#1F2937]">
            {BUYER_FAQS.map((item) => (
              <div key={item.q} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="text-xs font-semibold text-[#EDF2F7]">{item.q}</div>
                <p className="text-xs leading-relaxed text-[#94A3B8]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            Need Help Finding Your Link?
          </h2>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            If your Selar confirmation email did not arrive or you entered the wrong email at
            checkout, reach out and we will resend your access link.
          </p>
          <a
            href={`mailto:${ADMIN_EMAIL}?subject=BiasharaBase%20Selar%20Order%20Access`}
            className="inline-flex items-center gap-2 rounded-md border border-[#2B3547] bg-[#0B0F15] px-3.5 py-2 text-xs font-medium text-[#E5A93C] hover:border-[#E5A93C]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Email {ADMIN_EMAIL}</span>
          </a>

          {orders.length > 0 && (
            <div className="border-t border-[#1F2937] pt-3 space-y-2">
              <div className="text-[11px] font-mono text-[#8B97A8]">
                Recent Direct Bag Receipts ({orders.length})
              </div>
              {orders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between text-xs text-[#CBD5E1]"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Check className="h-3 w-3 text-[#E5A93C] shrink-0" aria-hidden="true" />
                    <span className="truncate">{order.buyerName}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8B97A8]">
                    ${order.totalPaid}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
