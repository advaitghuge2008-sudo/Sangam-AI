import React, { useState, useMemo } from 'react';
import htm from 'htm';
import {
  BookOpen,
  Search,
  Volume2,
  CheckCircle2,
  Award,
  Hand,
} from 'lucide-react';
import { ISL_SIGNS, SIGN_CATEGORIES, LANGUAGES } from '../data/islSigns.js';
import { SpotlightCard, ClickSpark } from './reactbits/ReactBits.js';
import { HandSignGraphic } from './HandSignGraphic.js';
import { speakText } from '../utils/speech.js';

const html = htm.bind(React.createElement);

/**
 * Interactive ISL Learning Studio (SignBridge Learn)
 */
export function LearnMode({
  masteredIds,
  onOpenPractice,
  receiverLang,
  onChangeReceiverLang,
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredSigns = useMemo(() => {
    return ISL_SIGNS.filter((sign) => {
      const catOk = category === 'All' || sign.category === category;
      const q = query.trim().toLowerCase();
      const textOk =
        !q ||
        sign.title.toLowerCase().includes(q) ||
        sign.gloss.toLowerCase().includes(q) ||
        sign.phrases.en.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [category, query]);

  const progressPct = Math.round((masteredIds.length / ISL_SIGNS.length) * 100);

  return html`
    <section className="space-y-6">
      <!-- Top Learning Banner -->
      <div className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded-full bg-[#ff5a36]/15 text-[#ff8b70] border border-[#ff5a36]/30">
            <${BookOpen} className="w-3.5 h-3.5" />
            LEARN ISL · VERIFIED VISUAL GRAPHICS
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Learn Indian Sign Language with Interactive Graphics
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Each card shows exact finger posture, movement arrows, and facial expression cues so anyone in your meeting can learn ISL effortlessly.
          </p>
        </div>

        <div className="shrink-0 rounded-2xl bg-zinc-950/90 border border-white/10 p-4 min-w-[230px] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <${Award} className="w-4 h-4 text-[#ff5a36]" />
              ISL Mastery
            </span>
            <span className="text-xs font-mono text-white">
              ${masteredIds.length} / ${ISL_SIGNS.length}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#ff5a36] to-amber-400 transition-all duration-500"
              style=${{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-400">
            ${progressPct === 100
              ? 'All Stage 1 prototype signs practiced!'
              : 'Tap "Practice Sign" on any card to verify your handshape.'}
          </p>
        </div>
      </div>

      <!-- Filter & Search Controls -->
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          ${SIGN_CATEGORIES.map(
            (cat) => html`
              <button
                key=${cat}
                type="button"
                onClick=${() => setCategory(cat)}
                className=${`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  category === cat
                    ? 'bg-[#ff5a36] text-white font-semibold'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                ${cat}
              </button>
            `
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-white/10">
            ${LANGUAGES.map(
              (lang) => html`
                <button
                  key=${lang.id}
                  type="button"
                  onClick=${() => onChangeReceiverLang(lang.id)}
                  className=${`px-2 py-1 rounded-lg text-[11px] font-medium ${
                    receiverLang === lang.id
                      ? 'bg-[#ff5a36] text-white font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ${lang.native}
                </button>
              `
            )}
          </div>

          <div className="relative">
            <${Search} className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value=${query}
              onChange=${(e) => setQuery(e.target.value)}
              placeholder="Search ISL signs..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff5a36]/50"
            />
          </div>
        </div>
      </div>

      <!-- Cards Grid -->
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        ${filteredSigns.map((sign) => {
          const isMastered = masteredIds.includes(sign.id);
          return html`
            <${SpotlightCard}
              key=${sign.id}
              spotlightColor="rgba(255, 90, 54, 0.14)"
              className="p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-zinc-300 border border-white/10">
                    ${sign.category}
                  </span>
                  ${isMastered
                    ? html`
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                          <${CheckCircle2} className="w-3.5 h-3.5" /> Mastered
                        </span>
                      `
                    : html`
                        <span className="text-[10px] font-mono text-zinc-400">
                          ${sign.gloss}
                        </span>
                      `}
                </div>

                <div className="flex items-center gap-4 mb-3">
                  <div className="shrink-0 rounded-2xl bg-zinc-950 border border-white/10 p-2">
                    <${HandSignGraphic}
                      pattern=${sign.fingerPattern}
                      isPinchOk=${Boolean(sign.isPinchOk)}
                      motionArrow=${sign.motionArrow}
                      accent=${sign.accent}
                      size=${96}
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-display font-bold text-white leading-tight">
                      ${sign.title}
                    </h3>
                    <p className="text-xs text-zinc-300 leading-snug">
                      ${sign.gestureHint}
                    </p>
                    <p className="text-[11px] text-[#ff8b70]">
                      Motion: ${sign.motion}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-2.5 flex items-center justify-between gap-2">
                    <p className="text-xs text-zinc-200 leading-snug">
                      "${sign.phrases[receiverLang]}"
                    </p>
                    <button
                      type="button"
                      onClick=${() => speakText(sign.phrases[receiverLang], receiverLang)}
                      title="Listen to pronunciation"
                      className="shrink-0 p-1.5 rounded-lg bg-white/5 hover:bg-[#ff5a36]/20 text-zinc-200 transition-colors"
                    >
                      <${Volume2} className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-snug">
                    <strong className="text-zinc-200">Expression:</strong> ${sign.nonManual}
                  </p>
                </div>
              </div>

              <${ClickSpark} color="#ff5a36" className="w-full">
                <button
                  type="button"
                  onClick=${() => onOpenPractice(sign)}
                  className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-white/10 hover:bg-[#ff5a36] text-white border border-white/10 transition-all flex items-center justify-center gap-1.5"
                >
                  <${Hand} className="w-3.5 h-3.5" />
                  ${isMastered ? 'Practice Again' : 'Practice Sign'}
                </button>
              <//>
            <//>
          `;
        })}
      </div>
    </section>
  `;
}
