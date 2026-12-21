// Motion upgrade kit (v2):
// - Words: blur-slide word-by-word reveal (y 0.38em + blur + opacity on ONE shared progress, 4f stagger, 22f window)
// - Enter3D: card entrance from a 3D tilt (perspective, rotateX, rise, scale), Float: idle drift during holds
// - whipP: shot-transitions B (whip-pan with brake) — velocity curve (3f smoothstep start, exponential decay) integrated
// - Iris: reason-number transition — a lime disc covers the cut, holds the big number, then collapses into its
//   progress-bar slot (circle-match-iris idea: the disc *becomes* the progress step)
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from './theme';
import { EASE, bezier, mix, ramp } from './lib/Polish';

// ───────── blur-slide words ─────────
export const Words: React.FC<{
  text: string;
  at: number;
  stagger?: number;
  dur?: number;
  dy?: number; // in em
  blur?: number;
  style?: React.CSSProperties;
  wordStyle?: (i: number) => React.CSSProperties | undefined;
}> = ({ text, at, stagger = 4, dur = 22, dy = 0.38, blur = 14, style, wordStyle }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ').filter(Boolean);
  return (
    <span style={style}>
      {words.map((w, i) => {
        const p = ramp(frame, at + i * stagger, dur, EASE.out);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${((1 - p) * dy).toFixed(4)}em)`,
                filter: p >= 0.999 ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`,
                ...wordStyle?.(i),
              }}
            >
              {w}
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </span>
  );
};
export const wordsEnd = (text: string, at: number, stagger = 4, dur = 22) =>
  at + (text.split(' ').filter(Boolean).length - 1) * stagger + dur;

// ───────── 3D card entrance + idle float ─────────
export const Enter3D: React.FC<{
  at: number;
  dur?: number;
  tilt?: number;
  rise?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  origin?: string;
}> = ({ at, dur = 24, tilt = 30, rise = 170, children, style, origin = 'center top' }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, dur, EASE.snappy);
  return (
    <div
      style={{
        ...style,
        opacity: Math.min(1, p * 2.2),
        transformOrigin: origin,
        transform: `perspective(1800px) translateY(${((1 - p) * rise).toFixed(2)}px) rotateX(${((1 - p) * tilt).toFixed(3)}deg) scale(${(0.88 + 0.12 * p).toFixed(4)})`,
      }}
    >
      {children}
    </div>
  );
};

export const Float: React.FC<{ amp?: number; rot?: number; period?: number; seed?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  amp = 7,
  rot = 0.45,
  period = 96,
  seed = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const a = (2 * Math.PI * frame) / period + seed;
  return (
    <div style={{ ...style, transform: `translateY(${(amp * Math.sin(a)).toFixed(2)}px) rotate(${(rot * Math.sin(a * 0.73 + 1.3)).toFixed(3)}deg)` }}>
      {children}
    </div>
  );
};

// ───────── whip-pan with brake (vertical) ─────────
export const WHIP_LEN = 26;
const STEP = 0.05;
const TABLE = (() => {
  const n = Math.round(WHIP_LEN / STEP);
  const vel = (u: number) => {
    const r = Math.min(1, u / 3);
    return Math.exp((-6 * u) / WHIP_LEN) * r * r * (3 - 2 * r);
  };
  const out = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) out[i] = out[i - 1] + ((vel((i - 1) * STEP) + vel(i * STEP)) / 2) * STEP;
  const total = out[n];
  for (let i = 0; i <= n; i++) out[i] /= total;
  return out;
})();
export const whipP = (u: number) => {
  if (u <= 0) return 0;
  if (u >= WHIP_LEN) return 1;
  const x = u / STEP;
  const i = Math.floor(x);
  return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i);
};
// frames before the cut at which the whip starts, so the scene swap happens mid-blur (progress ≈ 0.5)
export const WHIP_LEAD = (() => {
  for (let u = 0; u < WHIP_LEN; u += 0.25) if (whipP(u) >= 0.5) return Math.round(u);
  return 5;
})();

// ───────── reason iris ─────────
const IRIS_R = 1180;
const CENTER = { x: 540, y: 960 };
const shrinkEase = bezier(0.6, 0, 0.2, 1);
export const IRIS = { grow: 8, hold: 9, shrink: 13 };

export const Iris: React.FC<{ cut: number; n: number; slot: { x: number; y: number } }> = ({ cut, n, slot }) => {
  const frame = useCurrentFrame();
  const g0 = cut - IRIS.grow;
  const s0 = cut + IRIS.hold;
  const end = s0 + IRIS.shrink;
  if (frame < g0 || frame > end) return null;
  const grow = ramp(frame, g0, IRIS.grow, EASE.snappy);
  const sh = ramp(frame, s0, IRIS.shrink, shrinkEase);
  const r = frame < s0 ? IRIS_R * grow : mix(IRIS_R, 7, sh);
  const cx = mix(CENTER.x, slot.x, sh);
  const cy = mix(CENTER.y, slot.y, sh);
  // the number: overshoot pop on the spoken word, then rides the shrinking disc
  const pop = ramp(frame, cut - 4, 12, EASE.overshoot);
  const k = frame < s0 ? 0.55 + 0.45 * pop : Math.max(0, r / IRIS_R);
  const tilt = mix(-8, 0, pop);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: C.lime, clipPath: `circle(${r.toFixed(2)}px at ${cx.toFixed(2)}px ${cy.toFixed(2)}px)` }} />
      {/* ink rim */}
      <div
        style={{
          position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%',
          border: `${Math.min(10, r / 6).toFixed(2)}px solid ${C.ink}`, boxSizing: 'border-box',
        }}
      />
      <div
        style={{
          position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${k.toFixed(4)})`,
          font: `700 620px/1 ${FONT.body}`, color: C.ink, paddingTop: 40, opacity: frame < cut - 4 ? 0 : 1,
        }}
      >
        {n}
      </div>
      <div
        style={{
          position: 'absolute', left: cx, top: cy + 360 * k, transform: `translate(-50%, 0) scale(${k.toFixed(4)})`, transformOrigin: 'top center',
          font: `700 64px ${FONT.title}`, color: C.ink, letterSpacing: '0.04em', opacity: ramp(frame, cut, 8, EASE.out), whiteSpace: 'nowrap',
        }}
      >
        RAISON
      </div>
    </div>
  );
};
