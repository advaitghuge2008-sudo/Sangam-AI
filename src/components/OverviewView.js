import React from 'react';
import htm from 'htm';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Film,
  Monitor,
  PictureInPicture2,
  Terminal,
  Video,
} from 'lucide-react';
import ParticleText from './reactbits/ParticleText.js';
import { Magnet, SpotlightCard } from './reactbits/ReactBits.js';

const html = htm.bind(React.createElement);

/**
 * Complete Opening Sangam AI Section
 * Opens directly with the interactive "Sangam AI" ParticleText centerpiece,
 * followed immediately by the 3 core workspace cards and 4-stage pipeline summary.
 */
export function HeroSection({
  onNavigateSection,
  onLaunchDesktopBot,
  onOpenPopout,
  pipSupported,
  companionEnabled,
}) {
  const modes = [
    {
      id: 'meeting',
      num: '01',
      title: 'Meeting Studio',
      desc: 'Turn on Sangam Bot when Zoom, Meet, or Teams starts. Webcam ISL signs lock into an editable preview and speak in English, Hindi, or Marathi.',
      cta: 'Open Meeting Studio',
      icon: Video,
    },
    {
      id: 'learn',
      num: '02',
      title: 'Learn ISL Graphics',
      desc: 'Explore verified ISL hand posture diagrams, motion cues, and facial expressions, then practice live with your webcam or finger-pose check.',
      cta: 'Explore ISL Cards',
      icon: BookOpen,
    },
    {
      id: 'video',
      num: '03',
      title: 'Video → ISL',
      desc: 'Play sample Nirman Lab lectures or upload a local clip to step through synchronized spoken captions, ISL gloss, and visual hand signs.',
      cta: 'Open Video Studio',
      icon: Film,
    },
  ];

  const pipeline = [
    { label: '01 Capture', title: 'MediaPipe 21 Landmarks', detail: 'Runs locally in-browser on your webcam feed.' },
    { label: '02 Stabilize', title: '1.0s Temporal Dwell Lock', detail: 'Filters accidental hand waves before translating.' },
    { label: '03 Confirm', title: 'Wispr-Style Preview', detail: 'Edit or verify the phrase before speaking.' },
    { label: '04 Bridge', title: 'EN · HI · MR Voice + Learn', detail: 'Speaks clearly and teaches teammates the sign.' },
  ];

  return html`
    <section id="top" className="scroll-mt-20 space-y-10 pt-4 pb-6">
      <!-- Interactive "Sangam AI" ParticleText Stage -->
      <div className="relative rounded-3xl border border-white/10 bg-zinc-950/75 overflow-hidden px-4 sm:px-8 pt-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
            Nirman Lab · 1st Year IT Prototype
          </span>
          <span className="text-xs text-zinc-500">
            Move cursor across or click particles · Shortcut Alt + S
          </span>
        </div>

        <div className="text-zinc-50 mx-auto" style=${{ width: '100%', height: 320 }}>
          <${ParticleText}
            text="Sangam AI"
            particleSize=${2}
            density=${4}
            color="currentColor"
            highlightColor="#ff5a36"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            scatter=${180}
            gatherDuration=${1600}
            stagger=${420}
            clickBurst=${true}
            burstStrength=${1}
            pointerRepel=${40}
            repelRadius=${120}
            idleDrift=${0.7}
            trigger="hover"
            fontSize="clamp(3rem, 12vw, 8rem)"
            fontWeight=${800}
            fontFamily="inherit"
            glow=${true}
          />
        </div>

        <div className="max-w-2xl mx-auto text-center space-y-5 -mt-2 relative z-10">
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100">
            Speak in online meetings through Indian Sign Language, without typing.
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Built for Deaf and non-speaking people on Zoom and Google Meet. Turn on the companion when a call starts, sign naturally to your webcam, confirm your phrase, and speak in English, Hindi, or Marathi.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <${Magnet}>
              <button
                type="button"
                onClick=${() => onNavigateSection('meeting')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff5a36] hover:brightness-110 text-white text-sm font-semibold shadow-lg shadow-[#ff5a36]/20 transition-all"
              >
                <${Video} className="w-4 h-4" />
                Open Meeting Studio
              </button>
            <//>

            <button
              type="button"
              onClick=${onLaunchDesktopBot}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-100 text-sm font-medium border border-white/10 transition-colors"
            >
              <${Monitor} className="w-4 h-4 text-cyan-400" />
              Pin Floating Toggle to Laptop
            </button>

            ${pipSupported
              ? html`
                  <button
                    type="button"
                    onClick=${onOpenPopout}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-sm font-medium border border-white/10 transition-colors"
                  >
                    <${PictureInPicture2} className="w-4 h-4 text-zinc-300" />
                    Float Over Browser Call
                  </button>
                `
              : null}
          </div>
        </div>
      </div>

      <!-- 3 Core Workspace Cards (Restored) -->
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${modes.map((m) => {
          const Icon = m.icon;
          return html`
            <${SpotlightCard}
              key=${m.id}
              spotlightColor="rgba(255, 90, 54, 0.14)"
              onClick=${() => onNavigateSection(m.id)}
              className="p-5 cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-500">${m.num}</span>
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ff7c5f] group-hover:bg-[#ff5a36] group-hover:text-white transition-colors">
                    <${Icon} className="w-4 h-4" />
                  </div>
                </div>
                <h2 className="text-lg font-semibold text-white">${m.title}</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">${m.desc}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-zinc-200 group-hover:text-[#ff8b70]">
                <span>${m.cta}</span>
                <${ArrowRight} className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            <//>
          `;
        })}
      </div>

      <!-- 4-Stage Architecture & Nirman Lab Summary Strip (Restored) -->
      <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">How Sangam AI Works (Stage 1 Prototype)</h3>
            <p className="text-xs text-zinc-400">Fast, safe, ISL-first communication without distracting overlays.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <${Terminal} className="w-3.5 h-3.5 text-[#ff5a36]" />
            <span>launch-desktop-bot.bat</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <${CheckCircle2} className="w-3.5 h-3.5" /> Companion ${companionEnabled ? 'Active' : 'Off'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${pipeline.map(
            (p) => html`
              <div key=${p.label} className="rounded-xl bg-zinc-950/80 border border-white/10 p-3.5 space-y-1">
                <span className="text-[11px] font-semibold text-[#ff8b70]">${p.label}</span>
                <p className="text-xs font-semibold text-white">${p.title}</p>
                <p className="text-[11px] text-zinc-400 leading-snug">${p.detail}</p>
              </div>
            `
          )}
        </div>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick=${() => onNavigateSection('meeting')}
            className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <span>Scroll down to start using Meeting Studio, Learn ISL & Video → ISL</span>
            <${ArrowDown} className="w-3.5 h-3.5 animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  `;
}
