import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { RotateCcw } from 'lucide-react';
import { evaluateChladniAmplitude } from '../physics/chladniMath';
import { PlateGeometry, ProbeReading } from '../types/acoustics';

export interface ChladniCanvasHandle {
  reseed: () => void;
  injectImpulse: (strength?: number) => void;
  exportPng: () => void;
}

interface ChladniCanvasProps {
  geometry: PlateGeometry;
  modeN: number;
  modeM: number;
  frequencyHz: number;
  excitation: number;
  showHeatmap: boolean;
  onPlateClick?: (nx: number, ny: number, amplitude: number) => void;
  compact?: boolean;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const PARTICLE_COUNT = 15000;

export const ChladniCanvas = forwardRef<ChladniCanvasHandle, ChladniCanvasProps>(
  function ChladniCanvas(
    {
      geometry,
      modeN,
      modeM,
      frequencyHz,
      excitation,
      showHeatmap,
      onPlateClick,
      compact = false,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [probe, setProbe] = useState<ProbeReading | null>(null);

    // Typed arrays for zero-GC 60fps particle physics
    const pxRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT));
    const pyRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT));
    const pToneRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT));
    const ripplesRef = useRef<Ripple[]>([]);
    const pointerDownRef = useRef(false);
    const pointerPosRef = useRef<{ x: number; y: number } | null>(null);
    const impulseBoostRef = useRef(0);

    // Keep latest props in refs so RAF loop never restarts
    const paramsRef = useRef({
      geometry,
      modeN,
      modeM,
      frequencyHz,
      excitation,
      showHeatmap,
    });
    paramsRef.current = {
      geometry,
      modeN,
      modeM,
      frequencyHz,
      excitation,
      showHeatmap,
    };

    const seedParticles = useCallback((geom: PlateGeometry) => {
      const px = pxRef.current;
      const py = pyRef.current;
      const tone = pToneRef.current;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (geom === 'circular') {
          const r = Math.sqrt(Math.random()) * 0.96;
          const a = Math.random() * Math.PI * 2;
          px[i] = Math.cos(a) * r;
          py[i] = Math.sin(a) * r;
        } else {
          px[i] = (Math.random() * 2 - 1) * 0.96;
          py[i] = (Math.random() * 2 - 1) * 0.96;
        }
        tone[i] = 0.72 + Math.random() * 0.28;
      }
    }, []);

    useEffect(() => {
      seedParticles(geometry);
    }, [geometry, seedParticles]);

    useImperativeHandle(
      ref,
      () => ({
        reseed: () => {
          seedParticles(paramsRef.current.geometry);
        },
        injectImpulse: (strength = 0.38) => {
          impulseBoostRef.current = Math.min(1.2, impulseBoostRef.current + strength);
        },
        exportPng: () => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const link = document.createElement('a');
          link.download = `kymatic-chladni-${paramsRef.current.modeN}x${paramsRef.current.modeM}-${Math.round(paramsRef.current.frequencyHz)}hz.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        },
      }),
      [seedParticles]
    );

    // Resize canvas cleanly to crisp DPR
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const updateSize = () => {
        const rect = container.getBoundingClientRect();
        const size = Math.max(260, Math.floor(Math.min(rect.width, rect.height || rect.width)));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
      };

      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(container);
      return () => observer.disconnect();
    }, []);

    // Physics + Render Loop
    useEffect(() => {
      let animId = 0;

      const stepAndDraw = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
          animId = requestAnimationFrame(stepAndDraw);
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const {
          geometry: geom,
          modeN: n,
          modeM: m,
          frequencyHz: freq,
          excitation: exc,
          showHeatmap: heatmap,
        } = paramsRef.current;

        const w = canvas.width;
        const h = canvas.height;
        const halfW = w * 0.5;
        const halfH = h * 0.5;
        const scale = Math.min(halfW, halfH) * 0.92;

        // Decay any pendulum or click impulse
        const boost = impulseBoostRef.current;
        impulseBoostRef.current *= 0.9;

        const px = pxRef.current;
        const py = pyRef.current;
        const tone = pToneRef.current;

        // 1. Draw Anodized Plate Background
        ctx.fillStyle = '#0B0F15';
        ctx.fillRect(0, 0, w, h);

        // Plate surface silhouette
        ctx.save();
        if (geom === 'circular') {
          ctx.beginPath();
          ctx.arc(halfW, halfH, scale, 0, Math.PI * 2);
          ctx.fillStyle = '#111722';
          ctx.fill();
          ctx.lineWidth = Math.max(1.5, w * 0.003);
          ctx.strokeStyle = '#2B3547';
          ctx.stroke();
        } else {
          const left = halfW - scale;
          const top = halfH - scale;
          const side = scale * 2;
          ctx.fillStyle = '#111722';
          ctx.fillRect(left, top, side, side);
          ctx.lineWidth = Math.max(1.5, w * 0.003);
          ctx.strokeStyle = '#2B3547';
          ctx.strokeRect(left, top, side, side);
        }

        // Subtle coordinate crosshairs on the plate
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(halfW - scale, halfH);
        ctx.lineTo(halfW + scale, halfH);
        ctx.moveTo(halfW, halfH - scale);
        ctx.lineTo(halfW, halfH + scale);
        ctx.stroke();

        // Optional Acoustic Field Amplitude Map
        if (heatmap) {
          const grid = 48;
          const cellSize = (scale * 2) / grid;
          for (let gx = 0; gx < grid; gx++) {
            const nx = ((gx + 0.5) / grid) * 2 - 1;
            for (let gy = 0; gy < grid; gy++) {
              const ny = ((gy + 0.5) / grid) * 2 - 1;
              if (geom === 'circular' && nx * nx + ny * ny > 1) continue;
              const amp = Math.abs(evaluateChladniAmplitude(nx, ny, geom, n, m, freq));
              if (amp > 0.06) {
                ctx.fillStyle = `rgba(56, 189, 248, ${(amp * 0.16).toFixed(3)})`;
                ctx.fillRect(
                  halfW + nx * scale - cellSize * 0.52,
                  halfH + ny * scale - cellSize * 0.52,
                  cellSize * 1.04,
                  cellSize * 1.04
                );
              }
            }
          }
        }

        // Center brass mounting bolt
        ctx.beginPath();
        ctx.arc(halfW, halfH, Math.max(3, scale * 0.014), 0, Math.PI * 2);
        ctx.fillStyle = '#E5A93C';
        ctx.fill();

        // 2. Step Chladni Particle Physics
        const activeDrive = Math.min(1.5, exc + boost) * 0.036;
        const grainSize = Math.max(1.2, w / 460);
        const pointer = pointerPosRef.current;
        const brushing = pointerDownRef.current && pointer !== null;

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          let x = px[i];
          let y = py[i];

          const amp = Math.abs(evaluateChladniAmplitude(x, y, geom, n, m, freq));
          // Stochastic Brownian jump scaled by local wave amplitude
          const stepMag = (amp * amp * 1.65 + 0.0025) * activeDrive;
          x += (Math.random() * 2 - 1) * stepMag;
          y += (Math.random() * 2 - 1) * stepMag;

          // Interactive bow / brush scatter
          if (brushing && pointer) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 0.025 && distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = (0.16 - dist) * 0.14;
              x += (dx / dist) * push + (Math.random() - 0.5) * 0.03;
              y += (dy / dist) * push + (Math.random() - 0.5) * 0.03;
            }
          }

          // Constrain within plate bounds (reflect softly)
          if (geom === 'circular') {
            const r = Math.hypot(x, y);
            if (r > 0.975) {
              const inv = (0.96 - Math.random() * 0.04) / r;
              x *= inv;
              y *= inv;
            }
          } else {
            if (x > 0.975) x = 0.97 - Math.random() * 0.03;
            else if (x < -0.975) x = -0.97 + Math.random() * 0.03;
            if (y > 0.975) y = 0.97 - Math.random() * 0.03;
            else if (y < -0.975) y = -0.97 + Math.random() * 0.03;
          }

          px[i] = x;
          py[i] = y;

          // Render silica grain (bright ivory-gold on nodal lines, fainter when excited)
          const screenX = halfW + x * scale;
          const screenY = halfH + y * scale;
          const settledAlpha = Math.max(0.28, 0.92 - amp * 0.55) * tone[i];
          ctx.fillStyle =
            amp < 0.08
              ? `rgba(246, 232, 198, ${settledAlpha.toFixed(2)})`
              : `rgba(203, 213, 225, ${(settledAlpha * 0.72).toFixed(2)})`;
          ctx.fillRect(screenX, screenY, grainSize, grainSize);
        }

        // 3. Draw Click Ripples
        const ripples = ripplesRef.current;
        for (let r = ripples.length - 1; r >= 0; r--) {
          const rip = ripples[r];
          rip.radius += scale * 0.025;
          rip.alpha *= 0.92;
          if (rip.alpha < 0.02) {
            ripples.splice(r, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(
            halfW + rip.x * scale,
            halfH + rip.y * scale,
            rip.radius,
            0,
            Math.PI * 2
          );
          ctx.strokeStyle = `rgba(229, 169, 60, ${rip.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.restore();
        animId = requestAnimationFrame(stepAndDraw);
      };

      animId = requestAnimationFrame(stepAndDraw);
      return () => cancelAnimationFrame(animId);
    }, []);

    const toPlateCoords = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const halfW = rect.width * 0.5;
      const halfH = rect.height * 0.5;
      const scale = Math.min(halfW, halfH) * 0.92;
      const nx = (clientX - rect.left - halfW) / scale;
      const ny = (clientY - rect.top - halfH) / scale;
      if (geometry === 'circular' && nx * nx + ny * ny > 1) return null;
      if (Math.abs(nx) > 1 || Math.abs(ny) > 1) return null;
      return { nx, ny };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const coords = toPlateCoords(e.clientX, e.clientY);
      if (!coords) {
        pointerPosRef.current = null;
        setProbe(null);
        return;
      }
      pointerPosRef.current = { x: coords.nx, y: coords.ny };
      const amp = Math.abs(
        evaluateChladniAmplitude(coords.nx, coords.ny, geometry, modeN, modeM, frequencyHz)
      );
      setProbe({
        x: coords.nx,
        y: coords.ny,
        amplitude: amp,
        isNodal: amp < 0.09,
      });
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      pointerDownRef.current = true;
      const coords = toPlateCoords(e.clientX, e.clientY);
      if (coords) {
        pointerPosRef.current = { x: coords.nx, y: coords.ny };
        ripplesRef.current.push({
          x: coords.nx,
          y: coords.ny,
          radius: 4,
          alpha: 0.75,
        });
        const amp = Math.abs(
          evaluateChladniAmplitude(coords.nx, coords.ny, geometry, modeN, modeM, frequencyHz)
        );
        onPlateClick?.(coords.nx, coords.ny, amp);
      }
    };

    const handlePointerUp = () => {
      pointerDownRef.current = false;
    };

    return (
      <div className="flex flex-col h-full rounded-lg border border-[#1F2937] bg-[#11161F]">
        <div className="flex items-center justify-between gap-4 border-b border-[#1F2937] px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-[#EDF2F7] truncate">
              Chladni Resonance Plate
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#8B97A8] tabular-nums truncate">
              <span>{geometry === 'square' ? 'Square Brass' : 'Circular Disc'}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Mode ({modeN}, {modeM})</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{frequencyHz.toFixed(1)} Hz</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => seedParticles(geometry)}
            className="inline-flex items-center gap-1.5 rounded border border-[#2B3547] bg-[#161D29] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#E5A93C]/50 hover:text-[#EDF2F7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reseed Sand</span>
          </button>
        </div>

        <div
          ref={containerRef}
          className={`relative flex-1 flex items-center justify-center p-4 bg-[#0B0F15] ${
            compact ? 'min-h-[360px]' : 'min-h-[460px]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              pointerDownRef.current = false;
              pointerPosRef.current = null;
              setProbe(null);
            }}
            className="cursor-crosshair touch-none rounded"
          />

          {/* Live Crosshair Coordinate HUD */}
          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono tabular-nums text-[#8B97A8]">
            <span>
              {probe
                ? `x: ${probe.x.toFixed(2)}  y: ${probe.y.toFixed(2)}  |Ψ|: ${probe.amplitude.toFixed(3)}`
                : 'Drag across plate to bow sand grains'}
            </span>
            {probe && (
              <span className={probe.isNodal ? 'text-[#E5A93C]' : 'text-[#38BDF8]'}>
                {probe.isNodal ? '● Nodal Valley' : '▲ Antinode'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }
);
