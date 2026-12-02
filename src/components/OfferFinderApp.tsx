import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Trash2,
} from 'lucide-react';

type StrengthKey =
  | 'sales'
  | 'design'
  | 'automation'
  | 'teaching'
  | 'operations'
  | 'content';

type BuyerKey = 'local-shops' | 'creators' | 'freelancers' | 'beginners';
type BuildWindow = 'weekend' | 'one-week' | 'two-weeks';
type OfferFormat = 'Web App' | 'Mini-Course' | 'Launch Kit';

interface GeneratedOffer {
  id: string;
  format: OfferFormat;
  title: string;
  promise: string;
  buyerTrigger: string;
  usdPrice: number;
  tzsPrice: string;
  deliverables: string[];
  launchSteps: string[];
  selarCopy: string;
}

interface SavedOffer extends GeneratedOffer {
  savedAt: string;
  customAudience: string;
}

const STORAGE_SHORTLIST_KEY = 'biasharabase_offer_finder_shortlist_v1';

const STRENGTHS: { id: StrengthKey; label: string; problemFocus: string }[] = [
  {
    id: 'sales',
    label: 'Sales & Closing DMs',
    problemFocus: 'turning casual inquiries and WhatsApp chats into paid orders',
  },
  {
    id: 'design',
    label: 'Design & Branding',
    problemFocus: 'looking trustworthy online quickly without hiring a costly agency',
  },
  {
    id: 'automation',
    label: 'Tech & Automations',
    problemFocus: 'connecting checkout links and instant digital delivery cleanly',
  },
  {
    id: 'teaching',
    label: 'Teaching & Coaching',
    problemFocus: 'turning scattered skills into a clear step-by-step client result',
  },
  {
    id: 'operations',
    label: 'Planning & Trackers',
    problemFocus: 'organizing orders, income, and follow-ups in one calm place',
  },
  {
    id: 'content',
    label: 'Content & Marketing',
    problemFocus: 'writing daily posts and offer hooks that bring buyers to checkout',
  },
];

const BUYERS: { id: BuyerKey; label: string; context: string }[] = [
  { id: 'local-shops', label: 'Local Business Owners', context: 'salons, boutiques, food vendors, and service shops' },
  { id: 'creators', label: 'Creators & Coaches', context: 'educators, consultants, and niche content creators' },
  { id: 'freelancers', label: 'Freelancers & Solo Pros', context: 'designers, editors, developers, and marketers' },
  { id: 'beginners', label: 'First-Time Sellers', context: 'people launching their very first online digital product' },
];

const WINDOWS: { id: BuildWindow; label: string; note: string }[] = [
  { id: 'weekend', label: 'Weekend (2–3 days)', note: 'Fast single-purpose tool or starter kit' },
  { id: 'one-week', label: '1 Week', note: 'Complete guided offer with walkthrough' },
  { id: 'two-weeks', label: '2 Weeks', note: 'Full multi-step system or workshop' },
];

function buildOffers(
  strength: StrengthKey,
  buyer: BuyerKey,
  windowChoice: BuildWindow,
  nicheNote: string
): GeneratedOffer[] {
  const s = STRENGTHS.find((item) => item.id === strength) ?? STRENGTHS[0];
  const b = BUYERS.find((item) => item.id === buyer) ?? BUYERS[0];
  const audienceLabel = nicheNote.trim() || b.label;

  const catalogByStrength: Record<
    StrengthKey,
    { webApp: string; miniCourse: string; launchKit: string }
  > = {
    sales: {
      webApp: `${audienceLabel} DM-to-Order Follow-Up App`,
      miniCourse: `Calm WhatsApp & DM Closing Mini-Course for ${audienceLabel}`,
      launchKit: `${audienceLabel} 14-Day Sales Scripts & Offer Kit`,
    },
    design: {
      webApp: `${audienceLabel} Instant Offer Card & Bio Builder`,
      miniCourse: `Clean Visual Trust Workshop for ${audienceLabel}`,
      launchKit: `${audienceLabel} Storefront Lookbook & Launch Kit`,
    },
    automation: {
      webApp: `${audienceLabel} Order & Auto-Delivery Tracker`,
      miniCourse: `Selar + Automated Delivery Setup for ${audienceLabel}`,
      launchKit: `${audienceLabel} Zero-Manual Checkout Launch Kit`,
    },
    teaching: {
      webApp: `${audienceLabel} Client Milestone & Lesson Tracker`,
      miniCourse: `Record & Sell Your First Workshop for ${audienceLabel}`,
      launchKit: `${audienceLabel} Curriculum & Cohort Launch Kit`,
    },
    operations: {
      webApp: `${audienceLabel} Daily Profit & Stock Calculator`,
      miniCourse: `1-Hour Business Cashflow Control for ${audienceLabel}`,
      launchKit: `${audienceLabel} Weekly Ops & Pricing Kit`,
    },
    content: {
      webApp: `${audienceLabel} Offer Hook & Post Planner App`,
      miniCourse: `30-Minute Content That Converts for ${audienceLabel}`,
      launchKit: `${audienceLabel} 30-Day Launch Content Kit`,
    },
  };

  const titles = catalogByStrength[strength];
  const paceLabel =
    windowChoice === 'weekend'
      ? 'Build MVP in 48 hours'
      : windowChoice === 'one-week'
        ? 'Build & polish in 5 days'
        : 'Build full flagship flow in 10 days';

  const specs: {
    format: OfferFormat;
    title: string;
    usdPrice: number;
    tzsPrice: string;
    deliverables: string[];
    buyerTrigger: string;
  }[] = [
    {
      format: 'Launch Kit',
      title: titles.launchKit,
      usdPrice: 7,
      tzsPrice: 'TZS 15,000',
      buyerTrigger: 'Low impulse price—easy first yes from buyers who want ready-to-use templates and structure.',
      deliverables: [
        'Ready-to-customize offer structure & buyer copy prompts',
        'USD & TZS pricing calculator worksheet',
        'Step-by-step Selar checkout launch checklist',
      ],
    },
    {
      format: 'Web App',
      title: titles.webApp,
      usdPrice: 12,
      tzsPrice: 'TZS 30,000',
      buyerTrigger: 'High perceived value because buyers can test a live browser preview before purchasing.',
      deliverables: [
        'Hosted interactive browser web tool (desktop & mobile)',
        'Local browser save + exportable summary output',
        'Instant post-purchase link delivery via Selar',
      ],
    },
    {
      format: 'Mini-Course',
      title: titles.miniCourse,
      usdPrice: 15,
      tzsPrice: 'TZS 38,000',
      buyerTrigger: 'Ideal when buyers want to watch you walk through every click in 45–60 minutes.',
      deliverables: [
        '3 short, practical screen-recorded action lessons',
        'Interactive implementation checklist & milestones',
        'Real workflow walkthrough from setup to first sale',
      ],
    },
  ];

  return specs.map((spec) => {
    const promise = `Helps ${audienceLabel.toLowerCase()} get consistent results with ${s.problemFocus}—without complex tools or guesswork.`;
    const selarCopy = [
      `${spec.title}`,
      ``,
      `${promise}`,
      ``,
      `Who this is for: ${audienceLabel} (${b.context}).`,
      `Format: ${spec.format}`,
      `Starter Price: $${spec.usdPrice} USD (${spec.tzsPrice})`,
      ``,
      `What you get immediately after checkout:`,
      ...spec.deliverables.map((d) => `- ${d}`),
    ].join('\n');

    return {
      id: `${strength}-${buyer}-${spec.format}`,
      format: spec.format,
      title: spec.title,
      promise,
      buyerTrigger: spec.buyerTrigger,
      usdPrice: spec.usdPrice,
      tzsPrice: spec.tzsPrice,
      deliverables: spec.deliverables,
      launchSteps: [
        `Day 1–2: ${paceLabel} focused on one clear outcome.`,
        `Day 3–4: Test demand with 5–10 real ${audienceLabel.toLowerCase()} using Product Idea Validator Kit.`,
        `Day 5–7: Publish Selar checkout at $${spec.usdPrice} (${spec.tzsPrice}) and share your live preview.`,
      ],
      selarCopy,
    };
  });
}

interface OfferFinderAppProps {
  onBackToStore?: () => void;
}

export function OfferFinderApp({ onBackToStore }: OfferFinderAppProps) {
  const [strength, setStrength] = useState<StrengthKey>('sales');
  const [buyer, setBuyer] = useState<BuyerKey>('local-shops');
  const [buildWindow, setBuildWindow] = useState<BuildWindow>('weekend');
  const [nicheNote, setNicheNote] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<OfferFormat>('Web App');

  const [customTitle, setCustomTitle] = useState('');
  const [customUsd, setCustomUsd] = useState('');
  const [customTzs, setCustomTzs] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shortlist, setShortlist] = useState<SavedOffer[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SHORTLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedOffer[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHORTLIST_KEY, JSON.stringify(shortlist));
    } catch {
      // Ignore storage write error
    }
  }, [shortlist]);

  const generatedOffers = useMemo(
    () => buildOffers(strength, buyer, buildWindow, nicheNote),
    [strength, buyer, buildWindow, nicheNote]
  );

  const activeOffer =
    generatedOffers.find((o) => o.format === selectedFormat) ?? generatedOffers[0];

  const finalTitle = customTitle.trim() || activeOffer.title;
  const finalUsd = Number(customUsd) > 0 ? Number(customUsd) : activeOffer.usdPrice;
  const finalTzs = customTzs.trim() || activeOffer.tzsPrice;
  const tenSaleGoal = finalUsd * 10;

  const finalSelarCopy = [
    finalTitle,
    '',
    activeOffer.promise,
    '',
    `Format: ${activeOffer.format}`,
    `Price: $${finalUsd} USD (${finalTzs})`,
    '',
    'What is included:',
    ...activeOffer.deliverables.map((d) => `- ${d}`),
  ].join('\n');

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSaveOffer = () => {
    const entry: SavedOffer = {
      ...activeOffer,
      id: `saved-${Date.now()}`,
      title: finalTitle,
      usdPrice: finalUsd,
      tzsPrice: finalTzs,
      selarCopy: finalSelarCopy,
      savedAt: new Date().toLocaleDateString(),
      customAudience: nicheNote.trim() || BUYERS.find((b) => b.id === buyer)?.label || 'Beginners',
    };
    setShortlist((prev) => [entry, ...prev].slice(0, 12));
  };

  const handleDownloadBrief = () => {
    const content = [
      `BIASHARABASE — NICHE & FIRST OFFER BLUEPRINT`,
      `============================================`,
      `Product Title: ${finalTitle}`,
      `Format: ${activeOffer.format}`,
      `Starter Price: $${finalUsd} USD (${finalTzs})`,
      `First 10 Sales Goal: $${tenSaleGoal} USD`,
      ``,
      `PROMISE`,
      activeOffer.promise,
      ``,
      `WHY BUYERS SAY YES`,
      activeOffer.buyerTrigger,
      ``,
      `DELIVERABLES`,
      ...activeOffer.deliverables.map((d) => `- ${d}`),
      ``,
      `LAUNCH ROADMAP`,
      ...activeOffer.launchSteps.map((s) => `- ${s}`),
      ``,
      `SELAR LISTING COPY`,
      finalSelarCopy,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'first-offer-blueprint.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#EDF2F7]">
      <header className="border-b border-[#1F2937] bg-[#0B0F15]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <div className="space-y-0.5">
            <div className="font-mono text-xs text-[#E5A93C]">
              BiasharaBase · Step 0 Standalone Tool
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#EDF2F7]">
              Niche &amp; First Offer Finder
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#11161F] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Storefront</span>
              </button>
            )}
            <a
              href="https://product-idea-validator-kit.blessedkapuya.workers.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A]"
            >
              <span>Next: Step 1 Idea Validator</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 space-y-8">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Builder Controls */}
          <div className="lg:col-span-5 rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                1. Choose What You Can Help With
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Pick the everyday skill people already ask you about.
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STRENGTHS.map((item) => {
                  const active = strength === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setStrength(item.id);
                        setCustomTitle('');
                      }}
                      className={`rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E5A93C] bg-[#E5A93C]/12 text-[#E5A93C]'
                          : 'border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1] hover:border-[#475569]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#1F2937] pt-4">
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                2. Who Will Buy This First?
              </h2>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BUYERS.map((item) => {
                  const active = buyer === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setBuyer(item.id);
                        setCustomTitle('');
                      }}
                      className={`rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E5A93C] bg-[#E5A93C]/12 text-[#E5A93C]'
                          : 'border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1] hover:border-[#475569]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <label className="mt-3 block space-y-1">
                <span className="text-[11px] text-[#8B97A8]">
                  Optional: Specific niche (e.g. Salon Owners, Tailors, Coaches)
                </span>
                <input
                  type="text"
                  value={nicheNote}
                  onChange={(e) => setNicheNote(e.target.value)}
                  maxLength={48}
                  placeholder="Leave blank for general buyer group"
                  className="w-full rounded-md border border-[#2B3547] bg-[#0B0F15] px-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                />
              </label>
            </div>

            <div className="border-t border-[#1F2937] pt-4">
              <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
                3. Your Build Time
              </h2>
              <div className="mt-2.5 space-y-2">
                {WINDOWS.map((win) => {
                  const active = buildWindow === win.id;
                  return (
                    <button
                      key={win.id}
                      type="button"
                      onClick={() => setBuildWindow(win.id)}
                      className={`w-full rounded-md border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E5A93C] bg-[#E5A93C]/12'
                          : 'border-[#2B3547] bg-[#0B0F15] hover:border-[#475569]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className={active ? 'text-[#E5A93C]' : 'text-[#EDF2F7]'}>
                          {win.label}
                        </span>
                        <span className="text-[11px] text-[#8B97A8]">{win.note}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Offer Blueprint Output */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
                <div>
                  <div className="font-mono text-xs text-[#E5A93C]">
                    3 Recommended Digital Formats (No PDFs)
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-[#EDF2F7]">
                    Pick Your First Offer Format
                  </h2>
                </div>

                <div className="flex items-center gap-1 rounded-md border border-[#2B3547] bg-[#0B0F15] p-1">
                  {generatedOffers.map((item) => {
                    const active = selectedFormat === item.format;
                    return (
                      <button
                        key={item.format}
                        type="button"
                        onClick={() => {
                          setSelectedFormat(item.format);
                          setCustomTitle('');
                          setCustomUsd('');
                          setCustomTzs('');
                        }}
                        className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#E5A93C] text-[#0A0D12]'
                            : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                        }`}
                      >
                        {item.format}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#EDF2F7]">
                      {finalTitle}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#E5A93C] tabular-nums">
                      ${finalUsd} USD · {finalTzs}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {activeOffer.promise}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Why beginners buy it: {activeOffer.buyerTrigger}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-md border border-[#1F2937] bg-[#0B0F15] p-3.5 text-xs">
                  <div>
                    <div className="text-[11px] text-[#8B97A8]">Suggested Price</div>
                    <div className="mt-0.5 font-mono font-semibold text-[#EDF2F7] tabular-nums">
                      ${finalUsd} USD
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#8B97A8]">First 10 Sales Goal</div>
                    <div className="mt-0.5 font-mono font-semibold text-[#E5A93C] tabular-nums">
                      ${tenSaleGoal} USD
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#8B97A8]">Delivery Channel</div>
                    <div className="mt-0.5 font-mono font-semibold text-[#EDF2F7]">
                      Selar + Instant Link
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#1F2937] pt-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#EDF2F7]">
                      What Buyers Receive
                    </div>
                    <ul className="space-y-1.5">
                      {activeOffer.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-[#CBD5E1]"
                        >
                          <Check
                            className="h-3.5 w-3.5 mt-0.5 text-[#E5A93C] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#EDF2F7]">
                      7-Day Action Plan
                    </div>
                    <ul className="space-y-1.5">
                      {activeOffer.launchSteps.map((step) => (
                        <li key={step} className="text-xs leading-relaxed text-[#94A3B8]">
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Customize before saving */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#1F2937] pt-4">
                  <label className="sm:col-span-1 space-y-1">
                    <span className="text-[11px] text-[#8B97A8]">Customize Title</span>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder={activeOffer.title}
                      className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-1.5 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#8B97A8]">Price (USD)</span>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={customUsd}
                      onChange={(e) => setCustomUsd(e.target.value)}
                      placeholder={String(activeOffer.usdPrice)}
                      className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-1.5 text-xs font-mono text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#8B97A8]">TZS Label</span>
                    <input
                      type="text"
                      value={customTzs}
                      onChange={(e) => setCustomTzs(e.target.value)}
                      placeholder={activeOffer.tzsPrice}
                      className="w-full rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-1.5 text-xs font-mono text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1F2937] pt-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleSaveOffer}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer"
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save to Shortlist</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyText('selar', finalSelarCopy)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#0B0F15] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
                    >
                      {copiedId === 'selar' ? (
                        <Check className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedId === 'selar' ? 'Selar Copy Copied' : 'Copy Selar Listing'}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadBrief}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3547] bg-[#0B0F15] px-3.5 py-2 text-xs font-medium text-[#E5A93C] hover:border-[#E5A93C] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Blueprint (.txt)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Saved Shortlist */}
            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-[#EDF2F7]">
                  Saved Offer Shortlist ({shortlist.length})
                </h2>
                <span className="text-[11px] text-[#8B97A8]">
                  Saved locally in your browser
                </span>
              </div>

              {shortlist.length === 0 ? (
                <p className="text-xs text-[#8B97A8]">
                  Save 2–3 offer ideas above so you can compare them and test your favorite inside
                  Product Idea Validator Kit.
                </p>
              ) : (
                <div className="divide-y divide-[#1F2937]">
                  {shortlist.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#EDF2F7] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#8B97A8] font-mono tabular-nums">
                          {item.format} · ${item.usdPrice} USD · {item.tzsPrice} · {item.customAudience}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyText(item.id, item.selarCopy)}
                          className="rounded border border-[#2B3547] bg-[#0B0F15] px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-[#E5A93C] cursor-pointer"
                        >
                          {copiedId === item.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setShortlist((prev) => prev.filter((x) => x.id !== item.id))
                          }
                          aria-label="Remove saved offer"
                          className="rounded border border-[#2B3547] bg-[#0B0F15] p-1.5 text-[#8B97A8] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
