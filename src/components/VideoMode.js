import React, { useState, useEffect, useRef } from 'react';
import htm from 'htm';
import {
  Film,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  Sparkles,
  Languages,
} from 'lucide-react';
import { SIGN_BY_ID, LANGUAGES } from '../data/islSigns.js';
import { SpotlightCard } from './reactbits/ReactBits.js';
import { HandSignGraphic } from './HandSignGraphic.js';
import { speakText } from '../utils/speech.js';

const html = htm.bind(React.createElement);

const SAMPLE_CLIPS = [
  {
    id: 'nirman-intro',
    title: 'Nirman Lab Project Orientation',
    duration: '0:24',
    steps: [
      {
        signId: 'hello',
        caption: {
          en: 'Hello everyone, welcome to today’s Nirman Lab prototype session.',
          hi: 'नमस्ते सभी को, आज के निर्माण लैब प्रोटोटाइप सत्र में स्वागत है।',
          mr: 'नमस्कार सर्वांना, आजच्या निर्माण लॅब प्रोटोटाइप सत्रात स्वागत आहे.',
        },
      },
      {
        signId: 'attention',
        caption: {
          en: 'Please look at the shared circuit and architecture slide.',
          hi: 'कृपया साझा किए गए सर्किट और आर्किटेक्चर स्लाइड को देखें।',
          mr: 'कृपया शेअर केलेली सर्किट आणि आर्किटेक्चर स्लाइड पहा.',
        },
      },
      {
        signId: 'question',
        caption: {
          en: 'Raise a sign anytime if you have a question about the code.',
          hi: 'यदि कोड के बारे में कोई प्रश्न हो तो कभी भी साइन करें।',
          mr: 'कोडबद्दल कोणताही प्रश्न असल्यास कधीही साइन करा.',
        },
      },
      {
        signId: 'understood',
        caption: {
          en: 'Okay, everything is clear—let us start building!',
          hi: 'ठीक है, सब स्पष्ट है—चलिए बनाना शुरू करते हैं!',
          mr: 'ठीक आहे, सर्व स्पष्ट आहे—चला सुरुवात करूया!',
        },
      },
    ],
  },
  {
    id: 'assignment-help',
    title: 'IT-101 Assignment Walkthrough',
    duration: '0:18',
    steps: [
      {
        signId: 'wait',
        caption: {
          en: 'Please wait one moment while we load the MediaPipe model.',
          hi: 'कृपया एक क्षण प्रतीक्षा करें जब तक हम मीडियापाइप मॉडल लोड करते हैं।',
          mr: 'कृपया मीडियापाइप मॉडेल लोड होईपर्यंत एक क्षण थांबा.',
        },
      },
      {
        signId: 'help',
        caption: {
          en: 'If you need help with this assignment, flag your mentor.',
          hi: 'यदि आपको इस असाइनमेंट में मदद चाहिए, तो अपने मेंटर को बताएं।',
          mr: 'जर तुम्हाला या असाइनमेंटमध्ये मदत हवी असेल, तर मेंटॉरला सांगा.',
        },
      },
      {
        signId: 'repeat',
        caption: {
          en: 'We can repeat the algorithm step slowly for clarity.',
          hi: 'स्पष्टता के लिए हम एल्गोरिदम चरण को धीरे-धीरे दोहरा सकते हैं।',
          mr: 'स्पष्टतेसाठी आपण अल्गोरिदमची पायरी हळू पुन्हा समजावून सांगू शकतो.',
        },
      },
      {
        signId: 'thankyou',
        caption: {
          en: 'Thank you all for collaborating inclusively!',
          hi: 'समावेशी रूप से सहयोग करने के लिए आप सभी का धन्यवाद!',
          mr: 'समावेशक सहकार्याबद्दल तुम्हा सर्वांचे आभार!',
        },
      },
    ],
  },
];

export function VideoMode({ onLearnSign }) {
  const [selectedClipId, setSelectedClipId] = useState(SAMPLE_CLIPS[0].id);
  const [spokenLang, setSpokenLang] = useState('en');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState(null);
  const [uploadedName, setUploadedName] = useState('');
  const videoElRef = useRef(null);

  const clip = SAMPLE_CLIPS.find((c) => c.id === selectedClipId) || SAMPLE_CLIPS[0];
  const currentStep = clip.steps[stepIdx] || clip.steps[0];
  const currentSign = SIGN_BY_ID[currentStep.signId] || SIGN_BY_ID.hello;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [selectedClipId]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % clip.steps.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [playing, clip.steps.length]);

  useEffect(() => {
    return () => {
      if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    };
  }, [uploadedVideoUrl]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
    setUploadedName(file.name);
    setStepIdx(0);
    setPlaying(true);
  };

  return html`
    <section className="space-y-6">
      <div className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded-full bg-[#ff5a36]/15 text-[#ff8b70] border border-[#ff5a36]/30">
            <${Film} className="w-3.5 h-3.5" />
            VIDEO → ISL INTERPRETER
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Video & Lecture to Indian Sign Language
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Translates sample lecture clips or uploaded local videos from English, Hindi, or Marathi speech into synchronized ISL gloss & hand posture graphics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 space-y-1">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block">Video Spoken Language</span>
            <div className="flex items-center gap-1">
              ${LANGUAGES.map(
                (lang) => html`
                  <button
                    key=${lang.id}
                    type="button"
                    onClick=${() => setSpokenLang(lang.id)}
                    className=${`px-2 py-0.5 rounded text-[11px] font-medium ${
                      spokenLang === lang.id
                        ? 'bg-[#ff5a36] text-white font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    ${lang.native}
                  </button>
                `
              )}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-950 border border-white/10 px-3 py-2 space-y-1">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block">Sign Language Output</span>
            <div className="flex items-center gap-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ISL
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] text-zinc-500">ASL (Soon)</span>
              <span className="px-2 py-0.5 rounded text-[11px] text-zinc-500">BSL (Soon)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <${SpotlightCard} spotlightColor="rgba(255, 90, 54, 0.12)" className="p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                ${SAMPLE_CLIPS.map(
                  (c) => html`
                    <button
                      key=${c.id}
                      type="button"
                      onClick=${() => {
                        setSelectedClipId(c.id);
                        setUploadedVideoUrl(null);
                      }}
                      className=${`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                        !uploadedVideoUrl && selectedClipId === c.id
                          ? 'bg-[#ff5a36]/20 text-white border-[#ff5a36]/50'
                          : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      ${c.title} (${c.duration})
                    </button>
                  `
                )}
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/15 cursor-pointer transition-colors">
                <${Upload} className="w-3.5 h-3.5 text-[#ff5a36]" />
                Upload Clip
                <input
                  type="file"
                  accept="video/*,audio/*"
                  onChange=${handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-950 border border-white/10 flex flex-col justify-between p-5">
              ${uploadedVideoUrl
                ? html`
                    <video
                      ref=${videoElRef}
                      src=${uploadedVideoUrl}
                      controls
                      className="w-full h-full object-contain rounded-lg"
                    />
                  `
                : html`
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10">
                        CLIP · ${clip.title}
                      </span>
                      <span className="font-mono text-[#ff8b70]">
                        Step ${stepIdx + 1} / ${clip.steps.length}
                      </span>
                    </div>

                    <div className="my-auto text-center space-y-3 max-w-lg mx-auto">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
                        <${Languages} className="w-3.5 h-3.5 text-[#ff5a36]" />
                        Spoken Audio (${spokenLang.toUpperCase()})
                      </span>
                      <p className="text-lg sm:text-xl font-display font-semibold text-white leading-snug">
                        "${currentStep.caption[spokenLang]}"
                      </p>
                      <button
                        type="button"
                        onClick=${() => speakText(currentStep.caption[spokenLang], spokenLang)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/20 text-zinc-100 transition-colors"
                      >
                        <${Volume2} className="w-3.5 h-3.5 text-[#ff5a36]" />
                        Play Segment Audio
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      ${clip.steps.map(
                        (st, idx) => html`
                          <button
                            key=${idx}
                            type="button"
                            onClick=${() => setStepIdx(idx)}
                            className=${`h-1.5 flex-1 rounded-full transition-all ${
                              idx === stepIdx ? 'bg-[#ff5a36]' : 'bg-white/15 hover:bg-white/30'
                            }`}
                          />
                        `
                      )}
                    </div>
                  `}
            </div>

            ${uploadedName
              ? html`<p className="text-xs text-emerald-300 font-mono">Loaded local clip: ${uploadedName}</p>`
              : null}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick=${() => setStepIdx((prev) => (prev - 1 + clip.steps.length) % clip.steps.length)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10"
              >
                <${SkipBack} className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick=${() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff5a36] text-white font-semibold text-xs shadow-lg shadow-[#ff5a36]/20"
              >
                ${playing
                  ? html`<${Pause} className="w-4 h-4" /> Pause Sequence`
                  : html`<${Play} className="w-4 h-4" /> Play ISL Sequence`}
              </button>
              <button
                type="button"
                onClick=${() => setStepIdx((prev) => (prev + 1) % clip.steps.length)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10"
              >
                <${SkipForward} className="w-4 h-4" />
              </button>
            </div>
          <//>
        </div>

        <div className="lg:col-span-5">
          <${SpotlightCard} spotlightColor="rgba(255, 90, 54, 0.12)" className="p-5 h-full flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <${Sparkles} className="w-3.5 h-3.5 text-[#ff5a36]" /> Synchronized ISL Output
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-300 border border-white/10">
                  GLOSS: ${currentSign.gloss}
                </span>
              </div>

              <div className="rounded-2xl bg-zinc-950 border border-white/10 p-6 flex flex-col items-center text-center">
                <${HandSignGraphic}
                  pattern=${currentSign.fingerPattern}
                  isPinchOk=${Boolean(currentSign.isPinchOk)}
                  motionArrow=${currentSign.motionArrow}
                  accent=${currentSign.accent}
                  size=${170}
                />
                <h3 className="mt-3 text-lg font-display font-bold text-white">${currentSign.title}</h3>
                <p className="text-xs text-zinc-300 mt-1">${currentSign.gestureHint}</p>
                <p className="text-[11px] text-[#ff8b70] mt-1">Expression: ${currentSign.nonManual}</p>
              </div>
            </div>

            <button
              type="button"
              onClick=${() => onLearnSign(currentSign)}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-[#ff5a36] text-white border border-white/10 text-xs font-semibold transition-colors"
            >
              Open Full Practice Card for "${currentSign.title}"
            </button>
          <//>
        </div>
      </div>
    </section>
  `;
}
