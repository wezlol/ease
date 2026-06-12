import React, { useEffect, useState } from 'react';
import { audioEngine } from './lib/audioEngine';
import { BrainwaveType, SoundPreset } from './types';
import BrainwaveVisualizer from './components/BrainwaveVisualizer';
import BinauralSelector from './components/BinauralSelector';
import SolfeggioFrequencies from './components/SolfeggioFrequencies';
import AmbientKeyboard from './components/AmbientKeyboard';
import MixerBoard from './components/MixerBoard';
import SciencePanel from './components/SciencePanel';
import { Play, Pause, Save, Trash2, Heart, Check, HelpCircle, Activity, Info } from 'lucide-react';

// pre-mode definitions
const builtInPresets: SoundPreset[] = [
  {
    id: 'deep-sleep-calibration',
    name: 'Dreamless Delta Sleep',
    description: 'Calibrated to 2.5Hz to stimulate physical sleep recovery and release cellular fatigue.',
    binauralType: BrainwaveType.DELTA,
    binauralCarrier: 130,
    solfeggioFreq: 396, // grounding
    ambientToneId: 'zen',
    volumes: {
      master: 0.7,
      binaural: 0.85,
      solfeggio: 0.35,
      ambient: 0.55,
      ocean: 0.85,
      rain: 0.5,
      breeze: 0.3,
    }
  },
  {
    id: 'theta-meditation',
    name: 'Twilight Theta Astral',
    description: 'Calibrated to 6.0Hz to encourage vivid dream memory access and deep intuitive states.',
    binauralType: BrainwaveType.THETA,
    binauralCarrier: 140,
    solfeggioFreq: 639, // connecting relationship
    ambientToneId: 'celestial',
    volumes: {
      master: 0.8,
      binaural: 0.9,
      solfeggio: 0.55,
      ambient: 0.60,
      ocean: 0.50,
      rain: 0.25,
      breeze: 0.45,
    }
  },
  {
    id: 'alpha-creativity',
    name: 'Resonant Alpha Flow',
    description: 'Calibrated to 10Hz to soothe stress and establish high levels of peaceful alertness.',
    binauralType: BrainwaveType.ALPHA,
    binauralCarrier: 150,
    solfeggioFreq: 528, // DNA healing / molecular cellular balance
    ambientToneId: 'celestial',
    volumes: {
      master: 0.85,
      binaural: 0.75,
      solfeggio: 0.65,
      ambient: 0.7,
      ocean: 0.45,
      rain: 0.15,
      breeze: 0.35,
    }
  },
  {
    id: 'beta-reasoning',
    name: 'Analytical Beta Focus',
    description: 'Calibrated to 18Hz to promote logical problem solving, alertness, and fast reading. paired with 852Hz.',
    binauralType: BrainwaveType.BETA,
    binauralCarrier: 170,
    solfeggioFreq: 852, // intuition & deep wisdom
    ambientToneId: 'none',
    volumes: {
      master: 0.9,
      binaural: 0.65,
      solfeggio: 0.4,
      ambient: 0.0,
      ocean: 0.15,
      rain: 0.75,
      breeze: 0.3,
    }
  },
  {
    id: 'gamma-transcendental',
    name: 'Consolidated Gamma Binding',
    description: 'Calibrated to 40Hz to bind sensory perceptions together and fire hyper-focused brain circuits.',
    binauralType: BrainwaveType.GAMMA,
    binauralCarrier: 120,
    solfeggioFreq: 963, // crown / oneness
    ambientToneId: 'starlight',
    volumes: {
      master: 0.85,
      binaural: 0.8,
      solfeggio: 0.45,
      ambient: 0.75,
      ocean: 0.2,
      rain: 0.0,
      breeze: 0.25,
    }
  }
];

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Custom synthesizer default volume states
  const [volumes, setVolumes] = useState({
    master: 0.75,
    binaural: 0.65,
    solfeggio: 0.4,
    ambient: 0.5,
    ocean: 0.4,
    rain: 0.2,
    breeze: 0.35,
  });

  const [binauralType, setBinauralType] = useState<BrainwaveType>(BrainwaveType.ALPHA);
  const [carrier, setCarrier] = useState(150);
  const [solfeggioFreq, setSolfeggioFreq] = useState(528); // Standard Cellular Healing freq
  const [ambientStyle, setAmbientStyle] = useState('celestial');

  // Custom User Presets State
  const [customPresets, setCustomPresets] = useState<SoundPreset[]>([]);
  const [newPresetName, setNewPresetName] = useState('');
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>('alpha-creativity');

  // Load custom presets from localStorage on initial render
  useEffect(() => {
    try {
      const stored = localStorage.getItem('neuro_resonance_presets');
      if (stored) {
        setCustomPresets(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load custom presets', e);
    }
  }, []);

  // Update backend audio engine whenever volumes, rates, or elements adjust
  useEffect(() => {
    if (isPlaying) {
      audioEngine.updateVolumes(volumes);
    }
  }, [volumes, isPlaying]);

  useEffect(() => {
    audioEngine.setBinaural(binauralType, carrier);
  }, [binauralType, carrier]);

  useEffect(() => {
    audioEngine.setSolfeggio(solfeggioFreq);
  }, [solfeggioFreq]);

  useEffect(() => {
    audioEngine.setAmbientStyle(ambientStyle);
  }, [ambientStyle]);

  // Handle master toggle trigger (smoothes transitions)
  const handleTogglePlay = async () => {
    if (!isPlaying) {
      // Lazy unlocks the Web Audio API Context (Safe security guidelines)
      setIsPlaying(true);
      await audioEngine.togglePlayback(true);
      audioEngine.setBinaural(binauralType, carrier);
      audioEngine.setSolfeggio(solfeggioFreq);
      audioEngine.setAmbientStyle(ambientStyle);
      audioEngine.updateVolumes(volumes);
    } else {
      setIsPlaying(false);
      await audioEngine.togglePlayback(false);
    }
  };

  // Preset Applicator
  const handleApplyPreset = (preset: SoundPreset) => {
    setActivePresetId(preset.id);
    setVolumes(preset.volumes);
    setBinauralType(preset.binauralType);
    setCarrier(preset.binauralCarrier || 150);
    setSolfeggioFreq(preset.solfeggioFreq);
    setAmbientStyle(preset.ambientToneId);

    // If audio is running, instantly transition parameters
    if (isPlaying) {
      audioEngine.updateVolumes(preset.volumes);
      audioEngine.setBinaural(preset.binauralType, preset.binauralCarrier || 150);
      audioEngine.setSolfeggio(preset.solfeggioFreq);
      audioEngine.setAmbientStyle(preset.ambientToneId);
    }
  };

  // Saving a custom blend
  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;

    const newPreset: SoundPreset = {
      id: `custom_${Date.now()}`,
      name: newPresetName.trim(),
      description: 'Custom formulated cognitive recipe.',
      binauralType,
      binauralCarrier: carrier,
      solfeggioFreq,
      ambientToneId: ambientStyle,
      volumes: { ...volumes },
      isCustom: true
    };

    const updated = [...customPresets, newPreset];
    setCustomPresets(updated);
    localStorage.setItem('neuro_resonance_presets', JSON.stringify(updated));
    setActivePresetId(newPreset.id);
    setNewPresetName('');
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  // Deleting custom presets
  const handleDeletePreset = (id: string, event: React.MouseEvent) => {
    event.stopPropagation(); // prevent applying preset on click
    const filtered = customPresets.filter(p => p.id !== id);
    setCustomPresets(filtered);
    localStorage.setItem('neuro_resonance_presets', JSON.stringify(filtered));
    if (activePresetId === id) {
      setActivePresetId('alpha-creativity');
    }
  };

  const handleVolumeChange = (channel: string, value: number) => {
    setVolumes(prev => ({ ...prev, [channel]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Absolute background grid overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-950/20 via-slate-950 to-slate-950 pointer-events-none z-0" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 z-10 relative flex flex-col gap-6">
        
        {/* HEADER BRANDING BANNER */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-900/30 p-6 rounded-2xl border border-slate-800/45 shadow-sm">
          <div className="flex-1 text-center md:text-left">
            <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-bold bg-indigo-950/40 px-3.5 py-1.5 rounded-full border border-indigo-900/30">
              ACADEMIC COGNITIVE BIOPHYSICS
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3 text-slate-100">
              Neuro-Resonance Synthesizer
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Unlock brainwave entrainment through clinical auditory signals. Mix procedural LFO sounds, Solfeggio standing-waves, and ambient pad synthesizers built on pure physics.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Realtime Safety/Warning Flag */}
            <div className="hidden lg:flex items-center gap-2 text-[10px] text-slate-400 max-w-[210px] leading-tight font-mono bg-slate-950/70 p-3 rounded-xl border border-slate-800/40">
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
              <span>STRICT STEREO MANDATOR: Headphones are required to generate the differential binaural wave.</span>
            </div>

            {/* Central Giant Power Audio Engine Switch */}
            <button
              id="global-play-trigger"
              onClick={handleTogglePlay}
              className={`flex items-center gap-2.5 px-6 py-4 rounded-xl font-bold transition-all duration-300 shadow-md cursor-pointer hover:scale-[1.03] active:scale-[0.98] ${
                isPlaying
                  ? 'bg-gradient-to-r from-red-650 to-rose-600 hover:from-red-650 hover:to-rose-500 shadow-rose-950/40 text-white font-extrabold ring-[3px] ring-rose-500/10'
                  : 'bg-gradient-to-r from-sky-655 to-indigo-650 hover:from-sky-700 hover:to-indigo-500 shadow-indigo-950/40 text-slate-100 font-bold ring-[3px] ring-sky-500/10'
              }`}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current text-white animate-pulse" /> : <Play className="w-5 h-5 fill-current text-slate-100" />}
              <span className="tracking-wide">
                {isPlaying ? 'PAUSE AUDITORY RESONANCE' : 'ACTIVATE SOUND RESIDENCE'}
              </span>
            </button>
          </div>
        </header>

        {/* NEURO-CALIBRATORS PRESET PROFILE SELECTOR PANEL */}
        <section className="bg-slate-900/20 p-4.5 rounded-2xl border border-slate-800/35">
          <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold block mb-3">
            Pre-Calibrated EEG Coherence Profiles
          </span>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {builtInPresets.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  id={`preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`p-3 rounded-lg border text-left transition-all duration-300 relative cursor-pointer group hover:scale-[1.01] ${
                    isActive
                      ? 'bg-slate-900/90 border-sky-500/30 text-white shadow-md'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700/80 hover:bg-slate-950/75'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className={`text-[9px] font-mono tracking-widest uppercase font-bold ${
                      isActive ? 'text-sky-400' : 'text-slate-500'
                    }`}>
                      {preset.binauralType}
                    </span>
                    {isActive ? <Check className="w-3 h-3 text-sky-400" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />}
                  </div>
                  <h3 className={`text-xs font-bold leading-tight mt-1.5 ${
                    isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}>
                    {preset.name}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 leading-normal opacity-70 group-hover:opacity-100 font-sans">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* TOP INTERACTION SPLIT GRID: VISUALIZER + MIXER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: VISUALIZER ENGINE AND SAVE-MIX SECTION */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* EEG Visualizer */}
            <div className="flex-1">
              <BrainwaveVisualizer isPlaying={isPlaying} />
            </div>

            {/* Custom Formula Saver Box */}
            <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 flex flex-col gap-4">
              <div>
                <h2 className="text-xs font-bold tracking-wide uppercase text-slate-300 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-indigo-400" />
                  Save Custom Acoustic Formulas
                </h2>
                <p className="text-[10px] text-slate-400">
                  Seal your customized levels, frequencies, and ambient drones to local memory.
                </p>
              </div>

              {/* Form to submit name */}
              <form onSubmit={handleSavePreset} className="flex gap-2">
                <input
                  type="text"
                  maxLength={25}
                  placeholder="Formula name (e.g. Pineal Study)"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="flex-1 bg-slate-950 p-2 text-xs rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 text-slate-100 placeholder-slate-600 font-medium"
                />
                <button
                  id="preset-save-submit"
                  type="submit"
                  disabled={!newPresetName.trim()}
                  className="p-2 bg-indigo-650 hover:bg-indigo-500 disabled:opacity-40 rounded-lg text-white font-bold text-xs flex items-center justify-center gap-1 transition-all transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>SAVE</span>
                </button>
              </form>

              {isSavedSuccess && (
                <div className="text-[10px] text-emerald-400 font-mono text-center leading-none">
                  ✔ Custom formula successfully logged to local database.
                </div>
              )}

              {/* Saved custom presets ledger */}
              {customPresets.length > 0 ? (
                <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {customPresets.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleApplyPreset(preset)}
                        className={`flex items-center justify-between p-2 rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                          isActive
                            ? 'bg-slate-950 border-indigo-650 text-slate-100 shadow-sm'
                            : 'bg-slate-950/40 border-slate-800/60 text-slate-400 hover:bg-slate-950 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-400 opacity-100' : 'opacity-10'}`} />
                          <span className="text-xs font-bold font-mono truncate">{preset.name}</span>
                          <span className="text-[9px] bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-indigo-400 uppercase font-mono">
                            {preset.binauralType}
                          </span>
                        </div>
                        
                        <button
                          id={`preset-delete-${preset.id}`}
                          onClick={(e) => handleDeletePreset(preset.id, e)}
                          className="p-1 hover:bg-rose-950/40 text-slate-500 hover:text-rose-400 rounded transition-colors"
                          title="Delete formula"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-2.5 bg-slate-950/20 border border-dashed border-slate-800 rounded-lg text-slate-600 text-[10px]">
                  No custom formulas recorded yet. Formulate yours above.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: THE ACOUSTIC MIXING CONSOLE */}
          <div className="lg:col-span-7 flex flex-col">
            <MixerBoard volumes={volumes} onVolumeChange={handleVolumeChange} />
          </div>
        </div>

        {/* SEQUENCED DEEP SELECTION GRID COMPONENTS */}
        <div className="flex flex-col gap-6">
          {/* STEP 1: AUDITORY DRIVING BINAURAL GRID */}
          <div>
            <BinauralSelector
              selectedType={binauralType}
              carrierFreq={carrier}
              onTypeChange={setBinauralType}
              onCarrierChange={setCarrier}
            />
          </div>

          {/* STEP 2: SOLFEGGIO FREQUENCY GRID */}
          <div>
            <SolfeggioFrequencies
              selectedFreq={solfeggioFreq}
              onFreqChange={setSolfeggioFreq}
            />
          </div>

          {/* STEP 3: AMBIENT DRONE SYNTH KEYBOARD AND COMPSOER */}
          <div>
            <AmbientKeyboard
              activeDroneStyle={ambientStyle}
              onDroneStyleChange={setAmbientStyle}
            />
          </div>

          {/* STEP 4: ACADEMIC SCIENCE PANEL */}
          <div>
            <SciencePanel />
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-slate-900/60 bg-slate-950/80 p-5 mt-12 text-slate-400 font-mono text-[10px] tracking-wide relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
            <span>NEURO RESONANCE SYSTEM V2.5.4 • CHANNELS SYNCHRONIZED</span>
          </div>
          <div>
            <span>FORMULATED EXCLUSIVELY VIA WEB AUDIO LOGISTICS LABS</span>
          </div>
          <div className="text-slate-500 flex items-center gap-1">
            <span>A4 = 432Hz Core Tuning Matrix</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
