import React from 'react';
import htm from 'htm';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  BookOpen,
  Users,
  MessageSquare,
  Hand,
  AlertCircle,
  Captions,
  Monitor,
  ExternalLink,
} from 'lucide-react';
import { ISL_SIGNS, LANGUAGES } from '../data/islSigns.js';
import { SpotlightCard, ClickSpark } from './reactbits/ReactBits.js';
import { HandSignGraphic } from './HandSignGraphic.js';
import { CompanionDeck } from './FloatingCompanion.js';

const html = htm.bind(React.createElement);

const HEARING_QUICK_REPLIES = [
  {
    speaker: 'Prof. R. Sharma',
    text: 'Advait, can you walk us through your Nirman Lab prototype status?',
  },
  {
    speaker: 'Ananya (Team)',
    text: 'Wait a second, let me share the circuit diagram on screen.',
  },
  {
    speaker: 'Prof. R. Sharma',
    text: 'Great progress! Did everyone understand the ISL workflow?',
  },
];

/**
 * Meeting Studio Section
 * Includes: Live Webcam + MediaPipe ISL Vision, Companion Deck,
 * Real Zoom / Google Meet Audio Guide, Instant Sign Pad, and Meeting Feed.
 */
export function MeetingMode({
  companionMode = false,
  companionEnabled,
  onToggleCompanion,
  botState,
  dwellProgress,
  detectedSign,
  draftMessage,
  onChangeDraft,
  onSpeakMessage,
  onClearDraft,
  onOpenPopout,
  onLaunchDesktopBot,
  pipSupported,
  pipActive,
  cameraActive,
  cameraStatus,
  cameraError,
  modelLoading,
  onStartCamera,
  onStopCamera,
  videoRef,
  canvasRef,
  livePrediction,
  receiverLang,
  onChangeReceiverLang,
  onSimulateSign,
  activeCaption,
  transcript,
  onLearnSign,
  onAddHearingSpeech,
  speechMicListening,
  onToggleSpeechMic,
  onReplayAudio,
}) {
  const activeLangMeta = LANGUAGES.find((l) => l.id === receiverLang) || LANGUAGES[0];

  // Ultra-focused compact mode when opened from the Windows Desktop Toggle (?companion=1)
  if (companionMode) {
    return html`
      <div className="space-y-4">
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
          <video
            ref=${videoRef}
            autoPlay
            playsInline
            muted
            className=${`w-full h-full object-cover scale-x-[-1] ${cameraActive ? 'block' : 'hidden'}`}
          />
          <canvas
            ref=${canvasRef}
            width="640"
            height="360"
            className=${`absolute inset-0 w-full h-full pointer-events-none ${cameraActive ? 'block' : 'hidden'}`}
          />
          ${!cameraActive
            ? html`
                <div className="p-4 text-center space-y-2.5">
                  <p className="text-xs text-zinc-400">Start webcam to sign live during Zoom / Google Meet.</p>
                  <button
                    type="button"
                    onClick=${onStartCamera}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff5a36] text-white text-xs font-semibold"
                  >
                    <${Video} className="w-4 h-4" />
                    ${modelLoading ? 'Loading MediaPipe...' : 'Start Webcam'}
                  </button>
                  ${cameraError ? html`<p className="text-[11px] text-rose-300">${cameraError}</p>` : null}
                </div>
              `
            : html`
                <button
                  type="button"
                  onClick=${onStopCamera}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 text-xs text-rose-200 border border-white/10"
                >
                  Stop Camera
                </button>
              `}
        </div>

        <${CompanionDeck}
          enabled=${companionEnabled}
          onToggleEnabled=${onToggleCompanion}
          botState=${botState}
          dwellProgress=${dwellProgress}
          detectedSign=${detectedSign}
          draftMessage=${draftMessage}
          onChangeDraft=${onChangeDraft}
          receiverLang=${receiverLang}
          onChangeReceiverLang=${onChangeReceiverLang}
          onSpeakMessage=${onSpeakMessage}
          onLearnSign=${onLearnSign}
          onClearDraft=${onClearDraft}
          onOpenPopout=${onOpenPopout}
          pipSupported=${false}
          pipActive=${false}
        />

        <div className="grid grid-cols-3 gap-1.5">
          ${ISL_SIGNS.slice(0, 6).map(
            (sign) => html`
              <button
                key=${sign.id}
                type="button"
                onClick=${() => onSimulateSign(sign)}
                className="px-2 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-[11px] font-medium text-zinc-200 truncate"
              >
                ${sign.title}
              </button>
            `
          )}
        </div>
      </div>
    `;
  }

  return html`
    <section id="meeting" className="scroll-mt-24 space-y-6">
      <!-- Clean Section Header -->
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Meeting Studio
          </h2>
          <p className="text-sm text-zinc-400">
            Sign to your webcam or tap a sign card, confirm the phrase, and broadcast spoken audio to your call.
          </p>
        </div>

        <button
          type="button"
          onClick=${cameraActive ? onStopCamera : onStartCamera}
          className=${`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            cameraActive
              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40 hover:bg-rose-500/30'
              : 'bg-[#ff5a36] text-white shadow-lg shadow-[#ff5a36]/20 hover:brightness-110'
          }`}
        >
          ${cameraActive
            ? html`<${VideoOff} className="w-4 h-4" /> Stop Webcam`
            : html`<${Video} className="w-4 h-4" /> ${modelLoading ? 'Loading MediaPipe...' : 'Start Webcam Vision'}`}
        </button>
      </div>

      <!-- Two-Column Workspace -->
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left (7 cols): Video Stage + Live Captions + Sign Simulator -->
        <div className="lg:col-span-7 space-y-5">
          <${SpotlightCard} spotlightColor="rgba(255, 90, 54, 0.1)" className="p-4 border border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <!-- Primary Signer Tile -->
              <div className="sm:col-span-2 relative aspect-video rounded-xl overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
                <video
                  ref=${videoRef}
                  autoPlay
                  playsInline
                  muted
                  className=${`w-full h-full object-cover scale-x-[-1] ${cameraActive ? 'block' : 'hidden'}`}
                />
                <canvas
                  ref=${canvasRef}
                  width="640"
                  height="360"
                  className=${`absolute inset-0 w-full h-full pointer-events-none ${cameraActive ? 'block' : 'hidden'}`}
                />

                ${!cameraActive
                  ? html`
                      <div className="p-5 text-center space-y-3 max-w-sm">
                        <div className="w-11 h-11 mx-auto rounded-2xl bg-[#ff5a36]/15 border border-[#ff5a36]/30 flex items-center justify-center text-[#ff7c5f]">
                          <${Hand} className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-white">Advait · ISL Camera Feed</p>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            Click <strong className="text-white">Start Webcam Vision</strong> for live MediaPipe 21-landmark detection, or tap any sign below to test immediately.
                          </p>
                        </div>
                        ${cameraError
                          ? html`
                              <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 p-2.5 text-left flex items-start gap-2 text-xs text-rose-200">
                                <${AlertCircle} className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>${cameraError}</span>
                              </div>
                            `
                          : null}
                      </div>
                    `
                  : null}

                <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[11px] font-medium text-white border border-white/10">
                    <span className=${`w-1.5 h-1.5 rounded-full ${cameraActive ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`}></span>
                    Advait (You)
                  </span>
                </div>

                ${cameraActive && livePrediction?.sign
                  ? html`
                      <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#ff5a36] text-white text-xs font-semibold shadow-lg">
                        ${livePrediction.sign.title} · ${Math.round(livePrediction.confidence * 100)}%
                      </div>
                    `
                  : cameraStatus && cameraActive
                  ? html`
                      <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/70 text-zinc-300 text-[11px] border border-white/10">
                        ${cameraStatus}
                      </div>
                    `
                  : null}
              </div>

              <!-- Meeting Participants -->
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-3">
                <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-3 flex flex-col justify-between min-h-[100px]">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-medium text-zinc-300">Host</span>
                    <span>${activeLangMeta.label}</span>
                  </div>
                  <div className="my-1.5 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/15 flex items-center justify-center text-xs font-semibold text-white">RS</div>
                    <div>
                      <p className="text-xs font-semibold text-white">Prof. R. Sharma</p>
                      <p className="text-[11px] text-zinc-400">Nirman Lab</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-3 flex flex-col justify-between min-h-[100px]">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-medium text-zinc-300">Peer</span>
                    <span>Captions</span>
                  </div>
                  <div className="my-1.5 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/15 flex items-center justify-center text-xs font-semibold text-white">AK</div>
                    <div>
                      <p className="text-xs font-semibold text-white">Ananya K.</p>
                      <p className="text-[11px] text-zinc-400">IT 1st Year</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Live Caption Banner -->
            <div className="mt-3 rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <${Captions} className="w-4 h-4 text-[#ff5a36] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[11px] text-zinc-500 block">
                    Live Captions (${activeLangMeta.native})
                  </span>
                  <p className="text-sm text-white font-medium truncate">
                    ${activeCaption || 'Waiting for signed or spoken message...'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                ${LANGUAGES.map(
                  (lang) => html`
                    <button
                      key=${lang.id}
                      type="button"
                      onClick=${() => onChangeReceiverLang(lang.id)}
                      className=${`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                        receiverLang === lang.id
                          ? 'bg-[#ff5a36] text-white font-semibold'
                          : 'bg-white/5 text-zinc-400 hover:text-white'
                      }`}
                    >
                      ${lang.badge}
                    </button>
                  `
                )}
              </div>
            </div>
          <//>

          <!-- Instant ISL Sign Pad -->
          <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Instant ISL Sign Simulator
                </h3>
                <p className="text-xs text-zinc-400">
                  Tap any sign below to test the full companion confirmation and speech pipeline.
                </p>
              </div>
              <span className="text-xs text-zinc-400">${ISL_SIGNS.length} signs</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              ${ISL_SIGNS.map(
                (sign) => html`
                  <${ClickSpark} key=${sign.id} color="#ff5a36">
                    <button
                      type="button"
                      onClick=${() => onSimulateSign(sign)}
                      className="w-full text-left rounded-xl bg-zinc-900/80 hover:bg-zinc-800/90 border border-white/10 hover:border-[#ff5a36]/50 p-2.5 transition-all group flex items-center gap-2.5"
                    >
                      <div className="shrink-0 rounded-lg bg-zinc-950 p-1 border border-white/5">
                        <${HandSignGraphic}
                          pattern=${sign.fingerPattern}
                          isPinchOk=${Boolean(sign.isPinchOk)}
                          motionArrow=${sign.motionArrow}
                          accent=${sign.accent}
                          size=${38}
                          showLandmarks=${false}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-100 group-hover:text-white truncate">
                          ${sign.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          ${sign.category}
                        </p>
                      </div>
                    </button>
                  <//>
                `
              )}
            </div>
          </div>

          <!-- Real Zoom / Google Meet Practical Setup Guide -->
          <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  How to Test in a Real Google Meet or Zoom Call
                </h3>
                <p className="text-xs text-zinc-400">
                  Run Sangam AI alongside any live meeting so participants actually hear your signed speech.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick=${onLaunchDesktopBot}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/30 text-xs font-medium"
                >
                  <${Monitor} className="w-3.5 h-3.5" />
                  Pin Windows Toggle
                </button>
                <a
                  href="https://meet.google.com/new"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-xs font-medium"
                >
                  Open Meet <${ExternalLink} className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-3 space-y-1">
                <p className="font-semibold text-white">1. Keep Toggle Above Call</p>
                <p className="text-zinc-400 leading-relaxed">
                  Click <strong className="text-zinc-200">Pin Windows Toggle</strong> to keep the floating ON/OFF pill on your laptop even if you close this tab, or click <strong className="text-zinc-200">Pop Out</strong> inside Chrome/Edge.
                </p>
              </div>
              <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-3 space-y-1">
                <p className="font-semibold text-white">2. Route Audio Into Call</p>
                <p className="text-zinc-400 leading-relaxed">
                  Quickest test: in Google Meet click <strong className="text-zinc-200">Present → This Tab (with tab audio)</strong>, or let laptop speakers play into your unmuted mic. For zero-echo calls, install free <strong className="text-zinc-200">VB-Cable</strong> as your Zoom/Meet microphone.
                </p>
              </div>
              <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-3 space-y-1">
                <p className="font-semibold text-white">3. Sign & Confirm Safely</p>
                <p className="text-zinc-400 leading-relaxed">
                  Keep your Zoom/Meet camera off if Sangam AI is using the webcam (or use a second camera / virtual cam), sign to Sangam AI, and click <strong className="text-zinc-200">Speak Message</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (5 cols): Companion Deck + Meeting Feed -->
        <div className="lg:col-span-5 space-y-5">
          <${CompanionDeck}
            enabled=${companionEnabled}
            onToggleEnabled=${onToggleCompanion}
            botState=${botState}
            dwellProgress=${dwellProgress}
            detectedSign=${detectedSign}
            draftMessage=${draftMessage}
            onChangeDraft=${onChangeDraft}
            receiverLang=${receiverLang}
            onChangeReceiverLang=${onChangeReceiverLang}
            onSpeakMessage=${onSpeakMessage}
            onLearnSign=${onLearnSign}
            onClearDraft=${onClearDraft}
            onOpenPopout=${onOpenPopout}
            pipSupported=${pipSupported}
            pipActive=${pipActive}
          />

          <div className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <${MessageSquare} className="w-4 h-4 text-[#ff5a36]" />
                <h3 className="text-sm font-semibold text-white">Meeting Feed</h3>
              </div>
              <span className="text-xs text-zinc-400">${transcript.length} messages</span>
            </div>

            <div className="py-3 space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              ${transcript.map(
                (entry) => html`
                  <div
                    key=${entry.id}
                    className=${`rounded-xl p-3 border ${
                      entry.role === 'signer'
                        ? 'bg-[#ff5a36]/10 border-[#ff5a36]/25'
                        : 'bg-white/[0.03] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className=${`text-xs font-semibold ${entry.role === 'signer' ? 'text-[#ff9c85]' : 'text-zinc-200'}`}>
                        ${entry.speaker}
                      </span>
                      <span className="text-[11px] text-zinc-500">${entry.time}</span>
                    </div>

                    <p className="text-sm text-zinc-100 leading-snug">${entry.text}</p>

                    <div className="mt-2 flex items-center gap-3">
                      ${entry.role === 'signer'
                        ? html`
                            <button
                              type="button"
                              onClick=${() => onReplayAudio(entry.text, entry.lang)}
                              className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white"
                            >
                              <${Volume2} className="w-3.5 h-3.5 text-[#ff5a36]" /> Replay
                            </button>
                          `
                        : null}
                      ${entry.sign
                        ? html`
                            <button
                              type="button"
                              onClick=${() => onLearnSign(entry.sign)}
                              className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200"
                            >
                              <${BookOpen} className="w-3.5 h-3.5" /> Learn sign
                            </button>
                          `
                        : null}
                    </div>
                  </div>
                `
              )}
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <${Users} className="w-3.5 h-3.5 text-zinc-400" />
                  Hearing Participant → Captions
                </span>
                <button
                  type="button"
                  onClick=${onToggleSpeechMic}
                  className=${`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    speechMicListening
                      ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  ${speechMicListening
                    ? html`<${MicOff} className="w-3 h-3" /> Stop Mic`
                    : html`<${Mic} className="w-3 h-3" /> Mic`}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                ${HEARING_QUICK_REPLIES.map(
                  (item, idx) => html`
                    <button
                      key=${idx}
                      type="button"
                      onClick=${() => onAddHearingSpeech(item.speaker, item.text)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 transition-colors"
                    >
                      "${item.text.slice(0, 34)}..."
                    </button>
                  `
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
