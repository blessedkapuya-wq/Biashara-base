import { useState } from 'react';
import { Check, Copy, ExternalLink, Monitor, Plus, Search, Smartphone, Tablet } from 'lucide-react';
import { SandboxEngineType } from '../types/store';
import { ChladniCanvas } from './ChladniCanvas';

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

interface LiveSandboxStageProps {
  sandboxType: SandboxEngineType;
  productTitle: string;
  liveDemoUrl?: string;
}

export function LiveSandboxStage({
  sandboxType,
  productTitle,
  liveDemoUrl,
}: LiveSandboxStageProps) {
  const [viewport, setViewport] = useState<ViewportSize>('desktop');

  const frameWidthClass =
    viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'max-w-[540px]'
        : 'max-w-[340px]';

  return (
    <div className="flex flex-col h-full rounded-lg border border-[#1F2937] bg-[#0E131B]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2937] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs text-[#8B97A8] truncate">
            Live Preview · {productTitle}
          </span>
          {liveDemoUrl && (
            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#E5A93C] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open Live Site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="flex items-center gap-1 rounded bg-[#0A0D12] p-0.5 border border-[#1F2937] shrink-0">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Desktop viewport"
            className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              viewport === 'desktop'
                ? 'bg-[#1D2636] text-[#E5A93C]'
                : 'text-[#8B97A8] hover:text-[#EDF2F7]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            aria-label="Tablet viewport"
            className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              viewport === 'tablet'
                ? 'bg-[#1D2636] text-[#E5A93C]'
                : 'text-[#8B97A8] hover:text-[#EDF2F7]'
            }`}
          >
            <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Mobile viewport"
            className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              viewport === 'mobile'
                ? 'bg-[#1D2636] text-[#E5A93C]'
                : 'text-[#8B97A8] hover:text-[#EDF2F7]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-stretch justify-center p-4 bg-[#07090D] overflow-auto">
        <div
          className={`${frameWidthClass} mx-auto transition-all duration-200 rounded border border-[#1F2937] bg-[#0B0F15] overflow-hidden`}
        >
          {liveDemoUrl ? (
            <div className="flex flex-col h-full min-h-[440px]">
              <div className="flex items-center justify-between gap-2 border-b border-[#1F2937] bg-[#11161F] px-3 py-1.5 text-[11px] font-mono text-[#8B97A8]">
                <span className="truncate">{liveDemoUrl}</span>
                <a
                  href={liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E5A93C] hover:underline whitespace-nowrap shrink-0"
                >
                  Open directly
                </a>
              </div>
              <iframe
                src={liveDemoUrl}
                title={`Live preview of ${productTitle}`}
                className="w-full flex-1 min-h-[420px] bg-white border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
            </div>
          ) : (
            <>
              {sandboxType === 'saas-billing' && <SaasBillingSandbox />}
              {sandboxType === 'commerce' && <CommerceSandbox />}
              {sandboxType === 'kanban' && <KanbanSandbox />}
              {sandboxType === 'portal' && <PortalSandbox />}
              {sandboxType === 'cymatic' && <CymaticPreviewSandbox />}
              {sandboxType === 'docs' && <DocsSandbox />}
              {sandboxType === 'course-syllabus' && <CourseSyllabusSandbox productTitle={productTitle} />}
              {sandboxType === 'offer-finder' && <OfferFinderSandbox />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function SaasBillingSandbox() {
  const [leads, setLeads] = useState(40);
  const [cadence, setCadence] = useState<'calm' | 'sprint'>('calm');
  const closeRate = cadence === 'calm' ? 0.28 : 0.22;
  const closedDeals = Math.round(leads * closeRate);
  const projectedRev = closedDeals * 45;

  return (
    <div className="p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2937] pb-3">
        <div>
          <div className="text-xs text-[#8B97A8]">The Quiet Sales Engine</div>
          <div className="font-display text-base font-semibold text-[#EDF2F7]">
            Quiet Pipeline Forecast
          </div>
        </div>
        <div className="flex items-center gap-1 rounded bg-[#11161F] p-0.5 border border-[#1F2937]">
          {(['calm', 'sprint'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCadence(mode)}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer capitalize ${
                cadence === mode ? 'bg-[#E5A93C] text-[#0A0D12]' : 'text-[#8B97A8]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded border border-[#1F2937] bg-[#11161F] p-3">
          <div className="text-[11px] text-[#8B97A8]">Warm Leads</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[#EDF2F7] tabular-nums">
            {leads}
          </div>
        </div>
        <div className="rounded border border-[#1F2937] bg-[#11161F] p-3">
          <div className="text-[11px] text-[#8B97A8]">Expected Closes</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[#E5A93C] tabular-nums">
            {closedDeals}
          </div>
        </div>
        <div className="rounded border border-[#1F2937] bg-[#11161F] p-3">
          <div className="text-[11px] text-[#8B97A8]">Est. Revenue</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[#EDF2F7] tabular-nums">
            ${projectedRev.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="sandbox-seats" className="text-[#CBD5E1]">
            Monthly Qualified Conversations
          </label>
          <span className="font-mono text-[#E5A93C] tabular-nums">
            {Math.round(closeRate * 100)}% conversion
          </span>
        </div>
        <input
          id="sandbox-seats"
          type="range"
          min={10}
          max={150}
          step={5}
          value={leads}
          onChange={(e) => setLeads(Number(e.target.value))}
          className="precision-slider"
        />
      </div>
    </div>
  );
}

function CommerceSandbox() {
  const [blocks, setBlocks] = useState([
    { id: 'hero', name: 'Hero Offer & CTA Block', price: '$24 USD', enabled: true },
    { id: 'proof', name: 'Customer Proof Strip', price: 'Included', enabled: true },
    { id: 'faq', name: 'Objection & FAQ Accordion', price: 'Included', enabled: false },
  ]);

  const toggleBlock = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b))
    );
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <span className="font-display text-sm font-semibold text-[#EDF2F7]">
          BiasharaBase Page Studio
        </span>
        <span className="font-mono text-xs text-[#E5A93C] tabular-nums">
          {blocks.filter((b) => b.enabled).length} / {blocks.length} Sections Live
        </span>
      </div>

      <div className="space-y-2.5">
        {blocks.map((block) => (
          <div
            key={block.id}
            className="flex items-center justify-between gap-3 rounded border border-[#1F2937] bg-[#11161F] px-3.5 py-2.5"
          >
            <div>
              <div className="text-xs font-medium text-[#EDF2F7]">{block.name}</div>
              <div className="font-mono text-[11px] text-[#8B97A8]">{block.price}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleBlock(block.id)}
              className={`rounded border px-3 py-1 text-xs font-medium cursor-pointer ${
                block.enabled
                  ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                  : 'border-[#2B3547] bg-[#0B0F15] text-[#8B97A8]'
              }`}
            >
              {block.enabled ? 'Active' : 'Hidden'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function KanbanSandbox() {
  const [checks, setChecks] = useState([
    { id: 'VAL-01', title: 'Problem urgency interviews (5/5)', col: 'done' as 'todo' | 'progress' | 'done' },
    { id: 'VAL-02', title: 'Pre-order landing page test', col: 'progress' as 'todo' | 'progress' | 'done' },
    { id: 'VAL-03', title: 'Pricing elasticity check ($7)', col: 'todo' as 'todo' | 'progress' | 'done' },
  ]);

  const cycleColumn = (id: string) => {
    setChecks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next = t.col === 'todo' ? 'progress' : t.col === 'progress' ? 'done' : 'todo';
        return { ...t, col: next };
      })
    );
  };

  const cols: { key: 'todo' | 'progress' | 'done'; label: string }[] = [
    { key: 'todo', label: 'Hypothesis' },
    { key: 'progress', label: 'Testing' },
    { key: 'done', label: 'Validated' },
  ];

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <span className="font-display text-sm font-semibold text-[#EDF2F7]">
          Product Idea Validator Kit
        </span>
        <span className="text-[11px] text-[#8B97A8]">Click any check to advance</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cols.map((c) => {
          const list = checks.filter((t) => t.col === c.key);
          return (
            <div key={c.key} className="rounded border border-[#1F2937] bg-[#11161F] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#CBD5E1]">
                <span>{c.label}</span>
                <span className="font-mono text-[11px] text-[#8B97A8] tabular-nums">
                  {list.length}
                </span>
              </div>
              {list.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => cycleColumn(task.id)}
                  className="w-full rounded border border-[#2B3547] bg-[#0B0F15] p-2.5 text-left transition-colors hover:border-[#E5A93C]/60 cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#E5A93C]">{task.id}</div>
                  <div className="mt-1 text-xs text-[#EDF2F7]">{task.title}</div>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PortalSandbox() {
  const [invoices, setInvoices] = useState([
    { id: 'INV-881', client: 'Northstar Labs', amount: 4200, paid: true },
    { id: 'INV-882', client: 'Northstar Labs', amount: 2850, paid: false },
  ]);

  const togglePaid = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, paid: !inv.paid } : inv))
    );
  };

  const addInvoice = () => {
    const nextNum = 883 + invoices.length - 2;
    setInvoices((prev) => [
      ...prev,
      { id: `INV-${nextNum}`, client: 'BiasharaBase Retainer', amount: 1650, paid: false },
    ]);
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <span className="font-display text-sm font-semibold text-[#EDF2F7]">
          Client Invoice Ledger
        </span>
        <button
          type="button"
          onClick={addInvoice}
          className="inline-flex items-center gap-1 rounded bg-[#E5A93C] px-2.5 py-1 text-xs font-medium text-[#0A0D12] cursor-pointer hover:bg-[#F3C15A]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>New Invoice</span>
        </button>
      </div>

      <div className="divide-y divide-[#1F2937] border border-[#1F2937] rounded bg-[#11161F]">
        {invoices.map((inv) => (
          <div key={inv.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
            <div>
              <div className="font-mono text-[#EDF2F7]">{inv.id}</div>
              <div className="text-[11px] text-[#8B97A8]">{inv.client}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-[#EDF2F7]">
                ${inv.amount.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => togglePaid(inv.id)}
                className={`rounded border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  inv.paid
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {inv.paid ? 'Paid' : 'Mark Paid'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CymaticPreviewSandbox() {
  const [modeN, setModeN] = useState(3);
  const [modeM, setModeM] = useState(5);

  return (
    <div className="p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-xs text-[#CBD5E1]">
          Interactive Mode ({modeN}, {modeM})
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setModeN(2);
              setModeM(4);
            }}
            className="rounded border border-[#2B3547] bg-[#11161F] px-2 py-1 text-[11px] text-[#CBD5E1] cursor-pointer hover:border-[#E5A93C]"
          >
            (2, 4)
          </button>
          <button
            type="button"
            onClick={() => {
              setModeN(3);
              setModeM(5);
            }}
            className="rounded border border-[#2B3547] bg-[#11161F] px-2 py-1 text-[11px] text-[#CBD5E1] cursor-pointer hover:border-[#E5A93C]"
          >
            (3, 5)
          </button>
          <button
            type="button"
            onClick={() => {
              setModeN(5);
              setModeM(7);
            }}
            className="rounded border border-[#2B3547] bg-[#11161F] px-2 py-1 text-[11px] text-[#CBD5E1] cursor-pointer hover:border-[#E5A93C]"
          >
            (5, 7)
          </button>
        </div>
      </div>
      <div className="h-[340px]">
        <ChladniCanvas
          geometry="square"
          modeN={modeN}
          modeM={modeM}
          frequencyHz={396}
          excitation={0.78}
          showHeatmap={false}
          compact
        />
      </div>
    </div>
  );
}

function DocsSandbox() {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const articles = [
    { title: 'Authentication & Webhook Keys', summary: 'Verify signed checkout payloads in Express.' },
    { title: 'License Tier Enforcement', summary: 'Validate seat limits across Personal and Studio tiers.' },
    { title: 'Deploying to Custom Domains', summary: 'Production Vite build and environment config.' },
  ].filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.summary.toLowerCase().includes(query.toLowerCase())
  );

  const snippet = `import { verifyAccess } from '@biasharabase/sdk';\nconst grant = await verifyAccess('BB-8F4A-29C1');`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="p-5 space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8B97A8]" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documentation..."
          className="w-full rounded border border-[#2B3547] bg-[#11161F] pl-9 pr-3 py-2 text-xs text-[#EDF2F7] placeholder:text-[#64748B] focus:border-[#E5A93C] focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        {articles.map((art) => (
          <div key={art.title} className="rounded border border-[#1F2937] bg-[#11161F] p-3">
            <div className="text-xs font-medium text-[#EDF2F7]">{art.title}</div>
            <div className="mt-0.5 text-[11px] text-[#8B97A8]">{art.summary}</div>
          </div>
        ))}
      </div>

      <div className="rounded border border-[#1F2937] bg-[#11161F] p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] text-[#8B97A8]">SDK Quickstart</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-[11px] text-[#E5A93C] cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="font-mono text-[11px] text-[#CBD5E1] overflow-x-auto">{snippet}</pre>
      </div>
    </div>
  );
}

function CourseSyllabusSandbox({ productTitle }: { productTitle: string }) {
  const [activeLesson, setActiveLesson] = useState(0);
  const lessons = [
    {
      title: '01. Picking a Profitable Beginner Offer',
      duration: '14 min',
      notes: 'Choose a focused digital tool or service people already pay for—no guesswork.',
    },
    {
      title: '02. Testing Demand Without Building First',
      duration: '22 min',
      notes: 'Use a simple validation page to confirm real buyer interest before writing code.',
    },
    {
      title: '03. Selar + Make Automated Fulfillment',
      duration: '18 min',
      notes: 'Connect Selar checkout directly to Make so buyers get instant access 24/7.',
    },
  ];

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <span className="font-display text-sm font-semibold text-[#EDF2F7] truncate">
          {productTitle} · Course Curriculum
        </span>
        <span className="font-mono text-xs text-[#E5A93C]">3 Sample Modules</span>
      </div>

      <div className="space-y-2">
        {lessons.map((lesson, idx) => {
          const active = activeLesson === idx;
          return (
            <button
              key={lesson.title}
              type="button"
              onClick={() => setActiveLesson(idx)}
              className={`w-full rounded border p-3 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#E5A93C] bg-[#E5A93C]/10'
                  : 'border-[#1F2937] bg-[#11161F] hover:border-[#334155]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#EDF2F7]">{lesson.title}</span>
                <span className="font-mono text-[11px] text-[#8B97A8] shrink-0">
                  {lesson.duration}
                </span>
              </div>
              {active && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#CBD5E1]">
                  {lesson.notes}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OfferFinderSandbox() {
  const [skill, setSkill] = useState<'Sales' | 'Design' | 'Tech' | 'Teaching'>('Sales');
  const [audience, setAudience] = useState<
    'Local Shops' | 'Creators' | 'Freelancers' | 'Founders'
  >('Creators');
  const [format, setFormat] = useState<'Web App' | 'Mini-Course' | 'Launch Kit'>(
    'Web App'
  );
  const [copied, setCopied] = useState(false);

  const painMap: Record<typeof skill, string> = {
    Sales: 'turning casual inquiries and DMs into consistent paid orders without feeling pushy.',
    Design: 'looking credible online fast without hiring an expensive studio.',
    Tech: 'setting up simple automated delivery and checkout flows without breaking things.',
    Teaching: 'turning messy knowledge into a clear step-by-step system buyers can finish.',
  };

  const titleByCombo: Record<typeof skill, Record<typeof format, string>> = {
    Sales: {
      'Web App': `${audience} Calm Follow-Up & Order Tracker`,
      'Mini-Course': `First 10 Sales System for ${audience}`,
      'Launch Kit': `${audience} Offer Pitch & Closing Kit`,
    },
    Design: {
      'Web App': `${audience} Brand & Offer Preview Studio`,
      'Mini-Course': `Clean Storefront Design Workshop for ${audience}`,
      'Launch Kit': `${audience} Ready-to-Launch Storefront Kit`,
    },
    Tech: {
      'Web App': `${audience} Instant Delivery & Link Hub`,
      'Mini-Course': `Selar + Make Automation Setup for ${audience}`,
      'Launch Kit': `${audience} No-Code Launch Stack Kit`,
    },
    Teaching: {
      'Web App': `${audience} Client Onboarding & Progress App`,
      'Mini-Course': `Weekend Digital Offer Bootcamp for ${audience}`,
      'Launch Kit': `${audience} Workshop & Syllabus Launch Kit`,
    },
  };

  const deliverablesByFormat: Record<typeof format, string[]> = {
    'Web App': [
      'Hosted interactive browser tool ready for mobile & desktop',
      'Live demo link buyers can test before checkout',
      'Automated Selar + Make access delivery',
    ],
    'Mini-Course': [
      '3 focused screen-recorded action lessons (under 60 min total)',
      'Interactive step-by-step launch checklist',
      'Real examples & Selar fulfillment setup walkthrough',
    ],
    'Launch Kit': [
      'Pre-built customizable web layout & section blocks',
      'Plug-and-play pricing & offer copy prompts',
      'Quick-start deployment & Selar checkout guide',
    ],
  };

  const priceLabel =
    format === 'Mini-Course'
      ? '$12 USD · TZS 28,000'
      : format === 'Web App'
        ? '$10 USD · TZS 25,000'
        : '$7 USD · TZS 15,000';

  const offerTitle = titleByCombo[skill][format];
  const buyerPain = `Helps ${audience.toLowerCase()} solve ${painMap[skill]}`;
  const deliverables = deliverablesByFormat[format];

  const handleCopyBrief = () => {
    const brief = [
      `Offer: ${offerTitle}`,
      `Format: ${format}`,
      `Starter Price: ${priceLabel}`,
      `Problem Solved: ${buyerPain}`,
      `Deliverables:\n- ${deliverables.join('\n- ')}`,
    ].join('\n');
    navigator.clipboard?.writeText(brief).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
        <span className="font-display text-sm font-semibold text-[#EDF2F7]">
          Niche &amp; First Offer Finder
        </span>
        <span className="font-mono text-xs text-[#E5A93C]">Step 0 · Interactive Builder</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="space-y-1.5">
          <div className="text-[#8B97A8]">1. Your Strength</div>
          <div className="flex flex-wrap gap-1.5">
            {(['Sales', 'Design', 'Tech', 'Teaching'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSkill(item)}
                className={`rounded border px-2.5 py-1 cursor-pointer ${
                  skill === item
                    ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                    : 'border-[#2B3547] bg-[#11161F] text-[#CBD5E1]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[#8B97A8]">2. Target Buyer</div>
          <div className="flex flex-wrap gap-1.5">
            {(['Creators', 'Local Shops', 'Freelancers', 'Founders'] as const).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setAudience(item)}
                  className={`rounded border px-2.5 py-1 cursor-pointer ${
                    audience === item
                      ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                      : 'border-[#2B3547] bg-[#11161F] text-[#CBD5E1]'
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[#8B97A8]">3. Digital Format</div>
          <div className="flex flex-wrap gap-1.5">
            {(['Web App', 'Mini-Course', 'Launch Kit'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`rounded border px-2.5 py-1 cursor-pointer ${
                  format === item
                    ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                    : 'border-[#2B3547] bg-[#11161F] text-[#CBD5E1]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded border border-[#1F2937] bg-[#11161F] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-[#E5A93C]">
            Generated Beginner Offer
          </span>
          <span className="font-mono text-xs text-[#EDF2F7] tabular-nums">
            {priceLabel}
          </span>
        </div>

        <div>
          <div className="font-display text-base font-semibold text-[#EDF2F7]">
            {offerTitle}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{buyerPain}</p>
        </div>

        <ul className="space-y-1 border-t border-[#1F2937] pt-2.5">
          {deliverables.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[11px] text-[#CBD5E1]">
              <Check
                className="h-3.5 w-3.5 mt-0.5 text-[#E5A93C] shrink-0"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2937] pt-3">
          <span className="text-[11px] text-[#8B97A8]">
            Next: test demand in Step 1 (Idea Validator)
          </span>
          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded border border-[#2B3547] bg-[#0B0F15] px-3 py-1.5 text-xs font-medium text-[#E5A93C] hover:border-[#E5A93C] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Offer Brief Copied' : 'Copy Offer Brief'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}


