import React from 'react';
import htm from 'htm';
import {
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Rocket,
  Terminal,
  PictureInPicture2,
  CheckCircle2,
} from 'lucide-react';
import { SpotlightCard } from './reactbits/ReactBits.js';

const html = htm.bind(React.createElement);

/**
 * Nirman Lab Project Showcase & Technical Blueprint
 * Summarizes Sangam AI's ISL-first architecture, ethical Deaf-community co-design,
 * and Stage 1 -> Stage 2 roadmap for 1st-Year IT project evaluation.
 */
export function BlueprintView({ onLaunchMeeting, onOpenPopout, pipSupported }) {
  const pipeline = [
    {
      step: '01 · Capture',
      title: 'Webcam & 21 Hand Landmarks',
      desc: 'MediaPipe HandLandmarker extracts normalized 3D finger coordinates locally in the browser—zero video frames leave the user’s laptop.',
      accent: '#14B8A6',
    },
    {
      step: '02 · Classify',
      title: 'Temporal Dwell & ISL Engine',
      desc: 'Scale-invariant finger ratios + temporal dwell lock (~1.0s) prevent accidental hand movements from triggering false words in live calls.',
      accent: '#38BDF8',
    },
    {
      step: '03 · Confirm',
      title: 'Wispr-Style Safety Preview',
      desc: 'Users review and optionally edit the recognized phrase on the floating Sangam Bot before clicking Speak Message.',
      accent: '#F59E0B',
    },
    {
      step: '04 · Bridge',
      title: 'Multilingual Speech + Learn Loop',
      desc: 'Hearing receivers choose English, Hindi, or Marathi output, and can click "Learn this sign" to practice verified ISL gestures.',
      accent: '#10B981',
    },
  ];

  return html`
    <section className="space-y-6">
      <!-- Showcase Hero Card -->
      <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-mono px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
            <${Sparkles} className="w-3.5 h-3.5" />
            NIRMAN LAB · 1ST YEAR IT PROTOTYPE
          </span>
          <span className="text-xs font-mono text-slate-400">Sangam AI · SignBridge Companion</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white leading-tight">
          Why Sangam AI Exists
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          Online meetings on Zoom, Google Meet, and Teams assume everyone can speak or rapidly type into chat. For Deaf and non-speaking people whose primary language is <strong className="text-teal-300">Indian Sign Language (ISL)</strong>, typing slows down participation and breaks natural expression. Sangam AI works like <strong className="text-cyan-300">Wispr Flow for sign language</strong>—a toggleable floating companion you switch ON when a meeting starts and OFF anytime you want.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick=${onLaunchMeeting}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 text-xs font-semibold shadow-lg shadow-teal-500/20"
          >
            Open Live Meeting Companion
          </button>
          ${pipSupported
            ? html`
                <button
                  type="button"
                  onClick=${onOpenPopout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15"
                >
                  <${PictureInPicture2} className="w-4 h-4 text-cyan-300" />
                  Float Companion Over Meet / Zoom
                </button>
              `
            : null}
        </div>
      </div>

      <!-- 4-Stage Architecture Cards -->
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${pipeline.map(
          (item) => html`
            <${SpotlightCard} key=${item.step} spotlightColor=${`${item.accent}24`} className="p-4 space-y-2.5">
              <span className="text-[11px] font-mono text-teal-300">${item.step}</span>
              <h3 className="text-base font-display font-bold text-white">${item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">${item.desc}</p>
            <//>
          `
        )}
      </div>

      <!-- Stage 1 vs Stage 2 + Desktop Launch Instructions -->
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <${SpotlightCard} className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
            <${Rocket} className="w-4 h-4 text-teal-400" />
            Prototype Roadmap (Stage 1 → Stage 2)
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-teal-500/10 border border-teal-400/25 p-3 space-y-1">
              <p className="font-semibold text-teal-200 flex items-center gap-1.5">
                <${CheckCircle2} className="w-3.5 h-3.5" /> Stage 1 (Built in This Prototype)
              </p>
              <p className="text-slate-300 leading-relaxed">
                Toggleable Wispr-style floating companion · Live MediaPipe 21-landmark ISL detection · Verified 12-sign meeting & classroom vocabulary · Confirmation safety card · English/Hindi/Marathi TTS · Interactive SignBridge Learn graphics · Video-to-ISL demo.
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1">
              <p className="font-semibold text-amber-200 flex items-center gap-1.5">
                <${Layers} className="w-3.5 h-3.5" /> Stage 2 (Future Scale-Up)
              </p>
              <p className="text-slate-400 leading-relaxed">
                Continuous dynamic sentence-level ISL model (PyTorch/TensorFlow sequence classifier trained with Deaf ISL educators) · Electron system tray app + Chrome extension overlay · Virtual microphone audio routing · Full two-way spoken-to-ISL avatar synthesis.
              </p>
            </div>
          </div>
        <//>

        <${SpotlightCard} className="p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
            <${ShieldCheck} className="w-4 h-4 text-amber-400" />
            How to Run Locally & Float Above Any Meeting
          </div>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2">
              <${Terminal} className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                Run <code className="px-1.5 py-0.5 rounded bg-slate-900 text-teal-300 font-mono">start-sangam.bat</code> or <code className="px-1.5 py-0.5 rounded bg-slate-900 text-teal-300 font-mono">python server.py --open</code> from the project folder.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <${PictureInPicture2} className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                In Chrome or Edge, click the <strong className="text-white">Pop Out (PiP)</strong> icon on the floating Sangam Bot to keep it floating on top of Google Meet, Zoom, or Microsoft Teams.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <${Cpu} className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Press <code className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-200 font-mono">Alt + S</code> anytime to toggle the companion ON when a meeting starts and OFF when finished.
              </span>
            </li>
          </ul>
        <//>
      </div>
    </section>
  `;
}
