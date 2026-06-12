import { Volume2, VolumeX, Flame, Waves, CloudRain, Wind, Radio, Music, Sun } from 'lucide-react';

interface MixerBoardProps {
  volumes: {
    master: number;
    binaural: number;
    solfeggio: number;
    ambient: number;
    ocean: number;
    rain: number;
    breeze: number;
  };
  onVolumeChange: (channel: string, value: number) => void;
}

export default function MixerBoard({ volumes, onVolumeChange }: MixerBoardProps) {
  
  const channels = [
    {
      id: 'master',
      name: 'Master Output',
      icon: <Volume2 className="w-4 h-4 text-emerald-400" />,
      desc: 'Overall gain limiter',
      accentColor: 'accent-emerald-500',
    },
    {
      id: 'binaural',
      name: 'Binaural Beats',
      icon: <Radio className="w-4 h-4 text-sky-400" />,
      desc: 'Offset brainwave entrainer',
      accentColor: 'accent-sky-500',
    },
    {
      id: 'solfeggio',
      name: 'Solfeggio Tone',
      icon: <Sun className="w-4 h-4 text-amber-400" />,
      desc: 'Selected healing grid frequency',
      accentColor: 'accent-amber-500',
    },
    {
      id: 'ambient',
      name: 'Continuous Drone',
      icon: <Music className="w-4 h-4 text-purple-400" />,
      desc: 'Pads & celestial harmonies',
      accentColor: 'accent-purple-500',
    },
    {
      id: 'ocean',
      name: 'Ocean Waves',
      icon: <Waves className="w-4 h-4 text-cyan-400" />,
      desc: 'LFO sweeping white noise',
      accentColor: 'accent-cyan-500',
    },
    {
      id: 'rain',
      name: 'Forest Rain',
      icon: <CloudRain className="w-4 h-4 text-blue-400" />,
      desc: 'Highpass brown noise droplets',
      accentColor: 'accent-blue-500',
    },
    {
      id: 'breeze',
      name: 'Wind Breeze',
      icon: <Wind className="w-4 h-4 text-teal-400" />,
      desc: 'Slow-sweeping forest wind',
      accentColor: 'accent-teal-500',
    }
  ];

  const handleMuteToggle = (channelId: string, currentVal: number) => {
    // If greater than 0, store 0 (mute), otherwise restore to 0.5
    onVolumeChange(channelId, currentVal > 0 ? 0 : 0.6);
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 h-full justify-between">
      <div>
        <h2 className="text-base font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
          <Volume2 className="w-4 h-4 text-indigo-400" />
          Acoustic Mixing Console
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Tweak individual channels. Balance procedural elements to design your customized cognitive focus recipe.
        </p>
      </div>

      <div className="flex flex-col gap-3 ml-0.5 mt-2">
        {channels.map((channel) => {
          const value = (volumes as any)[channel.id] ?? 0;
          const isMuted = value === 0;

          return (
            <div
              key={channel.id}
              className={`flex items-center gap-4 bg-slate-950/40 p-3.5 rounded-xl border transition-all duration-300 ${
                isMuted
                  ? 'border-slate-900 opacity-60'
                  : channel.id === 'master'
                  ? 'border-emerald-900/40 bg-emerald-950/5'
                  : 'border-slate-800/70 hover:border-slate-800'
              }`}
            >
              {/* Channel Mute Button */}
              <button
                id={`mixer-mute-${channel.id}`}
                onClick={() => handleMuteToggle(channel.id, value)}
                className={`p-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                  isMuted
                    ? 'bg-red-950/20 border-red-900/30 text-rose-500'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : channel.icon}
              </button>

              {/* Slider Meta details */}
              <div className="flex-1 min-w-[120px]">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={`${isMuted ? 'text-slate-500' : 'text-slate-200'}`}>
                    {channel.name}
                  </span>
                  <span className={`font-mono text-[10px] ${isMuted ? 'text-slate-600' : 'text-slate-400'}`}>
                    {isMuted ? '-∞ dB' : `${Math.round(value * 100)}%`}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 max-w-[200px] truncate">
                  {channel.desc}
                </div>
              </div>

              {/* Slider Input */}
              <div className="flex-2 w-full max-w-[220px]">
                <input
                  id={`volume-${channel.id}`}
                  type="range"
                  min="0"
                  max="1.0"
                  step="0.05"
                  value={value}
                  onChange={(e) => onVolumeChange(channel.id, parseFloat(e.target.value))}
                  className={`w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer ${channel.accentColor}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
