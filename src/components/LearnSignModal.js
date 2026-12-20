import React, { useState, useEffect } from 'react';
import htm from 'htm';
import { X, Volume2, CheckCircle2, Sparkles, Camera, Eye } from 'lucide-react';
import { LANGUAGES } from '../data/islSigns.js';
import { HandSignGraphic } from './HandSignGraphic.js';
import { ClickSpark } from './reactbits/ReactBits.js';
import { speakText } from '../utils/speech.js';

const html = htm.bind(React.createElement);

/**
 * Contextual "Learn This Sign" & Interactive Practice Modal
 */
export function LearnSignModal({
  sign,
  receiverLang,
  isMastered,
  onMarkMastered,
  livePattern,
  cameraActive,
  onStartCamera,
  onClose,
}) {
  const [practiceLang, setPracticeLang] = useState(receiverLang || 'en');
  const [simFingers, setSimFingers] = useState([0, 0, 0, 0, 0]);

  useEffect(() => {
    setPracticeLang(receiverLang || 'en');
    setSimFingers([0, 0, 0, 0, 0]);
  }, [sign?.id, receiverLang]);

  if (!sign) return null;

  const activePattern = cameraActive && livePattern ? livePattern : simFingers;
  const patternMatches =
    !sign.isPinchOk &&
    sign.fingerPattern.every((bit, idx) => bit === activePattern[idx]);

  const fingerNames = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];

  const toggleSimFinger = (idx) => {
    setSimFingers((prev) => prev.map((v, i) => (i === idx ? (v ? 0 : 1) : v)));
  };

  return html`
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel w-full max-w-2xl rounded-3xl border border-white/15 shadow-2xl overflow-hidden">
        <!-- Header -->
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
              ${sign.gloss}
            </span>
            <h3 className="text-lg font-display font-bold text-white">${sign.title}</h3>
            ${isMastered
              ? html`
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <${CheckCircle2} className="w-3.5 h-3.5" /> Mastered
                  </span>
                `
              : null}
          </div>
          <button
            type="button"
            onClick=${onClose}
            aria-label="Close sign learning card"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <${X} className="w-5 h-5" />
          </button>
        </div>

        <!-- Content -->
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Left: Vector Illustration & Handshape Breakdown -->
          <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-950/75 border border-white/10 p-5">
            <${HandSignGraphic}
              pattern=${sign.fingerPattern}
              isPinchOk=${Boolean(sign.isPinchOk)}
              motionArrow=${sign.motionArrow}
              accent=${sign.accent}
              size=${170}
            />
            <div className="mt-3 text-center space-y-1">
              <p className="text-xs font-medium text-slate-200">${sign.gestureHint}</p>
              <p className="text-[11px] text-teal-300/90">Motion: ${sign.motion}</p>
            </div>
          </div>

          <!-- Right: Meaning, Facial Markers & Interactive Practice -->
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Meaning & Audio</span>
                <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-white/10">
                  ${LANGUAGES.map(
                    (l) => html`
                      <button
                        key=${l.id}
                        type="button"
                        onClick=${() => setPracticeLang(l.id)}
                        className=${`px-2 py-0.5 rounded text-[11px] font-medium ${
                          practiceLang === l.id
                            ? 'bg-[#ff5a36] text-white font-semibold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        ${l.badge}
                      </button>
                    `
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-start justify-between gap-3">
                <p className="text-sm text-white font-medium leading-relaxed">
                  "${sign.phrases[practiceLang]}"
                </p>
                <button
                  type="button"
                  onClick=${() => speakText(sign.phrases[practiceLang], practiceLang)}
                  title="Listen to phrase"
                  className="shrink-0 p-2 rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 transition-colors"
                >
                  <${Volume2} className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-amber-500/10 border border-amber-400/20 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <${Eye} className="w-3.5 h-3.5" /> Non-Manual Marker (Expression)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">${sign.nonManual}</p>
                <p className="text-[11px] text-slate-400 pt-1">${sign.culturalNote}</p>
              </div>
            </div>

            <!-- Interactive Finger Practice Check -->
            <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <${Sparkles} className="w-3.5 h-3.5 text-teal-400" />
                  ${cameraActive ? 'Live Webcam Check' : 'Interactive Handshape Check'}
                </span>
                ${!cameraActive
                  ? html`
                      <button
                        type="button"
                        onClick=${onStartCamera}
                        className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                      >
                        <${Camera} className="w-3 h-3" /> Use Webcam
                      </button>
                    `
                  : html`<span className="text-[11px] text-emerald-300">Camera Live</span>`}
              </div>

              ${!cameraActive
                ? html`
                    <p className="text-[11px] text-slate-400">
                      Tap fingers below to match the target ISL posture, or switch on your webcam:
                    </p>
                    <div className="grid grid-cols-5 gap-1.5">
                      ${fingerNames.map((name, idx) => {
                        const isUp = simFingers[idx] === 1;
                        return html`
                          <button
                            key=${name}
                            type="button"
                            onClick=${() => toggleSimFinger(idx)}
                            className=${`py-1.5 px-1 rounded-lg text-[11px] font-medium border transition-all ${
                              isUp
                                ? 'bg-teal-500/25 border-teal-400 text-teal-200'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            ${name}
                          </button>
                        `;
                      })}
                    </div>
                  `
                : html`
                    <div className="text-xs font-mono text-slate-300">
                      Detected fingers: [${activePattern.join(', ')}] · Target: [${sign.fingerPattern.join(', ')}]
                    </div>
                  `}

              <div className="flex items-center justify-between pt-1">
                <span
                  className=${`text-xs font-medium ${
                    patternMatches ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  ${sign.isPinchOk
                    ? 'Form an OK circle with thumb & index tip'
                    : patternMatches
                    ? 'Exact ISL handshape matched!'
                    : 'Match the illustrated finger positions'}
                </span>

                <${ClickSpark} color="#10B981">
                  <button
                    type="button"
                    onClick=${() => onMarkMastered(sign.id)}
                    className=${`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isMastered
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : patternMatches
                        ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    ${isMastered ? 'Mastered ✓' : 'Mark Practiced'}
                  </button>
                <//>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
