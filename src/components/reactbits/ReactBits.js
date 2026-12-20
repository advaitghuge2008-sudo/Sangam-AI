import React, { useState, useRef, useCallback } from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

/**
 * React Bits: Aurora Background
 * Ambient shifting mesh gradients layered behind a subtle precision dot grid.
 */
export function Aurora() {
  return html`
    <div className="aurora-container" aria-hidden="true">
      <div className="aurora-blob aurora-blob-1"></div>
      <div className="aurora-blob aurora-blob-2"></div>
      <div className="aurora-blob aurora-blob-3"></div>
      <div className="absolute inset-0 bg-grid-pattern opacity-35"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-obsidian/40 to-obsidian"></div>
    </div>
  `;
}

/**
 * React Bits: BlurText
 * Staggers each word from blurred + offset into crisp focus.
 */
export function BlurText({ text, delayStep = 65, className = '' }) {
  const words = (text || '').split(' ');
  return html`
    <span className=${className}>
      ${words.map(
        (word, idx) => html`
          <span
            key=${`${word}-${idx}`}
            className="blur-word mr-[0.26em] last:mr-0"
            style=${{ animationDelay: `${idx * delayStep}ms` }}
          >
            ${word}
          </span>
        `
      )}
    </span>
  `;
}

/**
 * React Bits: ShinyText
 * Animated sheen sweep across crisp label text.
 */
export function ShinyText({ children, className = '' }) {
  return html`<span className=${`shiny-text ${className}`}>${children}</span>`;
}

/**
 * React Bits: SpotlightCard
 * Tracks pointer coordinates to illuminate border and surface with a radial spotlight.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(20, 184, 166, 0.16)',
  onClick,
  ...rest
}) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: -200, y: -200, active: false });

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setCoords((prev) => ({ ...prev, active: false }));
  }, []);

  return html`
    <div
      ref=${cardRef}
      onMouseMove=${handleMouseMove}
      onMouseLeave=${handleMouseLeave}
      onClick=${onClick}
      className=${`relative overflow-hidden rounded-2xl border border-white/10 bg-surface/80 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 ${className}`}
      ...${rest}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style=${{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">${children}</div>
    </div>
  `;
}

/**
 * React Bits: Magnet
 * Gently attracts high-priority CTA elements toward the cursor.
 */
export function Magnet({ children, strength = 0.22, className = '' }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  const onLeave = () => setOffset({ x: 0, y: 0 });

  return html`
    <div
      ref=${ref}
      onMouseMove=${onMove}
      onMouseLeave=${onLeave}
      className=${`inline-block transition-transform duration-200 ease-out ${className}`}
      style=${{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
    >
      ${children}
    </div>
  `;
}

/**
 * React Bits: ClickSpark
 * Emits radial sparks from pointer coordinates when child controls are clicked.
 */
export function ClickSpark({ children, color = '#14B8A6', className = '' }) {
  const [sparks, setSparks] = useState([]);

  const triggerSpark = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = Date.now() + Math.random();
    setSparks((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((item) => item.id !== id));
    }, 550);
  };

  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return html`
    <div className=${`relative inline-block ${className}`} onClick=${triggerSpark}>
      ${children}
      ${sparks.map(
        (spark) => html`
          <span
            key=${spark.id}
            className="pointer-events-none absolute inset-0 overflow-visible z-30"
          >
            ${angles.map(
              (deg) => html`
                <span
                  key=${deg}
                  className="click-spark-line absolute block w-[2px] h-2.5 rounded-full"
                  style=${{
                    left: `${spark.x}px`,
                    top: `${spark.y}px`,
                    backgroundColor: color,
                    '--angle': `${deg}deg`,
                  }}
                />
              `
            )}
          </span>
        `
      )}
    </div>
  `;
}

/**
 * React Bits: Dock
 * Floating macOS-inspired bottom navigation dock with smooth proximity scaling.
 */
export function Dock({ items, activeId, onSelect }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  return html`
    <nav
      aria-label="Primary Workspace Modes"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 glass-panel rounded-2xl px-2.5 py-2 shadow-2xl shadow-black/60 flex items-end gap-1.5"
    >
      ${items.map((item, idx) => {
        const isActive = item.id === activeId;
        const dist = hoverIdx === null ? 3 : Math.abs(hoverIdx - idx);
        const scale = dist === 0 ? 1.18 : dist === 1 ? 1.07 : 1;
        const Icon = item.icon;

        return html`
          <button
            key=${item.id}
            type="button"
            onMouseEnter=${() => setHoverIdx(idx)}
            onMouseLeave=${() => setHoverIdx(null)}
            onClick=${() => onSelect(item.id)}
            style=${{ transform: `scale(${scale}) translateY(${dist === 0 ? '-4px' : '0px'})` }}
            className=${`group relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              isActive
                ? 'bg-gradient-to-tr from-teal-500/25 via-cyan-500/20 to-amber-500/15 text-white border border-teal-400/40 shadow-lg shadow-teal-500/10'
                : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <${Icon} className=${`w-4 h-4 ${isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-teal-200'}`} />
            <span className="hidden sm:inline whitespace-nowrap">${item.label}</span>
            ${item.badge
              ? html`<span className="hidden md:inline-flex text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/25">${item.badge}</span>`
              : null}
            ${isActive
              ? html`<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-teal-400"></span>`
              : null}
          </button>
        `;
      })}
    </nav>
  `;
}
