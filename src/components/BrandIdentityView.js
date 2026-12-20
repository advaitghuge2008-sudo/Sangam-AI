import React from 'react';
import htm from 'htm';
import { SangamLogo, SangamSymbol } from './SangamLogo.js';

const html = htm.bind(React.createElement);

/**
 * Sangam AI — Flat Vector Brand Identity Showcase
 * Clean, neutral presentation with generous whitespace showing:
 *  1. Primary logo (symbol + wordmark)
 *  2. Standalone symbol
 *  3. Monochrome version
 *  4. Dark background version
 */
export function BrandIdentityView() {
  return html`
    <section className="space-y-8 pb-16 max-w-5xl mx-auto">
      <!-- Minimal Header -->
      <div className="space-y-2 border-b border-white/10 pb-6">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
          Brand Identity System · Flat Vector Specification
        </p>
        <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
          Sangam AI Identity
        </h2>
        <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
          Different people, different ways of communicating, one connection. Two clean geometric streams converge symmetrically around an unobstructed negative-space bridge—designed for clarity from a 16px favicon to full presentation scale.
        </p>
      </div>

      <!-- 4 Required Specimens in Clean Neutral Presentation -->
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- 1. Primary Logo (Symbol + Wordmark) -->
        <div className="rounded-2xl border border-zinc-200 bg-[#F8FAFC] p-10 flex flex-col justify-between min-h-[260px]">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
            01 · Primary Logo (Symbol + Wordmark)
          </span>
          <div className="my-auto py-8 flex items-center justify-center">
            <${SangamLogo} variant="light" symbolSize=${54} />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Midnight Navy #0B192C</span>
            <span>Electric Cyan #0284C7</span>
          </div>
        </div>

        <!-- 2. Standalone Symbol -->
        <div className="rounded-2xl border border-zinc-200 bg-[#F8FAFC] p-10 flex flex-col justify-between min-h-[260px]">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
            02 · Standalone Symbol
          </span>
          <div className="my-auto py-8 flex items-center justify-center gap-10">
            <${SangamSymbol} size=${84} primaryColor="#0B192C" accentColor="#0284C7" />
            <div className="flex flex-col items-center gap-3">
              <${SangamSymbol} size=${32} primaryColor="#0B192C" accentColor="#0284C7" />
              <${SangamSymbol} size=${18} primaryColor="#0B192C" accentColor="#0284C7" />
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Scalable 18px → 84px+</span>
            <span>Negative-space bridge</span>
          </div>
        </div>

        <!-- 3. Monochrome Version -->
        <div className="rounded-2xl border border-zinc-200 bg-white p-10 flex flex-col justify-between min-h-[260px]">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
            03 · Monochrome Version
          </span>
          <div className="my-auto py-8 flex items-center justify-center">
            <${SangamLogo} variant="mono-light" symbolSize=${52} />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Single Solid Ink #0B192C</span>
            <span>Zero gradients</span>
          </div>
        </div>

        <!-- 4. Dark Background Version -->
        <div className="rounded-2xl border border-white/15 bg-[#0B192C] p-10 flex flex-col justify-between min-h-[260px]">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            04 · Dark Background Version
          </span>
          <div className="my-auto py-8 flex items-center justify-center">
            <${SangamLogo} variant="dark" symbolSize=${52} />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Off-White #F8FAFC</span>
            <span>Cyan #22D3EE on #0B192C</span>
          </div>
        </div>
      </div>

      <!-- Color & Typography Specification Strip -->
      <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#0B192C] border border-white/20 shrink-0"></div>
          <div>
            <p className="text-xs font-semibold text-white">Midnight Navy</p>
            <p className="text-[11px] font-mono text-zinc-400">#0B192C · Primary Trust</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#22D3EE] shrink-0"></div>
          <div>
            <p className="text-xs font-semibold text-white">Electric Cyan</p>
            <p className="text-[11px] font-mono text-zinc-400">#0284C7 / #22D3EE · Signal</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-white/20 shrink-0"></div>
          <div>
            <p className="text-xs font-semibold text-white">Warm Off-White</p>
            <p className="text-[11px] font-mono text-zinc-400">#F8FAFC · High Contrast</p>
          </div>
        </div>
      </div>
    </section>
  `;
}
