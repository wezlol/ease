import { BrainwaveType, BrainwaveDefinition } from '../types';
import { Brain, Sparkles, Activity, ShieldCheck, Moon } from 'lucide-react';

interface BinauralSelectorProps {
  selectedType: BrainwaveType;
  carrierFreq: number;
  onTypeChange: (type: BrainwaveType) => void;
  onCarrierChange: (val: number) => void;
}

export const brainwaveDb: Record<BrainwaveType, BrainwaveDefinition> = {
  [BrainwaveType.DELTA]: {
    type: BrainwaveType.DELTA,
    name: 'Delta Waves',
    frequency: 2.5,
    carrier: 150,
    benefits: 'Deep dreamless sleep, physical healing, and immune system rejuvenation.',
    colorClass: 'from-purple-950/80 to-indigo-950/80 border-purple-800/40 focus-within:border-purple-500 text-purple-400',
    neuralPattern: 'Synchronized low-frequency cortical rhythm, signaling decreased default mode network activity.',
    range: '0.5 - 4 Hz'
  },
  [BrainwaveType.THETA]: {
    type: BrainwaveType.THETA,
    name: 'Theta Waves',
    frequency: 6.0,
    carrier: 150,
    benefits: 'Deep meditation, memory access, vivid imagery, and high emotional integration.',
    colorClass: 'from-indigo-950/80 to-blue-950/80 border-indigo-800/40 focus-within:border-indigo-500 text-indigo-400',
    neuralPattern: 'Hippocampal rhythm matching hypnagogic and deep twilight states, highly conducive to learning.',
    range: '4 - 8 Hz'
  },
  [BrainwaveType.ALPHA]: {
    type: BrainwaveType.ALPHA,
    name: 'Alpha Waves',
    frequency: 10.0,
    carrier: 150,
    benefits: 'Relaxed alertness, flow states, anxiety reduction, and peak creative focus.',
    colorClass: 'from-sky-950/80 to-teal-950/80 border-sky-800/40 focus-within:border-sky-500 text-sky-400',
    neuralPattern: 'Occipital pacing dominant during visual rest, promoting robust neurotransmitter balance.',
    range: '8 - 12 Hz'
  },
  [BrainwaveType.BETA]: {
    type: BrainwaveType.BETA,
    name: 'Beta Waves',
    frequency: 18.0,
    carrier: 150,
    benefits: 'Active cognition, rational analytical thinking, alertness, and logical problem solving.',
    colorClass: 'from-amber-950/80 to-orange-950/80 border-amber-800/40 focus-within:border-amber-500 text-amber-400',
    neuralPattern: 'Desynchronized high-frequency cortical activity reflecting high mental processing load.',
    range: '12 - 30 Hz'
  },
  [BrainwaveType.GAMMA]: {
    type: BrainwaveType.GAMMA,
    name: 'Gamma Waves',
    frequency: 40.0,
    carrier: 130,
    benefits: 'High-level synthesis, bind sensory inputs, hyper-focus, and peak transcendental insight.',
    colorClass: 'from-fuchsia-950/80 to-pink-950/80 border-fuchsia-800/40 focus-within:border-fuchsia-500 text-fuchsia-400',
    neuralPattern: 'Coordinated neural firing across disparate brain regions, indicating binding of cognitive maps.',
    range: '30 - 50 Hz'
  }
};

export default function BinauralSelector({
  selectedType,
  carrierFreq,
  onTypeChange,
  onCarrierChange
}: BinauralSelectorProps) {

  const getIcon = (type: BrainwaveType) => {
    switch (type) {
      case BrainwaveType.DELTA: return <Moon className="w-5 h-5 text-purple-400" />;
      case BrainwaveType.THETA: return <Activity className="w-5 h-5 text-indigo-400" />;
      case BrainwaveType.ALPHA: return <ShieldCheck className="w-5 h-5 text-sky-400" />;
      case BrainwaveType.BETA: return <Sparkles className="w-5 h-5 text-amber-400" />;
      case BrainwaveType.GAMMA: return <Brain className="w-5 h-5 text-fuchsia-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-5 bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
            <Brain className="w-4 h-4 text-sky-400" />
            1. Auditory Driving (Binaural beats, 432Hz aligned)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Modulates neural oscillation peaks by delivering offset frequencies to each ear. Wear headphones for optimal effect.
          </p>
        </div>

        {/* Carrier Adjustment Slider */}
        <div className="flex items-center gap-3 bg-slate-950/70 py-2 px-3 rounded-lg border border-slate-800/50 min-w-[200px]">
          <div className="flex-1">
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1">
              <span>CARRIER WAVE</span>
              <span className="text-sky-400 font-bold">{carrierFreq} Hz</span>
            </div>
            <input
              type="range"
              min="90"
              max="240"
              step="5"
              value={carrierFreq}
              onChange={(e) => onCarrierChange(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mt-1">
        {(Object.keys(brainwaveDb) as BrainwaveType[]).map((waveType) => {
          const wave = brainwaveDb[waveType];
          const isSelected = selectedType === waveType;

          return (
            <button
              id={`binaural-${waveType.toLowerCase()}`}
              key={waveType}
              onClick={() => onTypeChange(waveType)}
              className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-300 relative overflow-hidden group cursor-pointer h-full hover:scale-[1.02] ${
                isSelected
                  ? `bg-gradient-to-br ${wave.colorClass} border-slate-600/60 shadow-lg shadow-black/40`
                  : 'bg-slate-950/40 border-slate-800 hover:border-slate-700/80 text-slate-400 hover:bg-slate-950/60'
              }`}
            >
              <div className="flex justify-between items-start w-full gap-2">
                <span className={`p-2 rounded-lg ${this === undefined ? '' : ''} ${
                  isSelected ? 'bg-slate-900/60' : 'bg-slate-900/30'
                }`}>
                  {getIcon(waveType)}
                </span>
                <span className="font-mono text-[10px] font-bold bg-slate-950/60 rounded-full px-2.5 py-0.5 border border-slate-800/40 text-slate-300">
                  {wave.range}
                </span>
              </div>

              <div className="mt-4 flex-1">
                <span className={`text-[9px] font-mono tracking-widest font-bold block uppercase ${
                  isSelected ? 'text-slate-300' : 'text-slate-500'
                }`}>
                  Beat: {wave.frequency} Hz
                </span>
                <h3 className={`text-sm font-bold mt-0.5 tracking-tight ${
                  isSelected ? 'text-slate-100' : 'text-slate-300'
                }`}>
                  {wave.name}
                </h3>
                <p className="text-[11px] text-slate-400 mt-2 line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                  {wave.benefits}
                </p>
              </div>

              {/* Neural Pattern Tooltip Indicator */}
              <div className={`mt-3 pt-2.5 border-t border-slate-800/40 text-[10px] font-sans leading-relaxed ${
                isSelected ? 'text-slate-300/90' : 'text-slate-500/80 group-hover:text-slate-400'
              }`}>
                <span className="font-mono font-bold text-[9px] block uppercase text-slate-400 mb-0.5">NEURAL MECHANIST</span>
                {wave.neuralPattern}
              </div>

              {/* Selected subtle glowing border underline */}
              {isSelected && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 via-indigo-500 to-fuchsia-500 shadow-md" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
