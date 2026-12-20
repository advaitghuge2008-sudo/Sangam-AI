import React from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

/**
 * Sangam AI — Architectural Bridge & Confluence Symbol
 *
 * Two balanced open portals face each other from opposite sides and unite
 * across a centered horizontal bridge—expressing two distinct forms of
 * communication meeting cleanly in one connection. Flat vector, zero gradients.
 */
export function SangamSymbol({
  size = 36,
  primaryColor = '#0B192C',
  accentColor = '#0284C7',
  monochrome = false,
  className = '',
}) {
  const secondColor = monochrome ? primaryColor : accentColor;

  return html`
    <svg
      width=${size}
      height=${size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className=${`shrink-0 ${className}`}
      role="img"
      aria-label="Sangam AI brand symbol"
    >
      <!-- Left/Top Portal Bracket (Human Expression) -->
      <path
        d="M 8 29 V 15 A 6 6 0 0 1 14 9 H 27"
        stroke=${primaryColor}
        strokeWidth="4.6"
        strokeLinecap="round"
      />

      <!-- Right/Bottom Portal Bracket (Spoken & Multilingual Bridge) -->
      <path
        d="M 32 11 V 25 A 6 6 0 0 1 26 31 H 13"
        stroke=${secondColor}
        strokeWidth="4.6"
        strokeLinecap="round"
      />

      <!-- Centered Connection Bridge -->
      <rect
        x="15.5"
        y="17.5"
        width="9"
        height="5"
        rx="2.5"
        fill=${secondColor}
      />
    </svg>
  `;
}

/**
 * Sangam AI — Balanced Wordmark Lockup
 */
export function SangamLogo({
  variant = 'dark',
  symbolSize = 32,
  showWordmark = true,
  className = '',
}) {
  const palette = {
    light: {
      primary: '#0B192C',
      accent: '#0284C7',
      textMain: '#0B192C',
      textAi: '#0284C7',
      mono: false,
    },
    dark: {
      primary: '#F8FAFC',
      accent: '#22D3EE',
      textMain: '#F8FAFC',
      textAi: '#22D3EE',
      mono: false,
    },
    'mono-light': {
      primary: '#0B192C',
      accent: '#0B192C',
      textMain: '#0B192C',
      textAi: '#0B192C',
      mono: true,
    },
    'mono-dark': {
      primary: '#F8FAFC',
      accent: '#F8FAFC',
      textMain: '#F8FAFC',
      textAi: '#F8FAFC',
      mono: true,
    },
  }[variant] || {
    primary: '#F8FAFC',
    accent: '#22D3EE',
    textMain: '#F8FAFC',
    textAi: '#22D3EE',
    mono: false,
  };

  const wordSize = Math.max(15, Math.round(symbolSize * 0.6));

  return html`
    <span className=${`inline-flex items-center gap-2.5 select-none whitespace-nowrap ${className}`}>
      <${SangamSymbol}
        size=${symbolSize}
        primaryColor=${palette.primary}
        accentColor=${palette.accent}
        monochrome=${palette.mono}
      />
      ${showWordmark
        ? html`
            <span
              className="font-sans inline-flex items-baseline"
              style=${{
                fontSize: `${wordSize}px`,
                lineHeight: 1,
                letterSpacing: '-0.025em',
                color: palette.textMain,
              }}
            >
              <span style=${{ fontWeight: 700 }}>Sangam</span>
              <span
                style=${{
                  fontWeight: 500,
                  marginLeft: '0.24em',
                  color: palette.textAi,
                  letterSpacing: '-0.01em',
                }}
              >
                AI
              </span>
            </span>
          `
        : null}
    </span>
  `;
}
