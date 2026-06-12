import { SolfeggioFrequency } from '../types';
import { Sparkles, Waves, Volume2, VolumeX, Shield, Heart, Zap, MessageSquare, Compass, Eye, Sun } from 'lucide-react';

interface SolfeggioProps {
  selectedFreq: number;
  onFreqChange: (freq: number) => void;
}

export const solfeggioDb: SolfeggioFrequency[] = [
  { frequency: 396, name: '396 Hz', benefit: 'Liberation of guilt, purging trauma, and grounding energetic centers.', colorClass: 'from-red-950/75 to-rose-950/75 border-red-900/40 text-red-400' },
  { frequency: 417, name: '417 Hz', benefit: 'Clearing negative blockages, facilitating healthy organic shift, undoing status.', colorClass: 'from-orange-950/75 to-amber-950/75 border-orange-900/40 text-orange-400' },
  { frequency: 528, name: '528 Hz', benefit: 'The cell-resonance frequency, encouraging deep cellular calm and inner transformation.', colorClass: 'from-yellow-950/75 to-lime-950/75 border-yellow-905/40 text-yellow-400' },
  { frequency: 639, name: '639 Hz', benefit: 'Enhancing biological connection, nurturing interpersonal empathy & compass relationships.', colorClass: 'from-green-950/75 to-emerald-950/75 border-green-900/40 text-emerald-400' },
  { frequency: 741, name: '741 Hz', benefit: 'Acoustic purification, cleansing cognitive fields, promoting clean expression.', colorClass: 'from-teal-950/75 to-cyan-950/75 border-teal-900/40 text-cyan-400' },
  { frequency: 852, name: '852 Hz', benefit: 'Returning to neural intuition, cognitive wisdom, and spiritual clarity.', colorClass: 'from-blue-950/75 to-indigo-950/75 border-blue-900/40 text-indigo-400' },
  { frequency: 963, name: '963 Hz', benefit: 'Pacing pure consciousness, cellular crown connection, and absolute transcendental flow.', colorClass: 'from-purple-950/75 to-fuchsia-950/75 border-purple-900/40 text-fuchsia-400' }
];

export default function SolfeggioFrequencies({ selectedFreq, onFreqChange }: SolfeggioProps) {

  const getFreqIcon = (freq: number) => {
    switch (freq) {
      case 396: return <Shield className="w-4 h-4 text-red-400" />;
      case 417: return <Zap className="w-4 h-4 text-orange-400" />;
      case 528: return <Heart className="w-4 h-4 text-yellow-400 animate-pulse" />;
      case 639: return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      case 741: return <Compass className="w-4 h-4 text-cyan-400" />;
      case 852: return <Eye className="w-4 h-4 text-indigo-400" />;
      case 963: return <Sun className="w-4 h-4 text-fuchsia-400 animate-spin" style={{ animationDuration: '40s' }} />;
      default: return <Waves className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 h-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            2. Solfeggio Harmonic Grid (Acoustic Resonance)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Layer specific therapeutic continuous pure sine tones to synchronize brain-body homeostasis.
          </p>
        </div>

        {/* Quick mute / clear button */}
        <button
          id="solfeggio-mute"
          onClick={() => onFreqChange(0)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 cursor-pointer ${
            selectedFreq === 0
              ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-400'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
          }`}
        >
          {selectedFreq === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 animate-bounce" />}
          <span>{selectedFreq === 0 ? 'HARMONICS MUTED' : 'MUTE TONAL GRID'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mt-1">
        {solfeggioDb.map((item) => {
          const isSelected = selectedFreq === item.frequency;

          return (
            <button
              id={`solfeggio-${item.frequency}`}
              key={item.frequency}
              onClick={() => onFreqChange(item.frequency)}
              className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-300 relative group cursor-pointer h-full hover:scale-[1.02] ${
                isSelected
                  ? `bg-gradient-to-br ${item.colorClass} border-slate-600/40 shadow-lg shadow-black/40`
                  : 'bg-slate-950/40 border-slate-800 hover:border-slate-700/80 text-slate-400 hover:bg-slate-950/60'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`p-1.5 rounded-md ${isSelected ? 'bg-slate-900/60' : 'bg-slate-900/30'}`}>
                  {getFreqIcon(item.frequency)}
                </span>
                <span className={`font-mono text-[9px] font-bold ${
                  isSelected ? 'text-slate-100' : 'text-slate-500'
                }`}>
                  SOLFEGGIO
                </span>
              </div>

              <div className="mt-3.5 flex-1">
                <h3 className={`text-base font-bold font-mono tracking-tight ${
                  isSelected ? 'text-slate-100 font-extrabold shadow-sm' : 'text-slate-300 font-bold'
                }`}>
                  {item.frequency} Hz
                </h3>
                <span className={`text-[10px] font-medium leading-tight block mt-0.5 ${
                  isSelected ? 'text-slate-200' : 'text-slate-400'
                }`}>
                  {item.name}
                </span>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed line-clamp-3 group-hover:line-clamp-none">
                  {item.benefit}
                </p>
              </div>

              {/* Selection bottom dots indicator */}
              {isSelected && (
                <div className="absolute inset-x-4 bottom-1.5 h-0.5 rounded bg-white/40 shadow-inner" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
