import { HARMONIC_RATIOS } from '../data/presets';
import { HarmonicRatio, WorkspaceView } from '../types/acoustics';

interface AcousticTheoryProps {
  onApplyRatioAndView: (ratio: HarmonicRatio, targetView: WorkspaceView) => void;
}

export function AcousticTheory({ onApplyRatioAndView }: AcousticTheoryProps) {
  return (
    <div className="mx-auto max-w-[1040px] space-y-8 py-4">
      <div className="border-b border-[#1F2937] pb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#EDF2F7] text-balance">
          Standing Waves, Nodal Geometry &amp; Coupled Polyphony
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
          Ernst Chladni demonstrated in 1787 that drawing a violin bow across a metal plate
          excites two-dimensional standing waves. Silica sand migrates out of oscillating
          antinodes and comes to rest along silent nodal contours where vertical velocity
          vanishes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            01. Square Plate Eigenmodes
          </h2>
          <p className="font-mono text-xs text-[#E5A93C] bg-[#0B0F15] border border-[#1F2937] rounded px-3 py-2">
            Ψ(x,y) = cos(nπx)cos(mπy) − cos(mπx)cos(nπy)
          </p>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            For free-edge square plates, degenerate orthogonal modes (n, m) and (m, n)
            superpose. Lines where Ψ(x, y) = 0 form closed geometric lattices and symmetric
            crosses.
          </p>
        </article>

        <article className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            02. Circular Bessel Modes
          </h2>
          <p className="font-mono text-xs text-[#38BDF8] bg-[#0B0F15] border border-[#1F2937] rounded px-3 py-2">
            Ψ(r,θ) = Jₙ(kₙ,ₘ · r) · cos(nθ)
          </p>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            Circular membranes obey the cylindrical wave equation. Zeros of the Bessel
            function Jₙ produce concentric nodal rings, while cos(nθ) carves 2n radial
            diameters.
          </p>
        </article>

        <article className="rounded-lg border border-[#1F2937] bg-[#11161F] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#EDF2F7]">
            03. Pendulum Wave Alignment
          </h2>
          <p className="font-mono text-xs text-[#E5A93C] bg-[#0B0F15] border border-[#1F2937] rounded px-3 py-2">
            Tₖ = T_cycle / (N₀ + k)
          </p>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            Fifteen uncoupled pendulums with linearly incrementing frequencies drift out of
            phase into traveling waves, double helices, and opposing braids before
            re-aligning at T_cycle.
          </p>
        </article>
      </div>

      <section className="rounded-lg border border-[#1F2937] bg-[#11161F] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#EDF2F7]">
              Interactive Overtone Laboratory
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Select any integer frequency ratio to sound the interval and inspect its
              corresponding Chladni plate and Lissajous orbit.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {HARMONIC_RATIOS.map((ratio) => (
            <button
              key={ratio.ratioText}
              type="button"
              onClick={() => onApplyRatioAndView(ratio, 'observatory')}
              className="flex items-center justify-between rounded border border-[#1F2937] bg-[#0B0F15] px-4 py-3 text-left transition-colors hover:border-[#E5A93C]/60 cursor-pointer"
            >
              <div>
                <div className="text-sm font-medium text-[#EDF2F7]">{ratio.label}</div>
                <div className="mt-0.5 font-mono text-xs text-[#8B97A8] tabular-nums">
                  Mode ({ratio.modeN}, {ratio.modeM}) · {(220 * ratio.multiplier).toFixed(1)} Hz
                </div>
              </div>
              <span className="font-mono text-base font-semibold text-[#E5A93C] tabular-nums">
                {ratio.ratioText}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
