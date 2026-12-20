import React, { useState, useRef, useEffect } from 'react';
import htm from 'htm';
import {
  Power,
  Volume2,
  BookOpen,
  PictureInPicture2,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Monitor,
} from 'lucide-react';
import { LANGUAGES } from '../data/islSigns.js';
import { ClickSpark } from './reactbits/ReactBits.js';
import { SangamSymbol } from './SangamLogo.js';

const html = htm.bind(React.createElement);

/**
 * Unobtrusive Wispr-style Floating Pill Toggle
 * Always-accessible slim capsule on screen. Buttons stop pointer propagation
 * so toggling ON/OFF or expanding never conflicts with dragging.
 */
export function FloatingTogglePill({
  enabled,
  onToggleEnabled,
  botState,
  detectedSign,
  draftMessage,
  receiverLang,
  onChangeReceiverLang,
  onSpeakMessage,
  onOpenPopout,
  onLaunchDesktopBot,
  pipSupported,
  onGoToStudio,
}) {
  const [expanded, setExpanded] = useState(false);
  const [pos, setPos] = useState({ x: null, y: null });
  const wrapRef = useRef(null);
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current.dragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxX = Math.max(12, window.innerWidth - 220);
      const maxY = Math.max(12, window.innerHeight - 60);
      setPos({
        x: Math.min(Math.max(12, dragRef.current.origX + dx), maxX),
        y: Math.min(Math.max(12, dragRef.current.origY + dy), maxY),
      });
    };
    const onUp = () => {
      dragRef.current.dragging = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  useEffect(() => {
    if (!expanded) return undefined;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setExpanded(false);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    return () => document.removeEventListener('pointerdown', onDocClick);
  }, [expanded]);

  const startDrag = (e) => {
    if (e.target.closest('button, [role="switch"]')) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
    };
  };

  const posStyle =
    pos.x !== null && pos.y !== null
      ? { left: `${pos.x}px`, top: `${pos.y}px`, right: 'auto', bottom: 'auto' }
      : { right: '18px', bottom: '18px' };

  const stateLabel = !enabled
    ? 'Off'
    : botState === 'speaking'
    ? 'Speaking'
    : botState === 'ready'
    ? 'Ready'
    : botState === 'translating'
    ? 'Locking'
    : 'Listening';

  const dotColor = !enabled
    ? 'bg-zinc-500'
    : botState === 'speaking'
    ? 'bg-emerald-400'
    : botState === 'ready'
    ? 'bg-amber-400'
    : 'bg-cyan-400';

  return html`
    <div
      ref=${wrapRef}
      style=${posStyle}
      className="fixed z-50 flex flex-col items-end gap-2 select-none"
      aria-label="Floating Sangam AI Toggle"
    >
      ${expanded
        ? html`
            <div className="w-[300px] rounded-2xl border border-white/15 bg-zinc-950/95 backdrop-blur-xl shadow-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-200">
                  Quick Companion
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick=${onLaunchDesktopBot}
                    title="Pin persistent floating toggle to your Windows desktop"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-cyan-300 hover:bg-white/5"
                  >
                    <${Monitor} className="w-3.5 h-3.5" />
                  </button>
                  ${pipSupported
                    ? html`
                        <button
                          type="button"
                          onClick=${onOpenPopout}
                          title="Float above browser meeting tab"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-cyan-300 hover:bg-white/5"
                        >
                          <${PictureInPicture2} className="w-3.5 h-3.5" />
                        </button>
                      `
                    : null}
                  <button
                    type="button"
                    onClick=${() => setExpanded(false)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
                    title="Collapse"
                  >
                    <${ChevronDown} className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-lg border border-white/10">
                ${LANGUAGES.map(
                  (l) => html`
                    <button
                      key=${l.id}
                      type="button"
                      onClick=${() => onChangeReceiverLang(l.id)}
                      className=${`flex-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        receiverLang === l.id
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      ${l.badge} · ${l.native}
                    </button>
                  `
                )}
              </div>

              <div className="rounded-xl bg-zinc-900/90 border border-white/10 p-2.5 text-xs text-zinc-200 min-h-[44px]">
                ${!enabled
                  ? html`<span className="text-zinc-500">Companion is Off. Toggle switch on when your meeting begins.</span>`
                  : draftMessage?.trim()
                  ? draftMessage
                  : html`<span className="text-zinc-400">Listening for ISL signs (${detectedSign ? detectedSign.title : 'Ready'})</span>`}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled=${!enabled || !draftMessage?.trim()}
                  onClick=${onSpeakMessage}
                  className=${`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                    enabled && draftMessage?.trim()
                      ? 'bg-cyan-400 text-slate-950 hover:brightness-110'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  <${Volume2} className="w-3.5 h-3.5" /> Speak
                </button>
                <button
                  type="button"
                  onClick=${() => {
                    setExpanded(false);
                    onGoToStudio();
                  }}
                  className="py-1.5 px-3 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10"
                >
                  Studio
                </button>
              </div>
            </div>
          `
        : null}

      <!-- Slim 36px Floating Pill -->
      <div
        onPointerDown=${startDrag}
        className=${`flex items-center gap-2 h-9 pl-2.5 pr-1.5 rounded-full border backdrop-blur-xl shadow-lg cursor-grab active:cursor-grabbing transition-all duration-200 ${
          enabled
            ? 'bg-zinc-950/90 border-cyan-400/35 opacity-95 hover:opacity-100'
            : 'bg-zinc-950/75 border-white/10 opacity-80 hover:opacity-100'
        }`}
      >
        <${SangamSymbol}
          size=${18}
          primaryColor="#F8FAFC"
          accentColor="#22D3EE"
          monochrome=${!enabled}
        />

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-200 whitespace-nowrap">
          <span className=${`w-1.5 h-1.5 rounded-full ${dotColor} ${enabled ? 'animate-pulse' : ''}`}></span>
          ${stateLabel}
        </span>

        <button
          type="button"
          role="switch"
          aria-checked=${enabled}
          onPointerDown=${(e) => e.stopPropagation()}
          onClick=${(e) => {
            e.stopPropagation();
            onToggleEnabled();
          }}
          title=${enabled ? 'Turn Sangam Bot OFF (Alt+S)' : 'Turn Sangam Bot ON (Alt+S)'}
          className=${`relative w-8 h-[18px] rounded-full transition-colors cursor-pointer ${
            enabled ? 'bg-cyan-500' : 'bg-zinc-700'
          }`}
        >
          <span
            className=${`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
              enabled ? 'translate-x-[16px]' : 'translate-x-[2px]'
            }`}
          />
        </button>

        <button
          type="button"
          onPointerDown=${(e) => e.stopPropagation()}
          onClick=${(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          title=${expanded ? 'Collapse quick controls' : 'Expand quick controls'}
          className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          ${expanded ? html`<${ChevronDown} className="w-3.5 h-3.5" />` : html`<${ChevronUp} className="w-3.5 h-3.5" />`}
        </button>
      </div>
    </div>
  `;
}

/**
 * Sangam AI — Inline Companion Control Deck inside Meeting Studio
 */
export function CompanionDeck({
  enabled,
  onToggleEnabled,
  botState,
  dwellProgress,
  detectedSign,
  draftMessage,
  onChangeDraft,
  receiverLang,
  onChangeReceiverLang,
  onSpeakMessage,
  onLearnSign,
  onClearDraft,
  onOpenPopout,
  pipSupported,
  pipActive,
}) {
  const statusMap = {
    inactive: { label: 'Paused', dot: 'bg-zinc-500', text: 'text-zinc-400' },
    listening: { label: 'Watching ISL', dot: 'bg-cyan-400', text: 'text-cyan-300' },
    translating: { label: 'Locking Sign', dot: 'bg-[#ff5a36]', text: 'text-[#ff8b70]' },
    ready: { label: 'Ready to Speak', dot: 'bg-emerald-400', text: 'text-emerald-300' },
    speaking: { label: 'Speaking Audio', dot: 'bg-emerald-400', text: 'text-emerald-300' },
  };
  const statusMeta = statusMap[botState] || statusMap.inactive;

  return html`
    <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0B192C] border border-white/15 flex items-center justify-center">
            <${SangamSymbol} size=${20} primaryColor="#F8FAFC" accentColor="#22D3EE" monochrome=${!enabled} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Sangam Companion</span>
              <span className=${`inline-flex items-center gap-1.5 text-[11px] ${statusMeta.text}`}>
                <span className=${`w-1.5 h-1.5 rounded-full ${statusMeta.dot} ${enabled ? 'animate-pulse' : ''}`}></span>
                ${statusMeta.label}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Confirm phrase before speaking · Alt+S</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          ${pipSupported
            ? html`
                <button
                  type="button"
                  onClick=${onOpenPopout}
                  title="Float above Zoom / Google Meet"
                  className=${`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                    pipActive
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <${PictureInPicture2} className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">${pipActive ? 'Floating' : 'Pop Out'}</span>
                </button>
              `
            : null}
          <button
            type="button"
            onClick=${onToggleEnabled}
            className=${`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
              enabled
                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30 hover:bg-rose-500/20 hover:text-rose-200'
                : 'bg-white/10 text-zinc-200 border-white/15 hover:bg-cyan-500 hover:text-slate-950'
            }`}
          >
            <${Power} className="w-3.5 h-3.5" />
            ${enabled ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-400">Receiver hears in:</span>
          <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-xl border border-white/10">
            ${LANGUAGES.map(
              (lang) => html`
                <button
                  key=${lang.id}
                  type="button"
                  onClick=${() => onChangeReceiverLang(lang.id)}
                  className=${`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    receiverLang === lang.id
                      ? 'bg-[#ff5a36] text-white font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ${lang.badge} · ${lang.native}
                </button>
              `
            )}
          </div>
        </div>

        ${botState === 'translating' && detectedSign
          ? html`
              <div className="rounded-xl bg-[#ff5a36]/10 border border-[#ff5a36]/30 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#ff9c85] font-medium">
                    Locking sign: ${detectedSign.title}
                  </span>
                  <span className="text-[11px] text-[#ff8b70]">${Math.round(dwellProgress)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                  <div
                    className="h-full bg-[#ff5a36] transition-all duration-100"
                    style=${{ width: `${dwellProgress}%` }}
                  />
                </div>
              </div>
            `
          : null}

        <div className="rounded-xl bg-zinc-950/90 border border-white/10 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-500">
              Recognized Message
            </span>
            ${detectedSign
              ? html`
                  <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-zinc-300 border border-white/10">
                    ${detectedSign.title}
                  </span>
                `
              : null}
          </div>

          ${!enabled
            ? html`
                <p className="text-xs text-zinc-500 py-1.5">
                  Companion is turned Off. Flip the switch or press <strong className="text-zinc-300">Alt+S</strong> when your meeting starts.
                </p>
              `
            : draftMessage
            ? html`
                <textarea
                  rows="2"
                  value=${draftMessage}
                  onChange=${(e) => onChangeDraft(e.target.value)}
                  aria-label="Edit recognized ISL message before speaking"
                  className="w-full resize-none bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none leading-relaxed"
                />
              `
            : html`
                <p className="text-xs text-zinc-400 py-1.5">
                  Show an ISL sign to your webcam or tap any sign card on the left to preview before speaking.
                </p>
              `}
        </div>

        ${botState === 'speaking'
          ? html`
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30">
                <div className="flex items-center gap-1 h-4">
                  <span className="wave-bar w-1 bg-emerald-400 rounded-full" style=${{ animationDelay: '0ms' }}></span>
                  <span className="wave-bar w-1 bg-emerald-400 rounded-full" style=${{ animationDelay: '120ms' }}></span>
                  <span className="wave-bar w-1 bg-emerald-400 rounded-full" style=${{ animationDelay: '240ms' }}></span>
                  <span className="wave-bar w-1 bg-emerald-400 rounded-full" style=${{ animationDelay: '360ms' }}></span>
                </div>
                <span className="text-xs font-medium text-emerald-200">Speaking message aloud...</span>
              </div>
            `
          : null}

        <div className="flex items-center gap-2">
          <${ClickSpark} color="#ff5a36" className="flex-1">
            <button
              type="button"
              disabled=${!enabled || !draftMessage?.trim()}
              onClick=${onSpeakMessage}
              className=${`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                enabled && draftMessage?.trim()
                  ? 'bg-[#ff5a36] text-white hover:brightness-110 shadow-lg shadow-[#ff5a36]/25'
                  : 'bg-zinc-900 text-zinc-500 border border-white/5 cursor-not-allowed'
              }`}
            >
              <${Volume2} className="w-4 h-4" />
              Speak Message
            </button>
          <//>

          ${detectedSign
            ? html`
                <button
                  type="button"
                  onClick=${() => onLearnSign(detectedSign)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-colors"
                >
                  <${BookOpen} className="w-3.5 h-3.5 text-amber-400" />
                  Learn
                </button>
              `
            : null}

          ${draftMessage
            ? html`
                <button
                  type="button"
                  onClick=${onClearDraft}
                  title="Clear draft"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-colors"
                >
                  <${RotateCcw} className="w-3.5 h-3.5" />
                </button>
              `
            : null}
        </div>
      </div>
    </div>
  `;
}
