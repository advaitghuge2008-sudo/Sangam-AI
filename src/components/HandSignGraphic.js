import React from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

/**
 * Custom Illustrated Hand Sign Graphic
 * Renders a crisp anatomical SVG hand matching any 5-finger ISL configuration
 * ([thumb, index, middle, ring, pinky]) plus optional OK-pinch and motion arrows.
 */
export function HandSignGraphic({
  pattern = [1, 1, 1, 1, 1],
  isPinchOk = false,
  motionArrow = 'up',
  accent = '#14B8A6',
  size = 128,
  showLandmarks = true,
  className = '',
}) {
  const [thumb, index, middle, ring, pinky] = pattern;

  // Coordinates for fingers in 160x160 viewBox
  const fingers = [
    { name: 'index', extended: index === 1, baseX: 57, baseY: 82, tipX: 54, tipY: 24, curlY: 75 },
    { name: 'middle', extended: middle === 1, baseX: 74, baseY: 78, tipX: 75, tipY: 16, curlY: 73 },
    { name: 'ring', extended: ring === 1, baseX: 92, baseY: 81, tipX: 95, tipY: 23, curlY: 76 },
    { name: 'pinky', extended: pinky === 1, baseX: 109, baseY: 88, tipX: 117, tipY: 39, curlY: 82 },
  ];

  const renderMotionArrow = () => {
    if (motionArrow === 'up') {
      return html`
        <g className="sign-arrow-float" stroke=${accent} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M132 62 L132 28" />
          <path d="M126 35 L132 27 L138 35" />
        </g>
      `;
    }
    if (motionArrow === 'wave') {
      return html`
        <g className="sign-arrow-float" stroke=${accent} strokeWidth="2.3" fill="none" strokeLinecap="round">
          <path d="M24 44 C18 32, 24 22, 34 20" />
          <path d="M136 44 C142 32, 136 22, 126 20" />
        </g>
      `;
    }
    if (motionArrow === 'side') {
      return html`
        <g className="sign-arrow-float" stroke=${accent} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M122 36 L144 36" />
          <path d="M137 30 L144 36 L137 42" />
          <path d="M38 36 L16 36" />
          <path d="M23 30 L16 36 L23 42" />
        </g>
      `;
    }
    if (motionArrow === 'arc') {
      return html`
        <g className="sign-arrow-float" stroke=${accent} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M120 34 A 18 18 0 1 1 136 52" />
          <path d="M130 50 L137 54 L139 46" />
        </g>
      `;
    }
    if (motionArrow === 'right') {
      return html`
        <g className="sign-arrow-float" stroke=${accent} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M112 32 L144 32" />
          <path d="M137 26 L144 32 L137 38" />
        </g>
      `;
    }
    return html`
      <circle cx="132" cy="38" r="7" fill="none" stroke=${accent} strokeWidth="2" opacity="0.8" />
    `;
  };

  return html`
    <svg
      width=${size}
      height=${size}
      viewBox="0 0 160 160"
      className=${`select-none overflow-visible ${className}`}
      role="img"
      aria-label="Indian Sign Language hand posture diagram"
    >
      <defs>
        <radialGradient id=${`palmGrad-${accent.replace('#', '')}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
        <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Ambient halo behind hand -->
      <circle cx="80" cy="88" r="56" fill=${accent} opacity="0.09" />
      <circle cx="80" cy="88" r="46" fill="none" stroke=${accent} strokeWidth="1" strokeDasharray="4 4" opacity="0.35" />

      <!-- Motion Cue -->
      ${renderMotionArrow()}

      <!-- Wrist -->
      <path
        d="M62 128 L60 148 L104 148 L100 128 Z"
        fill="#0F172A"
        stroke="rgba(226,232,240,0.28)"
        strokeWidth="2"
      />

      <!-- Fingers (behind palm edge) -->
      ${fingers.map((f) => {
        if (isPinchOk && f.name === 'index') {
          // Curved index meeting thumb tip at (45, 76)
          return html`
            <g key=${f.name}>
              <path
                d="M 57 82 Q 48 56 44 74"
                fill="none"
                stroke=${accent}
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 57 82 Q 48 56 44 74"
                fill="none"
                stroke="#1E293B"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
            </g>
          `;
        }
        if (f.extended) {
          return html`
            <g key=${f.name}>
              <line
                x1=${f.baseX}
                y1=${f.baseY}
                x2=${f.tipX}
                y2=${f.tipY}
                stroke=${accent}
                strokeWidth="13.5"
                strokeLinecap="round"
                opacity="0.92"
              />
              <line
                x1=${f.baseX}
                y1=${f.baseY}
                x2=${f.tipX}
                y2=${f.tipY}
                stroke="#1E293B"
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              ${showLandmarks
                ? html`
                    <circle cx=${f.tipX} cy=${f.tipY} r="3.4" fill="#F59E0B" />
                    <circle cx=${(f.baseX + f.tipX) / 2} cy=${(f.baseY + f.tipY) / 2} r="2.2" fill="#E2E8F0" />
                  `
                : null}
            </g>
          `;
        }
        // Curled finger knuckle cap
        return html`
          <g key=${f.name}>
            <rect
              x=${f.baseX - 6.5}
              y=${f.curlY - 2}
              width="13"
              height="18"
              rx="6.5"
              fill="#111827"
              stroke="rgba(148,163,184,0.45)"
              strokeWidth="1.8"
            />
          </g>
        `;
      })}

      <!-- Palm Body -->
      <path
        d="M 49 85 C 47 76, 114 75, 116 88 C 118 112, 108 131, 82 132 C 57 132, 48 114, 49 85 Z"
        fill=${`url(#palmGrad-${accent.replace('#', '')})`}
        stroke="rgba(226,232,240,0.45)"
        strokeWidth="2.2"
      />

      <!-- Palm subtle contour line -->
      <path
        d="M 62 96 Q 82 104 102 98"
        fill="none"
        stroke="rgba(148,163,184,0.22)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <!-- Thumb -->
      ${isPinchOk
        ? html`
            <g>
              <path
                d="M 52 110 Q 34 94 44 74"
                fill="none"
                stroke=${accent}
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 52 110 Q 34 94 44 74"
                fill="none"
                stroke="#1E293B"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="44" cy="74" r="4.2" fill="#F59E0B" />
            </g>
          `
        : thumb === 1
        ? html`
            <g>
              <line
                x1="51"
                y1="108"
                x2="26"
                y2="74"
                stroke=${accent}
                strokeWidth="14"
                strokeLinecap="round"
              />
              <line
                x1="51"
                y1="108"
                x2="26"
                y2="74"
                stroke="#1E293B"
                strokeWidth="10"
                strokeLinecap="round"
              />
              ${showLandmarks ? html`<circle cx="26" cy="74" r="3.4" fill="#F59E0B" />` : null}
            </g>
          `
        : html`
            <path
              d="M 52 106 Q 66 96 76 102"
              fill="none"
              stroke="rgba(148,163,184,0.55)"
              strokeWidth="10"
              strokeLinecap="round"
            />
          `}

      <!-- Wrist landmark center -->
      ${showLandmarks ? html`<circle cx="81" cy="128" r="3" fill=${accent} />` : null}
    </svg>
  `;
}
