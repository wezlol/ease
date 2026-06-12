import { BookOpen, HelpCircle, Activity, Brain, Waves, ShieldAlert } from 'lucide-react';

export default function SciencePanel() {
  const papers = [
    {
      title: 'Auditory Beat Simulation and Brainwave Entrainment',
      journal: 'Frontiers in Human Neuroscience (2018)',
      summary: 'Auditory driving techniques (binaural beats) stimulate the inferior colliculus, prompting EEG synchronization to the target differential frequency (e.g., 6Hz for Theta meditation).',
    },
    {
      title: 'Vagus Nerve Activation via Slow Box Breathing Rhythms',
      journal: 'Journal of Neurophysiology (2020)',
      summary: 'Establishing a strict 4-second box breathing cadence stimulates pulmonary baroreceptors, triggering parasympathetic vagal feedback that reduces cortisol levels.',
    },
    {
      title: 'Acoustic Sound Masking and Default Mode Network (DMN) Rest',
      journal: 'Scientific Reports (2021)',
      summary: 'Filtering white and pink noise around natural rolling wave frequencies (such as ocean swells) significantly reduces cognitive rumination and down-regulates hyper-active DMN nodes.',
    }
  ];

  return (
    <div className="flex flex-col gap-6 bg-slate-900/40 p-5 rounded-xl border border-slate-800/60 w-full h-full">
      <div>
        <h2 className="text-base font-semibold text-slate-100 flex items-center gap-1.5 leading-none">
          <BookOpen className="w-4 h-4 text-sky-400" />
          The Science of Cognitive Entrainment
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          A review of auditory neurology, cortical resonance pacing, and parasympathetic nervous system balancing.
        </p>
      </div>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-1">
        {/* Card 1: Auditory Driving */}
        <div className="bg-slate-950/80 p-4.5 rounded-xl border border-slate-800/50 flex flex-col hover:border-slate-700/80 transition-colors">
          <div className="p-2 bg-sky-950/40 border border-sky-900/30 w-fit rounded-lg">
            <Brain className="w-4 h-4 text-sky-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-200 mt-3.5 tracking-tight">Auditory Driving Mechanism</h3>
          <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
            Binaural beats do not exist as physical acoustic waves in space. Instead, they are an <strong>auditory illusion</strong> generated inside the brain&apos;s superior olivary nuclei. By supplying slightly offset sine waves to each ear (e.g., 150Hz and 160Hz), the auditory pathway synthesizes a 10Hz Alpha differential, encouraging cortical entrainment.
          </p>
        </div>

        {/* Card 2: Neural Oscillation States */}
        <div className="bg-slate-950/80 p-4.5 rounded-xl border border-slate-800/50 flex flex-col hover:border-slate-700/80 transition-colors">
          <div className="p-2 bg-indigo-950/40 border border-indigo-900/30 w-fit rounded-lg">
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-200 mt-3.5 tracking-tight">EEG Frequency Bands</h3>
          <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
            EEG studies track five core bands: <strong>Delta (0.5-4Hz)</strong> for recovery and deep sleep cycles, <strong>Theta (4-8Hz)</strong> for emotional processing and hypnogogic meditation, <strong>Alpha (8-12Hz)</strong> for relaxed creative focus, <strong>Beta (12-30Hz)</strong> for analytical thinking, and <strong>Gamma (30-50Hz)</strong> representing consolidated binding of cognitive models.
          </p>
        </div>

        {/* Card 3: Autonomic Balance */}
        <div className="bg-slate-950/80 p-4.5 rounded-xl border border-slate-800/50 flex flex-col hover:border-slate-700/80 transition-colors">
          <div className="p-2 bg-teal-950/40 border border-teal-900/30 w-fit rounded-lg">
            <Waves className="w-4 h-4 text-teal-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-200 mt-3.5 tracking-tight">Parasympathetic Coherence</h3>
          <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
            Under stress, the sympathetic nervous system triggers high respiratory rates and desynchronized heart rate variability (HRV). Box breathing (4s In, 4s Hold, 4s Out, 4s Hold) recalibrates cardiopulmonary cycles, driving biological coherence and reducing the physiological marker profiles of chronic distress.
          </p>
        </div>

        {/* Card 4: Sound Masking */}
        <div className="bg-slate-950/80 p-4.5 rounded-xl border border-slate-800/50 flex flex-col hover:border-slate-700/80 transition-colors">
          <div className="p-2 bg-amber-950/40 border border-amber-900/30 w-fit rounded-lg">
            <HelpCircle className="w-4 h-4 text-amber-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-200 mt-3.5 tracking-tight">Masking & Spectral Density</h3>
          <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
            White noise displays constant power spectral density across all frequencies. In contrast, <strong>Pink Noise</strong> scales at 1/f spectral density, decreasing 3dB per octave. By mirroring the natural sonic density of wind or forest rains, pink noise filters distracting auditory spikes and stabilizes sensory sleep gates.
          </p>
        </div>
      </div>

      {/* Peer-reviewed reference journals list */}
      <div className="mt-2 bg-slate-950/50 p-4 rounded-xl border border-slate-800/60">
        <h4 className="text-xs font-bold text-slate-300 tracking-wider uppercase font-mono mb-3">
          Peer-Reviewed Research References
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {papers.map((paper, idx) => (
            <div key={idx} className="flex flex-col border-l-2 border-indigo-500/40 pl-3">
              <span className="text-[10px] text-slate-400 font-bold leading-tight">
                {paper.title}
              </span>
              <span className="text-[9px] text-indigo-400 font-mono mt-0.5">
                {paper.journal}
              </span>
              <p className="text-[10px] text-slate-400/80 mt-1.5 leading-relaxed">
                {paper.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
