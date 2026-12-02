import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { TuningScale } from '../types/acoustics';
import { getPendulumFrequency } from '../data/presets';

interface PendulumLoomProps {
  modeN: number;
  modeM: number;
  frequencyHz: number;
  pendulumSpeed: number;
  scale: TuningScale;
  coupledToPlate: boolean;
  onStrike: (pendulumIndex: number, pan: number) => void;
  compact?: boolean;
}

const PENDULUM_COUNT = 15;
const BASE_OSCILLATIONS = 20;

export function PendulumLoom({
  modeN,
  modeM,
  frequencyHz,
  pendulumSpeed,
  scale,
  coupledToPlate,
  onStrike,
  compact = false,
}: PendulumLoomProps) {
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveContainerRef = useRef<HTMLDivElement | null>(null);
  const phaseContainerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [cycleProgress, setCycleProgress] = useState(0);

  const phaseTimeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const prevSignsRef = useRef<number[]>(new Array(PENDULUM_COUNT).fill(1));
  const flashIntensityRef = useRef<Float32Array>(new Float32Array(PENDULUM_COUNT));
  const manualBoostRef = useRef<Float32Array>(new Float32Array(PENDULUM_COUNT));

  const propsRef = useRef({
    modeN,
    modeM,
    frequencyHz,
    pendulumSpeed,
    isPlaying,
    onStrike,
  });
  propsRef.current = {
    modeN,
    modeM,
    frequencyHz,
    pendulumSpeed,
    isPlaying,
    onStrike,
  };

  // Resize observers for crisp DPR canvases
  useEffect(() => {
    const syncCanvas = (container: HTMLDivElement | null, canvas: HTMLCanvasElement | null) => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(180, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    const runSync = () => {
      syncCanvas(waveContainerRef.current, waveCanvasRef.current);
      syncCanvas(phaseContainerRef.current, phaseCanvasRef.current);
    };

    runSync();
    const observer = new ResizeObserver(runSync);
    if (waveContainerRef.current) observer.observe(waveContainerRef.current);
    if (phaseContainerRef.current) observer.observe(phaseContainerRef.current);
    return () => observer.disconnect();
  }, []);

  // Main animation loop for Pendulum Loom + Lissajous Harmonograph
  useEffect(() => {
    let animId = 0;
    let uiCounter = 0;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const {
        modeN: n,
        modeM: m,
        frequencyHz: freq,
        pendulumSpeed: speed,
        isPlaying: playing,
        onStrike: strikeCb,
      } = propsRef.current;

      const cycleDuration = 42; // Base harmonic alignment period in seconds
      if (playing) {
        phaseTimeRef.current += dt * speed;
      }

      const t = phaseTimeRef.current;
      uiCounter++;
      if (uiCounter % 6 === 0) {
        setCycleProgress(((t % cycleDuration) / cycleDuration) * 100);
      }

      // 1. Draw Pendulum Wave Apparatus
      const waveCanvas = waveCanvasRef.current;
      if (waveCanvas) {
        const ctx = waveCanvas.getContext('2d');
        if (ctx) {
          const w = waveCanvas.width;
          const h = waveCanvas.height;
          const dpr = w / Math.max(1, waveCanvas.clientWidth || w);

          ctx.fillStyle = '#0B0F15';
          ctx.fillRect(0, 0, w, h);

          // Center equilibrium strike filament
          const centerX = w * 0.5;
          ctx.strokeStyle = 'rgba(229, 169, 60, 0.22)';
          ctx.lineWidth = 1 * dpr;
          ctx.beginPath();
          ctx.moveTo(centerX, 14 * dpr);
          ctx.lineTo(centerX, h - 14 * dpr);
          ctx.stroke();

          // Subtle horizontal guide rails
          const topPad = 24 * dpr;
          const bottomPad = 24 * dpr;
          const usableH = h - topPad - bottomPad;
          const maxAmp = w * 0.38;

          const points: { x: number; y: number }[] = [];

          for (let k = 0; k < PENDULUM_COUNT; k++) {
            const oscillations = BASE_OSCILLATIONS + k;
            const omega = (Math.PI * 2 * oscillations) / cycleDuration;
            const phase = omega * t;
            const displacement = Math.sin(phase);

            // Detect equilibrium crossing when playing
            const sign = displacement >= 0 ? 1 : -1;
            if (playing && sign !== prevSignsRef.current[k] && t > 0.08) {
              flashIntensityRef.current[k] = 1.0;
              const pan = (k / (PENDULUM_COUNT - 1)) * 1.4 - 0.7;
              strikeCb(k, pan);
            }
            prevSignsRef.current[k] = sign;

            flashIntensityRef.current[k] *= 0.91;
            manualBoostRef.current[k] *= 0.93;

            const y = topPad + (k / (PENDULUM_COUNT - 1)) * usableH;
            const x = centerX + displacement * maxAmp;
            points.push({ x, y });
          }

          // Connect bobs with a fine harmonic spine curve
          ctx.beginPath();
          for (let k = 0; k < points.length; k++) {
            const pt = points[k];
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.lineWidth = 1.2 * dpr;
          ctx.stroke();

          // Draw each pendulum rod shadow, track line, and brass bob
          for (let k = 0; k < points.length; k++) {
            const { x, y } = points[k];
            const flash = Math.min(1, flashIntensityRef.current[k] + manualBoostRef.current[k]);

            // Track line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
            ctx.lineWidth = 1 * dpr;
            ctx.beginPath();
            ctx.moveTo(centerX - maxAmp, y);
            ctx.lineTo(centerX + maxAmp, y);
            ctx.stroke();

            // Flash halo on chime crossing
            if (flash > 0.05) {
              ctx.beginPath();
              ctx.arc(x, y, (8 + flash * 10) * dpr, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(229, 169, 60, ${(flash * 0.28).toFixed(3)})`;
              ctx.fill();
            }

            // Brass bob
            const radius = (4.8 + (k / PENDULUM_COUNT) * 1.6) * dpr;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = flash > 0.2 ? '#FDE68A' : '#E5A93C';
            ctx.fill();
            ctx.lineWidth = 1 * dpr;
            ctx.strokeStyle = '#0A0D12';
            ctx.stroke();
          }
        }
      }

      // 2. Draw Coupled Harmonograph / Lissajous Phase Oscilloscope
      const phaseCanvas = phaseCanvasRef.current;
      if (phaseCanvas) {
        const ctx = phaseCanvas.getContext('2d');
        if (ctx) {
          const w = phaseCanvas.width;
          const h = phaseCanvas.height;
          const dpr = w / Math.max(1, phaseCanvas.clientWidth || w);
          const cx = w * 0.5;
          const cy = h * 0.5;
          const rx = w * 0.39;
          const ry = h * 0.39;

          ctx.fillStyle = '#0B0F15';
          ctx.fillRect(0, 0, w, h);

          // Precision coordinate axes
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.lineWidth = 1 * dpr;
          ctx.beginPath();
          ctx.moveTo(cx - rx * 1.08, cy);
          ctx.lineTo(cx + rx * 1.08, cy);
          ctx.moveTo(cx, cy - ry * 1.08);
          ctx.lineTo(cx, cy + ry * 1.08);
          ctx.stroke();

          // Outer reticle box
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.strokeRect(cx - rx, cy - ry, rx * 2, ry * 2);

          // Detune phase precession driven by plate frequency
          const phaseDrift = t * 0.65 + (freq % 120) * 0.02;
          const steps = 420;
          const span = Math.PI * 2;

          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const u = (i / steps) * span;
            const damp = 1 - (i / steps) * 0.14;
            const lx = Math.sin(n * u + phaseDrift) * damp;
            const ly = Math.sin(m * u) * damp;
            const px = cx + lx * rx;
            const py = cy + ly * ry;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
          ctx.lineWidth = 1.6 * dpr;
          ctx.stroke();

          // Live tracer cursor riding the Lissajous orbit
          const tracerU = (t * 1.35) % span;
          const tx = cx + Math.sin(n * tracerU + phaseDrift) * rx;
          const ty = cy + Math.sin(m * tracerU) * ry;
          ctx.beginPath();
          ctx.arc(tx, ty, 4 * dpr, 0, Math.PI * 2);
          ctx.fillStyle = '#E5A93C';
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleWaveClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const topPad = 24;
    const usableH = rect.height - 48;
    const normalized = Math.max(0, Math.min(1, (clickY - topPad) / Math.max(1, usableH)));
    const idx = Math.round(normalized * (PENDULUM_COUNT - 1));
    manualBoostRef.current[idx] = 1.0;
    const pan = (idx / (PENDULUM_COUNT - 1)) * 1.4 - 0.7;
    onStrike(idx, pan);
  };

  const resetPhase = () => {
    phaseTimeRef.current = 0;
    prevSignsRef.current.fill(1);
    setCycleProgress(0);
  };

  const rootFreq = getPendulumFrequency(0, frequencyHz, scale);

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Pendulum Wave Panel */}
      <div className="flex flex-col flex-1 rounded-lg border border-[#1F2937] bg-[#11161F]">
        <div className="flex items-center justify-between gap-4 border-b border-[#1F2937] px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-[#EDF2F7] truncate">
              Polyrhythmic Pendulum Loom
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#8B97A8] tabular-nums truncate">
              <span>15 Oscillators</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Root {rootFreq.toFixed(1)} Hz</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Cycle {cycleProgress.toFixed(0)}%</span>
              {coupledToPlate && (
                <>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="text-[#E5A93C]">Plate Coupled</span>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded border border-[#2B3547] bg-[#161D29] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#E5A93C]/50 hover:text-[#EDF2F7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={resetPhase}
              className="inline-flex items-center gap-1.5 rounded border border-[#2B3547] bg-[#161D29] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#E5A93C]/50 hover:text-[#EDF2F7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Align Phase</span>
            </button>
          </div>
        </div>

        <div
          ref={waveContainerRef}
          className={`relative flex-1 bg-[#0B0F15] ${compact ? 'min-h-[230px]' : 'min-h-[300px]'}`}
        >
          <canvas
            ref={waveCanvasRef}
            onClick={handleWaveClick}
            className="block w-full h-full cursor-pointer"
          />
          <div className="pointer-events-none absolute bottom-2.5 left-4 text-[11px] font-mono text-[#8B97A8]">
            Click any pendulum bob to pluck its harmonic tone
          </div>
        </div>
      </div>

      {/* Lissajous Harmonograph Oscilloscope */}
      <div className="flex flex-col rounded-lg border border-[#1F2937] bg-[#11161F]">
        <div className="flex items-center justify-between gap-4 border-b border-[#1F2937] px-4 py-2.5">
          <h3 className="font-display text-sm font-semibold text-[#EDF2F7] truncate">
            Lissajous Phase Portrait
          </h3>
          <span className="font-mono text-xs text-[#38BDF8] tabular-nums shrink-0">
            Ratio {modeN}:{modeM}
          </span>
        </div>
        <div
          ref={phaseContainerRef}
          className={`relative bg-[#0B0F15] ${compact ? 'h-[190px]' : 'h-[240px]'}`}
        >
          <canvas ref={phaseCanvasRef} className="block w-full h-full" />
        </div>
      </div>
    </div>
  );
}
