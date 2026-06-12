import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { Play, Pause, RefreshCw, Star } from 'lucide-react';

interface VisualizerProps {
  isPlaying: boolean;
}

export default function BrainwaveVisualizer({ isPlaying }: VisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 260 });
  const [breathingPhase, setBreathingPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [breathingProgress, setBreathingProgress] = useState(0); // 0 to 100%

  // Track breathing pattern (Box Breathing: 4s Inhale, 4s Hold, 4s Exhale, 4s Hold)
  useEffect(() => {
    let breathTimer: NodeJS.Timeout;
    const intervalMs = 50; // smooth update every 50ms (20fps)
    const phaseDuration = 4000; // 4 seconds per phase
    let elapsed = 0;

    const tick = () => {
      elapsed += intervalMs;
      const progress = (elapsed / phaseDuration) * 100;
      setBreathingProgress(Math.min(progress, 100));

      if (elapsed >= phaseDuration) {
        elapsed = 0;
        setBreathingPhase((prev) => {
          switch (prev) {
            case 'Inhale': return 'Hold';
            case 'Hold': return 'Exhale';
            case 'Exhale': return 'Rest';
            case 'Rest': return 'Inhale';
            default: return 'Inhale';
          }
        });
      }
    };

    breathTimer = setInterval(tick, intervalMs);
    return () => clearInterval(breathTimer);
  }, []);

  // Set up container size listener using ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setDimensions({
        width: Math.max(width, 100),
        height: Math.max(height, 200),
      });
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Graphic rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Array<{ x: number; y: number; size: number; speedY: number; angle: number; speedAngle: number; colorHue: number }> = [];

    // Initialize decorative ambient particles
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * dimensions.width,
        y: Math.random() * dimensions.height,
        size: Math.random() * 2 + 1,
        speedY: -(Math.random() * 0.4 + 0.1),
        angle: Math.random() * Math.PI * 2,
        speedAngle: Math.random() * 0.02 - 0.01,
        colorHue: Math.random() * 60 + 180, // blue to lavender
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      const isAudioActive = isPlaying && audioEngine.analyser && audioEngine.ctx && audioEngine.ctx.state !== 'suspended';
      let bufferLength = 0;
      let dataArray = new Uint8Array(0);

      if (isAudioActive && audioEngine.analyser) {
        bufferLength = audioEngine.analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        audioEngine.analyser.getByteFrequencyData(dataArray);
      }

      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;

      // 1. Draw glowing grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      
      // Draw grid lines
      const gridSize = 40;
      for (let x = 0; x < dimensions.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, dimensions.height);
        ctx.stroke();
      }
      for (let y = 0; y < dimensions.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(dimensions.width, y);
        ctx.stroke();
      }

      // 2. Draw procedural particle system acting as a warm backdrop
      particles.forEach((p) => {
        // float particles upwards
        p.y += p.speedY;
        p.angle += p.speedAngle;
        if (p.y < -10) {
          p.y = dimensions.height + 10;
          p.x = Math.random() * dimensions.width;
        }

        // Apply slight horizontal weaving
        const xOffset = Math.sin(p.angle) * 0.4;
        
        ctx.fillStyle = `hsla(${p.colorHue}, 70%, 75%, ${isAudioActive ? 0.35 : 0.15})`;
        ctx.beginPath();
        ctx.arc(p.x + xOffset, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Draw Beautiful Central Neuro-resonance Waves
      if (isAudioActive && dataArray.length > 0) {
        // Render detailed circular ring visualizer (sacred geometry representation)
        const numBars = 120;
        const innerRadius = 55;
        
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#06b6d4'; // teal

        ctx.beginPath();
        for (let i = 0; i < numBars; i++) {
          // distribute lines radially
          const angle = (i / numBars) * Math.PI * 2;
          
          // Pull frequency data (taking lower/middle frequencies where energy lies)
          const dataIdx = Math.floor((i / numBars) * (bufferLength * 0.45));
          const freqValue = dataArray[dataIdx] || 0;
          const amplitude = (freqValue / 255.0) * 45; // amplitude offset
          
          const r = innerRadius + amplitude;
          const x1 = centerX + Math.cos(angle) * innerRadius;
          const y1 = centerY + Math.sin(angle) * innerRadius;
          const x2 = centerX + Math.cos(angle) * r;
          const y2 = centerY + Math.sin(angle) * r;

          // Multi-color sweep gradient
          const hue = 190 + (i / numBars) * 70; // 190 (cyan) through 260 (purple)
          ctx.strokeStyle = `hsla(${hue}, 85%, 65%, ${0.2 + (freqValue / 255)})`;
          ctx.lineWidth = 1.8 + (amplitude * 0.05);
          
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.shadowBlur = 0; // reset shadow for next items

        // Render continuous sinus wave flowing across the screen (Neuropattern wave)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)'; // indigo
        ctx.lineWidth = 2.5;
        for (let x = 0; x < dimensions.width; x += 3) {
          // Synthesize multiple beautiful sine waves matching physical frequencies
          const index = Math.floor((x / dimensions.width) * (bufferLength * 0.15));
          const energy = dataArray[index] ? (dataArray[index] / 255) * 20 : 5;
          const y = centerY + Math.sin(x * 0.02 + Date.now() * 0.0035) * (12 + energy) + Math.cos(x * 0.008 + Date.now() * 0.001) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)'; // sky-blue
        ctx.lineWidth = 1.5;
        for (let x = 0; x < dimensions.width; x += 3) {
          const index = Math.floor((x / dimensions.width) * (bufferLength * 0.08));
          const energy = dataArray[index] ? (dataArray[index] / 255) * 15 : 4;
          const y = centerY - Math.cos(x * 0.025 - Date.now() * 0.004) * (10 + energy) + Math.sin(x * 0.005 + Date.now() * 0.0007) * 6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Idle calming aesthetic: render breathing circles (sacred torus pattern)
        const baseRadius = 55;
        const breathFriction = Math.sin(Date.now() * 0.0015); // gentle breathing float
        const currentRadius = baseRadius + breathFriction * 10;

        ctx.shadowBlur = 8;
        ctx.shadowColor = '#6366f1';

        // Draw multiple overlapping transparent rings
        for (let step = 0; step < 5; step++) {
          const angleOffset = (step / 5) * Math.PI * 2;
          const circleX = centerX + Math.cos(angleOffset + Date.now() * 0.0002) * 8;
          const circleY = centerY + Math.sin(angleOffset + Date.now() * 0.0002) * 8;

          ctx.beginPath();
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 + (step * 0.04)})`;
          ctx.lineWidth = 1.2;
          ctx.arc(circleX, circleY, currentRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;

        // Overlay central soft glowing core
        ctx.beginPath();
        const fillGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, currentRadius * 0.6);
        fillGradient.addColorStop(0, 'rgba(14, 165, 233, 0.15)');
        fillGradient.addColorStop(1, 'rgba(30, 41, 59, 0)');
        ctx.fillStyle = fillGradient;
        ctx.arc(centerX, centerY, currentRadius * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw clinical breathing text guide directly on top of the visualizer canvas
      ctx.font = '500 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      
      const subTextColors: Record<string, string> = {
        'Inhale': 'rgba(14, 165, 233, 0.85)', // Sky blue
        'Hold': 'rgba(234, 179, 8, 0.85)',   // Amber gold
        'Exhale': 'rgba(99, 102, 241, 0.85)', // Indigo
        'Rest': 'rgba(168, 85, 247, 0.85)'   // Purple
      };
      
      ctx.fillStyle = subTextColors[breathingPhase] || 'rgba(148, 163, 184, 0.8)';
      ctx.fillText(`${breathingPhase.toUpperCase()} • ${Math.round(4 - (breathingProgress/100)*4)}s`, centerX, centerY - 2);

      ctx.font = '400 9px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.fillText(`BOX BREATHING ALIGNMENT`, centerX, centerY + 14);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, dimensions, breathingPhase, breathingProgress]);

  // Color mappings for the outer breathing ring
  const ringColors: Record<string, string> = {
    'Inhale': 'border-sky-500/50 shadow-sky-500/30 text-sky-400',
    'Hold': 'border-amber-500/50 shadow-amber-500/30 text-amber-400',
    'Exhale': 'border-indigo-500/50 shadow-indigo-500/30 text-indigo-400',
    'Rest': 'border-purple-500/50 shadow-purple-500/30 text-purple-400',
  };

  return (
    <div className="relative flex flex-col items-center bg-slate-950/40 p-4 rounded-xl border border-slate-800/60 overflow-hidden w-full group">
      {/* Visual Canvas Rendering Frame */}
      <div id="visualizer-container" ref={containerRef} className="relative w-full h-[220px] rounded-lg bg-slate-950/80 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="absolute inset-0 block w-full h-full pointer-events-none"
        />

        {/* Floating Calibration Indicators */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          <span className="font-mono text-[9px] text-slate-400 tracking-wider">
            {isPlaying ? 'resonance: ACTIVE' : 'resonance: CHANNELS_CALIBRATED'}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-900/60 leading-none px-2 py-0.5 rounded border border-slate-800/40">
          <RefreshCw className={`w-2.5 h-2.5 text-slate-400 ${isPlaying ? 'animate-spin' : ''}`} />
          <span className="font-mono text-[9px] text-slate-400 leading-none">432Hz</span>
        </div>
      </div>

      {/* Breathing Coach Interactive Bar */}
      <div className="w-full mt-4 flex items-center justify-between bg-slate-900/80 p-3 rounded-lg border border-slate-800/40 gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-medium text-slate-300">Autonomic Balancing Coach</span>
            <span className="text-[10px] text-slate-400 font-mono">EEG Coherence</span>
          </div>

          <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-75 ${
                breathingPhase === 'Inhale' ? 'bg-sky-500' :
                breathingPhase === 'Hold' ? 'bg-amber-400' :
                breathingPhase === 'Exhale' ? 'bg-indigo-500' : 'bg-purple-500'
              }`}
              style={{ width: `${breathingProgress}%` }}
            />
          </div>
        </div>

        <div className={`px-2.5 py-1.5 rounded-md border text-center transition-all duration-300 pointer-events-none max-w-[80px] w-full ${ringColors[breathingPhase]}`}>
          <div className="text-[9px] font-mono leading-none tracking-widest text-slate-400">STATE</div>
          <div className="text-xs font-bold leading-tight mt-0.5 truncate">{breathingPhase}</div>
        </div>
      </div>
    </div>
  );
}
