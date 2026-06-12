import { useEffect, useState, useRef } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { Sparkles, Music, Play, Square, Shuffle } from 'lucide-react';

interface AmbientKeyboardProps {
  activeDroneStyle: string;
  onDroneStyleChange: (style: string) => void;
}

interface SynthNote {
  label: string;
  frequency: number;
  colorClass: string;
}

const pentatonicNotes: SynthNote[] = [
  { label: 'C3 (Base)', frequency: 130.81, colorClass: 'border-indigo-900/40 text-indigo-400 hover:bg-indigo-950/20 shadow-indigo-500/10' },
  { label: 'D3 (Resonance)', frequency: 146.83, colorClass: 'border-blue-900/40 text-blue-400 hover:bg-blue-950/20 shadow-blue-500/10' },
  { label: 'E3 (Ethereal)', frequency: 164.81, colorClass: 'border-sky-900/40 text-sky-400 hover:bg-sky-950/20 shadow-sky-500/10' },
  { label: 'G3 (Calm)', frequency: 196.00, colorClass: 'border-teal-900/40 text-teal-400 hover:bg-teal-950/20 shadow-teal-500/10' },
  { label: 'A3 (Insight)', frequency: 220.00, colorClass: 'border-emerald-900/40 text-emerald-400 hover:bg-emerald-950/20 shadow-emerald-500/10' },
  { label: 'B3 (Spiritual)', frequency: 246.94, colorClass: 'border-fuchsia-900/40 text-fuchsia-400 hover:bg-fuchsia-950/20 shadow-fuchsia-500/10' },
  { label: 'C4 (Octave)', frequency: 261.63, colorClass: 'border-purple-900/40 text-purple-400 hover:bg-purple-950/20 shadow-purple-500/10' },
  { label: 'D4 (Ascent)', frequency: 293.66, colorClass: 'border-pink-900/40 text-pink-400 hover:bg-pink-950/20 shadow-pink-500/10' },
  { label: 'E4 (Breath)', frequency: 329.63, colorClass: 'border-rose-900/40 text-rose-400 hover:bg-rose-950/20 shadow-rose-500/10' },
  { label: 'G4 (Clarity)', frequency: 392.00, colorClass: 'border-amber-900/40 text-amber-400 hover:bg-amber-950/20 shadow-amber-500/10' },
  { label: 'A4 (Aether)', frequency: 440.00, colorClass: 'border-orange-900/40 text-orange-400 hover:bg-orange-950/20 shadow-orange-500/10' },
  { label: 'B4 (Crown)', frequency: 493.88, colorClass: 'border-indigo-900/40 text-indigo-400 hover:bg-indigo-950/20 shadow-indigo-500/10' },
];

export default function AmbientKeyboard({
  activeDroneStyle,
  onDroneStyleChange,
}: AmbientKeyboardProps) {
  const [isPlayingNote, setIsPlayingNote] = useState<number | null>(null);
  const [isGeneratorOn, setIsGeneratorOn] = useState(false);
  const generatorTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Play a beautiful synthetic bell note instantly
  const handleNotePlay = (note: SynthNote, idx: number) => {
    setIsPlayingNote(idx);
    
    // Choose synth style based on current background style, fallback to starlight
    const synthStyle = activeDroneStyle === 'zen' ? 'zen' : activeDroneStyle === 'starlight' ? 'starlight' : 'celestial';
    
    audioEngine.playSynthesizedBell(note.frequency, synthStyle);

    setTimeout(() => {
      setIsPlayingNote((prev) => (prev === idx ? null : prev));
    }, 300);
  };

  // Autopilot composer algorithm
  useEffect(() => {
    if (isGeneratorOn) {
      const scheduleNextNote = () => {
        // Random time intervals (between 3.5s and 6.5s) to represent organic human phrasing
        const waitTime = 3000 + Math.random() * 3200;
        
        generatorTimerRef.current = setTimeout(() => {
          if (!isGeneratorOn) return;

          // Pick a random note from the Pentatonic Scale
          const randomNoteIdx = Math.floor(Math.random() * pentatonicNotes.length);
          const note = pentatonicNotes[randomNoteIdx];
          
          setIsPlayingNote(randomNoteIdx);
          const synthStyle = activeDroneStyle === 'zen' ? 'zen' : activeDroneStyle === 'starlight' ? 'starlight' : 'celestial';
          
          audioEngine.playSynthesizedBell(note.frequency, synthStyle);

          setTimeout(() => {
            setIsPlayingNote((prev) => (prev === randomNoteIdx ? null : prev));
          }, 350);

          scheduleNextNote(); // chain recursive scheduled triggers
        }, waitTime);
      };

      scheduleNextNote();
    } else {
      if (generatorTimerRef.current) {
        clearTimeout(generatorTimerRef.current);
        generatorTimerRef.current = null;
      }
    }

    return () => {
      if (generatorTimerRef.current) {
        clearTimeout(generatorTimerRef.current);
      }
    };
  }, [isGeneratorOn, activeDroneStyle]);

  return (
    <div className="flex flex-col gap-4 bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
            <Music className="w-4 h-4 text-purple-400" />
            3. Synthesizers & Infinite Generative Flow
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Trigger clean harmonic steel notes manually, or activate the Generative Composer for a never-ending serene melodic soundscape.
          </p>
        </div>

        {/* Generator Controls */}
        <div className="flex items-center gap-2">
          <button
            id={`composer-drone-celestial`}
            onClick={() => onDroneStyleChange(activeDroneStyle === 'celestial' ? 'none' : 'celestial')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 cursor-pointer ${
              activeDroneStyle === 'celestial'
                ? 'bg-sky-950/50 border-sky-800/40 text-sky-400'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
            }`}
          >
            CELESTIAL DRONE
          </button>
          
          <button
            id={`composer-drone-zen`}
            onClick={() => onDroneStyleChange(activeDroneStyle === 'zen' ? 'none' : 'zen')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 cursor-pointer ${
              activeDroneStyle === 'zen'
                ? 'bg-indigo-950/50 border-indigo-800/40 text-indigo-400'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
            }`}
          >
            DEEP ZEN DRONE
          </button>

          <button
            id={`composer-autopilot`}
            onClick={() => setIsGeneratorOn(!isGeneratorOn)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 cursor-pointer ${
              isGeneratorOn
                ? 'bg-fuchsia-950 border-fuchsia-700 text-fuchsia-400 font-semibold shadow-md shadow-fuchsia-950/20'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
            }`}
          >
            <Shuffle className={`w-3.5 h-3.5 ${isGeneratorOn ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
            <span>{isGeneratorOn ? 'COMPOSER ACTIVE' : 'AUTOPILOT COMPOSER'}</span>
          </button>
        </div>
      </div>

      {/* Manual notes keyboard grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-12 gap-2 mt-1">
        {pentatonicNotes.map((note, idx) => {
          const isTriggered = isPlayingNote === idx;

          return (
            <button
              id={`syntoid-key-${idx}`}
              key={idx}
              onClick={() => handleNotePlay(note, idx)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-150 cursor-pointer group select-none relative overflow-hidden ${
                isTriggered
                  ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-indigo-400 scale-[0.96] shadow-sm'
                  : `bg-slate-950/50 hover:border-slate-700 border-slate-800/80`
              }`}
            >
              {/* Hot glow active background */}
              <div className={`absolute inset-0 bg-radial from-current to-transparent opacity-0 transition-opacity duration-300 pointer-events-none group-hover:opacity-5 ${note.colorClass}`} />

              <span className={`text-[9px] font-mono tracking-wider font-semibold opacity-50 ${isTriggered ? 'text-indigo-400' : 'text-slate-500'}`}>
                {Math.round(note.frequency)} Hz
              </span>

              <h4 className={`text-xs font-bold mt-1.5 transition-colors duration-150 ${
                isTriggered ? 'text-indigo-200' : 'text-slate-300 group-hover:text-slate-100'
              }`}>
                {note.label.split(' ')[0]}
              </h4>

              <span className={`text-[8px] font-mono uppercase mt-0.5 opacity-60 leading-tight scale-[0.9] block ${note.colorClass.split(' ')[1]}`}>
                {note.label.split(' ')[1] || 'TONE'}
              </span>

              {/* Glowing active indicator dot */}
              {isTriggered && (
                <span className="absolute top-1 right-2 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
