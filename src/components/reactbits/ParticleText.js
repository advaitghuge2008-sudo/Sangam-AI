import React, { useEffect, useRef } from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

function hexToRgb(hex) {
  const clean = (hex || '#ff5a36').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function parseRgbString(str) {
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(str || '');
  if (match) {
    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
  }
  if (str && str.startsWith('#')) return hexToRgb(str);
  return { r: 250, g: 250, b: 250 };
}

/**
 * React Bits–style Interactive ParticleText Canvas Component
 * Supports gather intro, pointer repulsion, click bursts, idle drift,
 * motion-based highlightColor blending, and soft glow.
 */
export default function ParticleText({
  text = 'Sangam AI',
  particleSize = 2,
  density = 4,
  color = 'currentColor',
  highlightColor = '#ff5a36',
  highlightMode = 'motion',
  shape = 'circle',
  intro = 'gather',
  scatter = 180,
  gatherDuration = 1600,
  stagger = 420,
  clickBurst = true,
  burstStrength = 1,
  pointerRepel = 40,
  repelRadius = 120,
  idleDrift = 0.7,
  trigger = 'hover',
  fontSize = 'clamp(3rem, 12vw, 8rem)',
  fontWeight = 800,
  fontFamily = 'inherit',
  glow = true,
  className = '',
}) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const measureRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const measureEl = measureRef.current;
    if (!wrapper || !canvas || !measureEl) return;

    const ctx = canvas.getContext('2d');
    let rafId = null;
    let particles = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let startTime = performance.now();

    const baseRgb =
      color === 'currentColor'
        ? parseRgbString(getComputedStyle(wrapper).color)
        : parseRgbString(color);
    const hiRgb = hexToRgb(highlightColor);

    const buildParticles = () => {
      const rect = wrapper.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(180, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Measure computed font size (handles CSS clamp cleanly)
      const computed = getComputedStyle(measureEl);
      const resolvedFontSize = parseFloat(computed.fontSize) || 72;
      const resolvedFamily =
        fontFamily === 'inherit' ? computed.fontFamily : fontFamily;

      // Offscreen rasterization
      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const octx = offscreen.getContext('2d');
      octx.clearRect(0, 0, width, height);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';

      // Auto-fit if text overflows width
      let drawSize = resolvedFontSize;
      octx.font = `${fontWeight} ${drawSize}px ${resolvedFamily}`;
      const textWidth = octx.measureText(text).width;
      if (textWidth > width * 0.9) {
        drawSize = Math.max(28, drawSize * ((width * 0.9) / textWidth));
        octx.font = `${fontWeight} ${drawSize}px ${resolvedFamily}`;
      }
      octx.fillText(text, width / 2, height / 2);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = Math.max(2, Math.round(density));
      const nextParticles = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imgData[(y * width + x) * 4 + 3];
          if (alpha > 128) {
            const angle = Math.random() * Math.PI * 2;
            const dist =
              intro === 'gather' ? (0.35 + Math.random() * 0.65) * scatter : 0;
            const sx = x + Math.cos(angle) * dist;
            const sy = y + Math.sin(angle) * dist;
            nextParticles.push({
              tx: x,
              ty: y,
              x: sx,
              y: sy,
              sx,
              sy,
              vx: 0,
              vy: 0,
              phase: Math.random() * Math.PI * 2,
              staggerOffset: (x / Math.max(1, width)) * stagger,
            });
          }
        }
      }

      particles = nextParticles;
      startTime = performance.now();
    };

    buildParticles();

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });
    resizeObserver.observe(wrapper);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onClick = (e) => {
      if (!clickBurst) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const maxR = repelRadius * 1.9;

      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        if (d < maxR) {
          const force = ((maxR - d) / maxR) * 16 * burstStrength;
          p.vx += (dx / d) * force + (Math.random() - 0.5) * 4;
          p.vy += (dy / d) * force + (Math.random() - 0.5) * 4;
        }
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);

    const animate = (now) => {
      const rect = wrapper.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);

      const elapsed = now - startTime;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Intro gather interpolation
        let targetX = p.tx;
        let targetY = p.ty;

        if (intro === 'gather') {
          const localElapsed = Math.max(0, elapsed - p.staggerOffset);
          const t = Math.min(1, localElapsed / Math.max(200, gatherDuration));
          const ease = 1 - Math.pow(1 - t, 3);
          if (t < 1) {
            targetX = p.sx + (p.tx - p.sx) * ease;
            targetY = p.sy + (p.ty - p.sy) * ease;
          }
        }

        // Subtle idle drift
        const driftX =
          idleDrift > 0 ? Math.sin(now * 0.0018 + p.phase) * idleDrift : 0;
        const driftY =
          idleDrift > 0 ? Math.cos(now * 0.0015 + p.phase * 1.3) * idleDrift : 0;

        // Pointer repulsion
        if (pointer.active && (trigger === 'hover' || trigger === 'always')) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.01) {
            const push = ((repelRadius - dist) / repelRadius) * (pointerRepel * 0.16);
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
        }

        // Spring return toward target + drift
        const ax = (targetX + driftX - p.x) * 0.11;
        const ay = (targetY + driftY - p.y) * 0.11;
        p.vx = (p.vx + ax) * 0.82;
        p.vy = (p.vy + ay) * 0.82;
        p.x += p.vx;
        p.y += p.vy;

        // Motion-based highlight color mixing
        const disp = Math.hypot(p.x - p.tx, p.y - p.ty);
        const speed = Math.hypot(p.vx, p.vy);
        let mix = 0;
        if (highlightMode === 'motion') {
          mix = Math.min(1, (disp * 0.03 + speed * 0.14));
        } else {
          mix = p.tx / Math.max(1, width);
        }

        const r = Math.round(baseRgb.r + (hiRgb.r - baseRgb.r) * mix);
        const g = Math.round(baseRgb.g + (hiRgb.g - baseRgb.g) * mix);
        const b = Math.round(baseRgb.b + (hiRgb.b - baseRgb.b) * mix);

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        if (glow && mix > 0.25) {
          ctx.shadowColor = highlightColor;
          ctx.shadowBlur = 8 * mix;
        } else {
          ctx.shadowBlur = 0;
        }

        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, particleSize * 0.68, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(
            p.x - particleSize / 2,
            p.y - particleSize / 2,
            particleSize,
            particleSize
          );
        }
      }

      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, [
    text,
    particleSize,
    density,
    color,
    highlightColor,
    highlightMode,
    shape,
    intro,
    scatter,
    gatherDuration,
    stagger,
    clickBurst,
    burstStrength,
    pointerRepel,
    repelRadius,
    idleDrift,
    trigger,
    fontSize,
    fontWeight,
    fontFamily,
    glow,
  ]);

  return html`
    <div ref=${wrapperRef} className=${`relative w-full h-full select-none ${className}`}>
      <span
        ref=${measureRef}
        aria-hidden="true"
        className="pointer-events-none opacity-0 absolute"
        style=${{ fontSize, fontWeight, fontFamily }}
      >
        ${text}
      </span>
      <canvas
        ref=${canvasRef}
        aria-label=${text}
        className="block w-full h-full cursor-pointer"
      />
    </div>
  `;
}
