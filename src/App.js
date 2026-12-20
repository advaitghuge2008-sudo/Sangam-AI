import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';
import {
  Power,
  PictureInPicture2,
  CheckCircle2,
  Monitor,
  LayoutList,
  Columns,
} from 'lucide-react';
import { ISL_SIGNS } from './data/islSigns.js';
import { classifyISLLandmarks, drawHandLandmarks } from './utils/islClassifier.js';
import { speakText, stopSpeaking } from './utils/speech.js';
import { SangamLogo } from './components/SangamLogo.js';
import { FloatingTogglePill } from './components/FloatingCompanion.js';
import { HeroSection } from './components/OverviewView.js';
import { MeetingMode } from './components/MeetingMode.js';
import { LearnMode } from './components/LearnMode.js';
import { VideoMode } from './components/VideoMode.js';
import { BrandIdentityView } from './components/BrandIdentityView.js';
import { LearnSignModal } from './components/LearnSignModal.js';

const html = htm.bind(React.createElement);

const DWELL_MS = 1000;
const STORAGE_MASTERY_KEY = 'sangam_ai_mastered_signs_v1';

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function App() {
  const isCompanionWindow =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('companion') === '1';

  // 'scroll' = single continuous scrolling experience (default); 'tabs' = previous tabbed studio view
  const [layoutMode, setLayoutMode] = useState('scroll');
  const [activeTab, setActiveTab] = useState('top');
  const [companionEnabled, setCompanionEnabled] = useState(true);
  const [receiverLang, setReceiverLang] = useState('en');
  const [toast, setToast] = useState(null);

  // Recognition & Companion state
  const [detectedSign, setDetectedSign] = useState(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [dwellProgress, setDwellProgress] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Webcam & MediaPipe state
  const [cameraActive, setCameraActive] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [livePrediction, setLivePrediction] = useState(null);

  // Meeting captions & transcript
  const [activeCaption, setActiveCaption] = useState(
    'Sangam Companion ready. Sign to webcam or tap a sign card to preview.'
  );
  const [transcript, setTranscript] = useState([
    {
      id: 'init-1',
      role: 'hearing',
      speaker: 'Prof. R. Sharma',
      text: 'Welcome to Nirman Lab Demo! Advait, turn on Sangam Companion whenever you are ready.',
      lang: 'en',
      time: formatTimeNow(),
    },
  ]);

  const [speechMicListening, setSpeechMicListening] = useState(false);
  const recognitionRef = useRef(null);

  const [modalSign, setModalSign] = useState(null);
  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MASTERY_KEY);
      return saved ? JSON.parse(saved) : ['hello'];
    } catch {
      return ['hello'];
    }
  });

  const pipSupported = typeof window !== 'undefined' && 'documentPictureInPicture' in window;
  const [pipWindow, setPipWindow] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const handLandmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const dwellRef = useRef({ signId: null, startTs: 0, lockedId: null });
  const simTimerRef = useRef(null);
  const companionEnabledRef = useRef(companionEnabled);
  const receiverLangRef = useRef(receiverLang);

  useEffect(() => {
    companionEnabledRef.current = companionEnabled;
  }, [companionEnabled]);

  useEffect(() => {
    receiverLangRef.current = receiverLang;
    if (detectedSign) {
      setDraftMessage(detectedSign.phrases[receiverLang] || detectedSign.phrases.en);
    }
  }, [receiverLang]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const navigateSection = useCallback(
    (sectionId) => {
      setActiveTab(sectionId);
      if (layoutMode === 'scroll') {
        requestAnimationFrame(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [layoutMode]
  );

  const toggleCompanion = useCallback(() => {
    setCompanionEnabled((prev) => {
      const next = !prev;
      showToast(next ? 'Sangam Companion turned On' : 'Sangam Companion turned Off');
      return next;
    });
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleCompanion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCompanion]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASTERY_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setCameraActive(false);
    setCameraStatus('');
    setLivePrediction(null);
    setDwellProgress(0);
    dwellRef.current = { signId: null, startTs: 0, lockedId: null };
  }, []);

  const ensureHandLandmarker = useCallback(async () => {
    if (handLandmarkerRef.current) return handLandmarkerRef.current;

    setModelLoading(true);
    setCameraStatus('Loading MediaPipe HandLandmarker...');
    try {
      const visionPkg = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'
      );
      const { FilesetResolver, HandLandmarker } = visionPkg;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      let landmarker;
      try {
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5,
        });
      } catch {
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });
      }

      handLandmarkerRef.current = landmarker;
      return landmarker;
    } finally {
      setModelLoading(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Webcam API is unavailable here. Use the Instant Sign Simulator cards.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraActive(true);
      setCompanionEnabled(true);

      const landmarker = await ensureHandLandmarker();
      setCameraStatus('Tracking ISL hands');

      let lastVideoTime = -1;
      const loop = () => {
        if (!streamRef.current || !videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 360;
          }

          const result = landmarker.detectForVideo(video, performance.now());
          const hands = result?.landmarks || [];
          const prediction = classifyISLLandmarks(hands);
          setLivePrediction(prediction);

          drawHandLandmarks(
            ctx,
            hands,
            canvas.width,
            canvas.height,
            prediction?.sign?.accent || '#ff5a36'
          );

          if (companionEnabledRef.current && prediction?.sign) {
            const now = performance.now();
            if (dwellRef.current.signId !== prediction.sign.id) {
              dwellRef.current = {
                signId: prediction.sign.id,
                startTs: now,
                lockedId: dwellRef.current.lockedId,
              };
              setDetectedSign(prediction.sign);
              setDwellProgress(10);
            } else {
              const elapsed = now - dwellRef.current.startTs;
              const pct = Math.min(100, (elapsed / DWELL_MS) * 100);
              setDwellProgress(pct);
              if (elapsed >= DWELL_MS && dwellRef.current.lockedId !== prediction.sign.id) {
                dwellRef.current.lockedId = prediction.sign.id;
                const lang = receiverLangRef.current;
                setDetectedSign(prediction.sign);
                setDraftMessage(prediction.sign.phrases[lang] || prediction.sign.phrases.en);
                setDwellProgress(0);
              }
            }
          } else {
            dwellRef.current.signId = null;
            setDwellProgress(0);
          }
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      stopCamera();
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission blocked. Allow webcam access or use the Instant Sign Simulator.'
          : err?.message || 'Could not start webcam.'
      );
    }
  }, [ensureHandLandmarker, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [stopCamera]);

  const handleSimulateSign = useCallback((sign) => {
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    setCompanionEnabled(true);
    setDetectedSign(sign);
    setDwellProgress(20);

    let progress = 20;
    simTimerRef.current = setInterval(() => {
      progress += 28;
      if (progress >= 100) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
        setDwellProgress(0);
        const lang = receiverLangRef.current;
        setDraftMessage(sign.phrases[lang] || sign.phrases.en);
      } else {
        setDwellProgress(progress);
      }
    }, 100);
  }, []);

  const handleSpeakMessage = useCallback(() => {
    const text = draftMessage.trim();
    if (!text) return;

    const currentLang = receiverLang;
    const signRef = detectedSign;

    setActiveCaption(`Advait (via Sangam AI): ${text}`);
    setTranscript((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        role: 'signer',
        speaker: 'Advait (Sangam AI)',
        gloss: signRef?.gloss || 'CUSTOM',
        sign: signRef || null,
        text,
        lang: currentLang,
        time: formatTimeNow(),
      },
    ]);

    speakText(text, currentLang, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    setDraftMessage('');
    dwellRef.current.lockedId = null;
  }, [draftMessage, detectedSign, receiverLang]);

  const handleAddHearingSpeech = useCallback((speaker, text) => {
    setActiveCaption(`${speaker}: ${text}`);
    setTranscript((prev) => [
      ...prev,
      {
        id: `hear-${Date.now()}`,
        role: 'hearing',
        speaker,
        text,
        lang: 'en',
        time: formatTimeNow(),
      },
    ]);
  }, []);

  const handleToggleSpeechMic = useCallback(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Live browser Speech Recognition requires Chrome or Edge.');
      return;
    }

    if (speechMicListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setSpeechMicListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript;
      if (spoken) {
        handleAddHearingSpeech('Hearing Participant (Mic)', spoken);
      }
    };
    rec.onend = () => setSpeechMicListening(false);
    rec.onerror = () => setSpeechMicListening(false);
    recognitionRef.current = rec;
    rec.start();
    setSpeechMicListening(true);
  }, [speechMicListening, handleAddHearingSpeech, showToast]);

  const handleMarkMastered = useCallback(
    (signId) => {
      setMasteredIds((prev) => (prev.includes(signId) ? prev : [...prev, signId]));
      showToast('Sign marked as practiced!');
    },
    [showToast]
  );

  const handleLaunchDesktopBot = useCallback(async () => {
    try {
      const resp = await fetch('/api/launch-desktop-bot', { method: 'POST' });
      const data = await resp.json();
      if (data.ok) {
        showToast('Floating toggle pinned to your Windows desktop!');
      } else {
        showToast('Run launch-desktop-bot.bat in your sangam-ai folder to pin the desktop toggle.');
      }
    } catch {
      showToast('Run launch-desktop-bot.bat in your sangam-ai folder to pin the desktop toggle.');
    }
  }, [showToast]);

  const renderPipContent = useCallback((win, stateSnapshot) => {
    if (!win || win.closed) return;
    const doc = win.document;
    const container = doc.getElementById('pip-root');
    if (!container) return;

    const { enabled, stateLabel, message, lang, signTitle } = stateSnapshot;
    container.innerHTML = `
      <div style="font-family: 'Manrope', system-ui, sans-serif; padding: 14px; color: #fafafa; background: #09090b; min-height: 100vh; box-sizing: border-box;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="width:9px; height:9px; border-radius:999px; background:${enabled ? '#22d3ee' : '#52525b'}; display:inline-block;"></span>
            <strong style="font-size:13px;">Sangam AI</strong>
          </div>
          <span style="font-size:11px; color:#67e8f9; background:rgba(34,211,238,0.14); padding:2px 8px; border-radius:999px;">${stateLabel}</span>
        </div>
        <div style="background:#111115; border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:10px; margin-bottom:10px;">
          <div style="font-size:10px; color:#a1a1aa; text-transform:uppercase; margin-bottom:4px;">${signTitle || 'Recognized ISL Message'} · ${lang.toUpperCase()}</div>
          <div style="font-size:13px; line-height:1.4; color:#ffffff;">${message || 'Waiting for sign in Meeting Studio...'}</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="pip-speak" style="flex:1; background:#ff5a36; color:#ffffff; border:none; border-radius:10px; padding:8px 10px; font-weight:600; font-size:12px; cursor:pointer;">Speak Message</button>
          <button id="pip-toggle" style="background:rgba(255,255,255,0.08); color:#e4e4e7; border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:8px 10px; font-size:12px; cursor:pointer;">${enabled ? 'Off' : 'On'}</button>
        </div>
      </div>
    `;

    const speakBtn = doc.getElementById('pip-speak');
    const toggleBtn = doc.getElementById('pip-toggle');
    if (speakBtn) speakBtn.onclick = () => window.dispatchEvent(new CustomEvent('sangam-pip-speak'));
    if (toggleBtn) toggleBtn.onclick = () => window.dispatchEvent(new CustomEvent('sangam-pip-toggle'));
  }, []);

  useEffect(() => {
    const onPipSpeak = () => handleSpeakMessage();
    const onPipToggle = () => toggleCompanion();
    window.addEventListener('sangam-pip-speak', onPipSpeak);
    window.addEventListener('sangam-pip-toggle', onPipToggle);
    return () => {
      window.removeEventListener('sangam-pip-speak', onPipSpeak);
      window.removeEventListener('sangam-pip-toggle', onPipToggle);
    };
  }, [handleSpeakMessage, toggleCompanion]);

  const botState = !companionEnabled
    ? 'inactive'
    : isSpeaking
    ? 'speaking'
    : dwellProgress > 0
    ? 'translating'
    : draftMessage.trim()
    ? 'ready'
    : 'listening';

  useEffect(() => {
    if (pipWindow && !pipWindow.closed) {
      renderPipContent(pipWindow, {
        enabled: companionEnabled,
        stateLabel: botState.toUpperCase(),
        message: draftMessage,
        lang: receiverLang,
        signTitle: detectedSign?.title,
      });
    }
  }, [pipWindow, companionEnabled, botState, draftMessage, receiverLang, detectedSign, renderPipContent]);

  const handleOpenPopout = useCallback(async () => {
    if (!pipSupported) {
      showToast('Pop-Out PiP floating window requires Chrome or Edge 116+.');
      return;
    }
    try {
      const win = await window.documentPictureInPicture.requestWindow({
        width: 350,
        height: 215,
      });
      win.document.body.style.margin = '0';
      win.document.body.innerHTML = '<div id="pip-root"></div>';
      setPipWindow(win);
      win.addEventListener('pagehide', () => setPipWindow(null));
      renderPipContent(win, {
        enabled: companionEnabled,
        stateLabel: botState.toUpperCase(),
        message: draftMessage,
        lang: receiverLang,
        signTitle: detectedSign?.title,
      });
    } catch {
      showToast('Could not open floating PiP window.');
    }
  }, [pipSupported, companionEnabled, botState, draftMessage, receiverLang, detectedSign, renderPipContent, showToast]);

  if (isCompanionWindow) {
    return html`
      <div className="min-h-screen bg-obsidian p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <${SangamLogo} variant="dark" symbolSize=${24} />
          <span className="text-xs text-zinc-400">Live Companion</span>
        </div>
        <${MeetingMode}
          companionMode=${true}
          companionEnabled=${companionEnabled}
          onToggleCompanion=${toggleCompanion}
          botState=${botState}
          dwellProgress=${dwellProgress}
          detectedSign=${detectedSign}
          draftMessage=${draftMessage}
          onChangeDraft=${setDraftMessage}
          onSpeakMessage=${handleSpeakMessage}
          onClearDraft=${() => {
            setDraftMessage('');
            setDetectedSign(null);
            dwellRef.current.lockedId = null;
          }}
          onOpenPopout=${handleOpenPopout}
          onLaunchDesktopBot=${handleLaunchDesktopBot}
          pipSupported=${false}
          pipActive=${false}
          cameraActive=${cameraActive}
          cameraStatus=${cameraStatus}
          cameraError=${cameraError}
          modelLoading=${modelLoading}
          onStartCamera=${startCamera}
          onStopCamera=${stopCamera}
          videoRef=${videoRef}
          canvasRef=${canvasRef}
          livePrediction=${livePrediction}
          receiverLang=${receiverLang}
          onChangeReceiverLang=${setReceiverLang}
          onSimulateSign=${handleSimulateSign}
          activeCaption=${activeCaption}
          transcript=${transcript}
          onLearnSign=${(sign) => setModalSign(sign)}
          onAddHearingSpeech=${handleAddHearingSpeech}
          speechMicListening=${speechMicListening}
          onToggleSpeechMic=${handleToggleSpeechMic}
          onReplayAudio=${(txt, lang) => {
            stopSpeaking();
            speakText(txt, lang, {
              onStart: () => setIsSpeaking(true),
              onEnd: () => setIsSpeaking(false),
            });
          }}
        />
      </div>
    `;
  }

  const sectionLinks = [
    { id: 'top', label: 'Sangam AI' },
    { id: 'meeting', label: 'Meeting Studio' },
    { id: 'learn', label: `Learn ISL (${masteredIds.length}/${ISL_SIGNS.length})` },
    { id: 'video', label: 'Video → ISL' },
    { id: 'brand', label: 'Brand' },
  ];

  const renderMeeting = () => html`
    <${MeetingMode}
      companionEnabled=${companionEnabled}
      onToggleCompanion=${toggleCompanion}
      botState=${botState}
      dwellProgress=${dwellProgress}
      detectedSign=${detectedSign}
      draftMessage=${draftMessage}
      onChangeDraft=${setDraftMessage}
      onSpeakMessage=${handleSpeakMessage}
      onClearDraft=${() => {
        setDraftMessage('');
        setDetectedSign(null);
        dwellRef.current.lockedId = null;
      }}
      onOpenPopout=${handleOpenPopout}
      onLaunchDesktopBot=${handleLaunchDesktopBot}
      pipSupported=${pipSupported}
      pipActive=${Boolean(pipWindow && !pipWindow.closed)}
      cameraActive=${cameraActive}
      cameraStatus=${cameraStatus}
      cameraError=${cameraError}
      modelLoading=${modelLoading}
      onStartCamera=${startCamera}
      onStopCamera=${stopCamera}
      videoRef=${videoRef}
      canvasRef=${canvasRef}
      livePrediction=${livePrediction}
      receiverLang=${receiverLang}
      onChangeReceiverLang=${setReceiverLang}
      onSimulateSign=${handleSimulateSign}
      activeCaption=${activeCaption}
      transcript=${transcript}
      onLearnSign=${(sign) => setModalSign(sign)}
      onAddHearingSpeech=${handleAddHearingSpeech}
      speechMicListening=${speechMicListening}
      onToggleSpeechMic=${handleToggleSpeechMic}
      onReplayAudio=${(txt, lang) => {
        stopSpeaking();
        speakText(txt, lang, {
          onStart: () => setIsSpeaking(true),
          onEnd: () => setIsSpeaking(false),
        });
      }}
    />
  `;

  return html`
    <div className="relative min-h-screen pb-20">
      <div className="ambient-top-glow" aria-hidden="true"></div>

      <!-- Clean Sticky Header -->
      <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick=${() => navigateSection('top')}
            className="flex items-center gap-2.5 text-left focus:outline-none shrink-0"
          >
            <${SangamLogo} variant="dark" symbolSize=${28} />
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 border border-white/10 whitespace-nowrap">
              Nirman Lab
            </span>
          </button>

          <!-- Navigation Links (Scroll or Tabs) -->
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1 bg-zinc-900/80 p-1 rounded-xl border border-white/10 shrink-0">
            ${sectionLinks.map((link) => {
              const isSelected = layoutMode === 'tabs' && activeTab === link.id;
              return html`
                <button
                  key=${link.id}
                  type="button"
                  onClick=${() => navigateSection(link.id)}
                  className=${`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#ff5a36] text-white font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  ${link.label}
                </button>
              `;
            })}
          </nav>

          <!-- Header Actions -->
          <div className="flex items-center gap-2 shrink-0">
            <!-- Toggle between Scroll Flow and Previous Tabbed Layout -->
            <button
              type="button"
              onClick=${() =>
                setLayoutMode((m) => {
                  const next = m === 'scroll' ? 'tabs' : 'scroll';
                  showToast(next === 'tabs' ? 'Switched to Classic Tabbed View' : 'Switched to Continuous Scroll View');
                  return next;
                })}
              title="Switch between Continuous Scroll and Classic Tabbed layout"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition-colors"
            >
              ${layoutMode === 'scroll'
                ? html`<${LayoutList} className="w-3.5 h-3.5 text-zinc-400" /> <span>Scroll</span>`
                : html`<${Columns} className="w-3.5 h-3.5 text-[#ff7c5f]" /> <span>Tabs</span>`}
            </button>

            <button
              type="button"
              onClick=${handleLaunchDesktopBot}
              title="Pin persistent floating toggle to your Windows desktop"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-colors"
            >
              <${Monitor} className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="hidden xl:inline">Desktop Bot</span>
            </button>

            ${pipSupported
              ? html`
                  <button
                    type="button"
                    onClick=${handleOpenPopout}
                    title="Float Sangam Bot over browser meeting"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-colors"
                  >
                    <${PictureInPicture2} className="w-3.5 h-3.5 text-[#ff7c5f] shrink-0" />
                    <span className="hidden xl:inline">Float Tab</span>
                  </button>
                `
              : null}

            <button
              type="button"
              onClick=${toggleCompanion}
              title="Toggle Sangam Companion (Alt+S)"
              className=${`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                companionEnabled
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                  : 'bg-zinc-900 text-zinc-400 border-white/10 hover:text-white'
              }`}
            >
              <${Power} className="w-3.5 h-3.5 shrink-0" />
              <span>${companionEnabled ? 'Bot On' : 'Bot Off'}</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Workspace Content: Continuous Scroll (Default) or Classic Tabs -->
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        ${layoutMode === 'scroll'
          ? html`
              <div className="space-y-24">
                <${HeroSection}
                  onNavigateSection=${navigateSection}
                  onLaunchDesktopBot=${handleLaunchDesktopBot}
                  onOpenPopout=${handleOpenPopout}
                  pipSupported=${pipSupported}
                  companionEnabled=${companionEnabled}
                />

                ${renderMeeting()}

                <div id="learn" className="scroll-mt-24">
                  <${LearnMode}
                    masteredIds=${masteredIds}
                    onOpenPractice=${(sign) => setModalSign(sign)}
                    receiverLang=${receiverLang}
                    onChangeReceiverLang=${setReceiverLang}
                  />
                </div>

                <div id="video" className="scroll-mt-24">
                  <${VideoMode} onLearnSign=${(sign) => setModalSign(sign)} />
                </div>

                <div id="brand" className="scroll-mt-24">
                  <${BrandIdentityView} />
                </div>
              </div>
            `
          : activeTab === 'top'
          ? html`
              <${HeroSection}
                onNavigateSection=${navigateSection}
                onLaunchDesktopBot=${handleLaunchDesktopBot}
                onOpenPopout=${handleOpenPopout}
                pipSupported=${pipSupported}
                companionEnabled=${companionEnabled}
              />
            `
          : activeTab === 'meeting'
          ? renderMeeting()
          : activeTab === 'learn'
          ? html`
              <${LearnMode}
                masteredIds=${masteredIds}
                onOpenPractice=${(sign) => setModalSign(sign)}
                receiverLang=${receiverLang}
                onChangeReceiverLang=${setReceiverLang}
              />
            `
          : activeTab === 'video'
          ? html`<${VideoMode} onLearnSign=${(sign) => setModalSign(sign)} />`
          : html`<${BrandIdentityView} />`}
      </main>

      ${toast
        ? html`
            <div className="fixed bottom-16 right-5 z-[70] glass-panel rounded-xl px-4 py-2.5 border border-cyan-400/35 text-xs text-white shadow-xl flex items-center gap-2">
              <${CheckCircle2} className="w-4 h-4 text-cyan-400" />
              ${toast}
            </div>
          `
        : null}

      <!-- Unobtrusive Wispr-Style Floating Pill Toggle -->
      <${FloatingTogglePill}
        enabled=${companionEnabled}
        onToggleEnabled=${toggleCompanion}
        botState=${botState}
        detectedSign=${detectedSign}
        draftMessage=${draftMessage}
        receiverLang=${receiverLang}
        onChangeReceiverLang=${setReceiverLang}
        onSpeakMessage=${handleSpeakMessage}
        onOpenPopout=${handleOpenPopout}
        onLaunchDesktopBot=${handleLaunchDesktopBot}
        pipSupported=${pipSupported}
        onGoToStudio=${() => navigateSection('meeting')}
      />

      <${LearnSignModal}
        sign=${modalSign}
        receiverLang=${receiverLang}
        isMastered=${modalSign ? masteredIds.includes(modalSign.id) : false}
        onMarkMastered=${handleMarkMastered}
        livePattern=${livePrediction?.pattern || null}
        cameraActive=${cameraActive}
        onStartCamera=${startCamera}
        onClose=${() => setModalSign(null)}
      />
    </div>
  `;
}

const root = createRoot(document.getElementById('root'));
root.render(html`<${App} />`);
