import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { SandboxEngineType } from '../types/store';

interface LiveCardFrameProps {
  url?: string;
  title: string;
  fallbackImage: string;
  sandboxType?: SandboxEngineType;
  interactive?: boolean;
}

const VIRTUAL_WIDTH = 1200;
const VIRTUAL_HEIGHT = 900;

export function LiveCardFrame({
  url,
  title,
  fallbackImage,
  sandboxType,
  interactive = false,
}: LiveCardFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.35);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(w / VIRTUAL_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showCodedOfferFinder = !url && sandboxType === 'offer-finder';

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full aspect-[4/3] overflow-hidden bg-[#0B0F15]"
    >
      {showCodedOfferFinder ? (
        <div
          className="absolute top-0 left-0 bg-[#0A0D12] text-[#EDF2F7] p-12 flex flex-col justify-between pointer-events-none select-none"
          style={{
            width: `${VIRTUAL_WIDTH}px`,
            height: `${VIRTUAL_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <div className="flex items-center justify-between border-b border-[#1F2937] pb-6">
            <div>
              <div className="font-mono text-lg text-[#E5A93C]">
                BiasharaBase · Step 0 Beginner Tool
              </div>
              <div className="mt-2 font-display text-4xl font-semibold text-[#EDF2F7]">
                Niche &amp; First Offer Finder
              </div>
            </div>
            <div className="rounded-md border border-[#E5A93C]/40 bg-[#E5A93C]/10 px-5 py-2.5 font-mono text-xl font-semibold text-[#E5A93C]">
              $5 USD · TZS 10,000
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 my-8">
            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-6 space-y-4">
              <div className="font-mono text-base text-[#8B97A8]">1. Your Strength</div>
              <div className="flex flex-wrap gap-2.5">
                {['Sales', 'Design', 'Tech', 'Teaching'].map((s, idx) => (
                  <span
                    key={s}
                    className={`rounded border px-4 py-2 text-lg font-medium ${
                      idx === 0
                        ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                        : 'border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1]'
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-6 space-y-4">
              <div className="font-mono text-base text-[#8B97A8]">2. Target Buyer</div>
              <div className="flex flex-wrap gap-2.5">
                {['Creators', 'Local Shops', 'Freelancers', 'Founders'].map((a, idx) => (
                  <span
                    key={a}
                    className={`rounded border px-4 py-2 text-lg font-medium ${
                      idx === 0
                        ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                        : 'border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1]'
                    }`}
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#1F2937] bg-[#11161F] p-6 space-y-4">
              <div className="font-mono text-base text-[#8B97A8]">3. Digital Format</div>
              <div className="flex flex-wrap gap-2.5">
                {['Web App', 'Mini-Course', 'Launch Kit'].map((f, idx) => (
                  <span
                    key={f}
                    className={`rounded border px-4 py-2 text-lg font-medium ${
                      idx === 0
                        ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                        : 'border-[#2B3547] bg-[#0B0F15] text-[#CBD5E1]'
                    }`}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#2B3547] bg-[#11161F] p-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-lg text-[#E5A93C]">
                Generated Beginner Offer Blueprint
              </span>
              <span className="font-mono text-xl font-semibold text-[#EDF2F7]">
                $10 USD · TZS 25,000
              </span>
            </div>
            <div className="font-display text-3xl font-semibold text-[#EDF2F7]">
              Creators Calm Follow-Up &amp; Order Tracker
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {[
                'Hosted interactive browser tool ready for mobile & desktop',
                'Live demo link buyers can test before checkout',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-lg text-[#CBD5E1]">
                  <Check className="h-5 w-5 text-[#E5A93C] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Underlying fallback visual while iframe loads */}
          {imgFailed ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#11161F] to-[#1E2634] p-6">
              <span className="font-display text-lg text-[#CBD5E1]">{title}</span>
            </div>
          ) : (
            <img
              src={fallbackImage}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${url ? 'opacity-50' : 'opacity-95'}`}
            />
          )}

          {/* Scaled live hosted web app preview */}
          {url && (
            <iframe
              src={url}
              title={`${title} live preview`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              className={`absolute top-0 left-0 border-0 bg-white ${
                interactive ? '' : 'pointer-events-none'
              }`}
              style={{
                width: `${VIRTUAL_WIDTH}px`,
                height: `${VIRTUAL_HEIGHT}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
