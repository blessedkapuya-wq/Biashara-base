import { Download, Play, Square } from 'lucide-react';
import { ACOUSTIC_PRESETS, HARMONIC_RATIOS } from '../data/presets';
import {
  AcousticPreset,
  HarmonicRatio,
  PlateGeometry,
  TimbreMode,
  TuningScale,
} from '../types/acoustics';

interface ControlDeckProps {
  activePresetId: string | null;
  onSelectPreset: (preset: AcousticPreset) => void;
  geometry: PlateGeometry;
  onChangeGeometry: (geometry: PlateGeometry) => void;
  modeN: number;
  onChangeModeN: (n: number) => void;
  modeM: number;
  onChangeModeM: (m: number) => void;
  frequencyHz: number;
  onChangeFrequency: (hz: number) => void;
  excitation: number;
  onChangeExcitation: (val: number) => void;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  isSweeping: boolean;
  onToggleSweep: () => void;
  pendulumSpeed: number;
  onChangePendulumSpeed: (speed: number) => void;
  timbre: TimbreMode;
  onChangeTimbre: (t: TimbreMode) => void;
  scale: TuningScale;
  onChangeScale: (s: TuningScale) => void;
  droneEnabled: boolean;
  onToggleDrone: () => void;
  coupledToPlate: boolean;
  onToggleCoupled: () => void;
  onApplyRatio: (ratio: HarmonicRatio) => void;
  onExportSnapshot: () => void;
}

export function ControlDeck({
  activePresetId,
  onSelectPreset,
  geometry,
  onChangeGeometry,
  modeN,
  onChangeModeN,
  modeM,
  onChangeModeM,
  frequencyHz,
  onChangeFrequency,
  excitation,
  onChangeExcitation,
  showHeatmap,
  onToggleHeatmap,
  isSweeping,
  onToggleSweep,
  pendulumSpeed,
  onChangePendulumSpeed,
  timbre,
  onChangeTimbre,
  scale,
  onChangeScale,
  droneEnabled,
  onToggleDrone,
  coupledToPlate,
  onToggleCoupled,
  onApplyRatio,
  onExportSnapshot,
}: ControlDeckProps) {
  return (
    <aside className="flex flex-col rounded-lg border border-[#1F2937] bg-[#11161F] divide-y divide-[#1F2937]">
      {/* Curated Resonance Presets */}
      <section className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-sm font-semibold text-[#EDF2F7]">
            Acoustic Presets
          </h2>
          <span className="font-mono text-[11px] text-[#8B97A8]">6 Modes</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ACOUSTIC_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`flex flex-col items-start rounded border px-3 py-2 text-left transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'border-[#E5A93C] bg-[#E5A93C]/10 text-[#EDF2F7]'
                    : 'border-[#1F2937] bg-[#0E131B] text-[#CBD5E1] hover:border-[#334155]'
                }`}
              >
                <span className="text-xs font-medium truncate w-full">
                  {preset.name}
                </span>
                <span className="mt-0.5 font-mono text-[11px] text-[#8B97A8] tabular-nums">
                  ({preset.modeN},{preset.modeM}) · {preset.frequencyHz} Hz
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Plate & Wave Parameters */}
      <section className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#EDF2F7]">
            Plate Eigenmodes
          </h2>
          <div className="flex items-center gap-1 rounded bg-[#0A0D12] p-0.5 border border-[#1F2937]">
            {(['square', 'circular'] as PlateGeometry[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeGeometry(g)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  geometry === g
                    ? 'bg-[#1D2636] text-[#E5A93C]'
                    : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                }`}
              >
                {g === 'square' ? 'Square' : 'Circular'}
              </button>
            ))}
          </div>
        </div>

        {/* Mode N */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-mode-n" className="text-[#CBD5E1]">
              Horizontal Mode (n)
            </label>
            <span className="font-mono tabular-nums text-[#EDF2F7]">
              n = {modeN}
            </span>
          </div>
          <input
            id="slider-mode-n"
            type="range"
            min={1}
            max={10}
            step={1}
            value={modeN}
            onChange={(e) => onChangeModeN(Number(e.target.value))}
            className="precision-slider"
          />
        </div>

        {/* Mode M */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-mode-m" className="text-[#CBD5E1]">
              Vertical Mode (m)
            </label>
            <span className="font-mono tabular-nums text-[#EDF2F7]">
              m = {modeM}
            </span>
          </div>
          <input
            id="slider-mode-m"
            type="range"
            min={1}
            max={10}
            step={1}
            value={modeM}
            onChange={(e) => onChangeModeM(Number(e.target.value))}
            className="precision-slider"
          />
        </div>

        {/* Drive Frequency */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-freq" className="text-[#CBD5E1]">
              Drive Frequency
            </label>
            <span className="font-mono tabular-nums text-[#E5A93C]">
              {frequencyHz.toFixed(1)} Hz
            </span>
          </div>
          <input
            id="slider-freq"
            type="range"
            min={110}
            max={880}
            step={0.5}
            value={frequencyHz}
            onChange={(e) => onChangeFrequency(Number(e.target.value))}
            className="precision-slider"
          />
        </div>

        {/* Excitation */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-exc" className="text-[#CBD5E1]">
              Excitation Gain
            </label>
            <span className="font-mono tabular-nums text-[#EDF2F7]">
              {Math.round(excitation * 100)}%
            </span>
          </div>
          <input
            id="slider-exc"
            type="range"
            min={0.2}
            max={1.0}
            step={0.02}
            value={excitation}
            onChange={(e) => onChangeExcitation(Number(e.target.value))}
            className="precision-slider"
          />
        </div>

        {/* Plate Action Toggles */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleSweep}
            className={`inline-flex items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSweeping
                ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#F6D386]'
                : 'border-[#2B3547] bg-[#161D29] text-[#CBD5E1] hover:border-[#334155]'
            }`}
          >
            {isSweeping ? (
              <Square className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{isSweeping ? 'Stop Sweep' : 'Sweep Hz'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleHeatmap}
            className={`inline-flex items-center justify-center rounded border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showHeatmap
                ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#BAE6FD]'
                : 'border-[#2B3547] bg-[#161D29] text-[#CBD5E1] hover:border-[#334155]'
            }`}
          >
            {showHeatmap ? 'Hide Field Map' : 'Show Field Map'}
          </button>
        </div>
      </section>

      {/* Harmonic Ratios Quick Lock */}
      <section className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#EDF2F7]">
            Harmonic Intervals
          </h2>
          <span className="font-mono text-[11px] text-[#8B97A8]">Overtone Lock</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {HARMONIC_RATIOS.map((hr) => (
            <button
              key={hr.ratioText}
              type="button"
              onClick={() => onApplyRatio(hr)}
              className="flex flex-col items-center rounded border border-[#1F2937] bg-[#0E131B] px-2 py-1.5 text-center transition-colors hover:border-[#E5A93C]/50 hover:text-[#EDF2F7] cursor-pointer"
            >
              <span className="font-mono text-xs font-medium text-[#E5A93C]">
                {hr.ratioText}
              </span>
              <span className="text-[11px] text-[#8B97A8] truncate w-full">
                {hr.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Pendulum & Synthesizer Settings */}
      <section className="p-4 space-y-4">
        <h2 className="font-display text-sm font-semibold text-[#EDF2F7]">
          Synthesizer &amp; Pendulum
        </h2>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-speed" className="text-[#CBD5E1]">
              Pendulum Tempo
            </label>
            <span className="font-mono tabular-nums text-[#EDF2F7]">
              {pendulumSpeed.toFixed(2)}x
            </span>
          </div>
          <input
            id="slider-speed"
            type="range"
            min={0.35}
            max={2.2}
            step={0.05}
            value={pendulumSpeed}
            onChange={(e) => onChangePendulumSpeed(Number(e.target.value))}
            className="precision-slider"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="select-timbre" className="block text-xs text-[#CBD5E1]">
              Chime Timbre
            </label>
            <select
              id="select-timbre"
              value={timbre}
              onChange={(e) => onChangeTimbre(e.target.value as TimbreMode)}
              className="w-full rounded border border-[#2B3547] bg-[#0A0D12] px-2.5 py-1.5 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
            >
              <option value="celesta">Celesta</option>
              <option value="glass">Glass Harp</option>
              <option value="brass">Brass Chime</option>
              <option value="sine">Pure Sine</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="select-scale" className="block text-xs text-[#CBD5E1]">
              Tuning Scale
            </label>
            <select
              id="select-scale"
              value={scale}
              onChange={(e) => onChangeScale(e.target.value as TuningScale)}
              className="w-full rounded border border-[#2B3547] bg-[#0A0D12] px-2.5 py-1.5 text-xs text-[#EDF2F7] focus:border-[#E5A93C] focus:outline-none"
            >
              <option value="just">Just Intonation</option>
              <option value="pentatonic">Pentatonic</option>
              <option value="pythagorean">Pythagorean</option>
              <option value="chromatic">Chromatic</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <label className="flex items-center justify-between gap-2 text-xs text-[#CBD5E1] cursor-pointer">
            <span>Continuous Plate Tone</span>
            <input
              type="checkbox"
              checked={droneEnabled}
              onChange={onToggleDrone}
              className="h-4 w-4 accent-[#E5A93C] rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-2 text-xs text-[#CBD5E1] cursor-pointer">
            <span>Couple Strikes to Sand</span>
            <input
              type="checkbox"
              checked={coupledToPlate}
              onChange={onToggleCoupled}
              className="h-4 w-4 accent-[#E5A93C] rounded cursor-pointer"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={onExportSnapshot}
          className="w-full inline-flex items-center justify-center gap-2 rounded border border-[#2B3547] bg-[#161D29] px-4 py-2 text-xs font-medium text-[#EDF2F7] transition-colors hover:border-[#E5A93C]/60 hover:bg-[#1D2636] whitespace-nowrap cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export Plate Snapshot</span>
        </button>
      </section>
    </aside>
  );
}
