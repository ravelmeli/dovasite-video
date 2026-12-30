import React, { useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, MARGIN } from './theme';
import { EASE, Grain, ramp, softShadow } from './lib/Polish';
import { Words } from './fx';

// ───────── Fonts (self-hosted Syne + Poppins, registered synchronously) ─────────
const FACES: [string, number, string][] = [
  ['Syne', 600, 'syne-latin-600-normal.woff2'],
  ['Syne', 700, 'syne-latin-700-normal.woff2'],
  ['Syne', 800, 'syne-latin-800-normal.woff2'],
  ['Poppins', 400, 'poppins-latin-400-normal.woff2'],
  ['Poppins', 500, 'poppins-latin-500-normal.woff2'],
  ['Poppins', 600, 'poppins-latin-600-normal.woff2'],
  ['Poppins', 700, 'poppins-latin-700-normal.woff2'],
];
let fontsPromise: Promise<void> | null = null;
export const getFontsPromise = () => fontsPromise;
export const useFonts = () => {
  useState(() => {
    if (!fontsPromise) {
      fontsPromise = Promise.all(
        FACES.map(([family, weight, file]) => {
          const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {
            weight: String(weight),
            unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2190-2199, U+2212, U+2215, U+2605-2606, U+FEFF, U+FFFD',
          });
          return face.load().then((f) => {
            document.fonts.add(f);
          });
        }),
      ).then(() => undefined);
    }
    const handle = delayRender('fonts');
    fontsPromise.then(() => continueRender(handle));
    return null;
  });
};

// ───────── Paper stage ─────────
export const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(70% 45% at 50% 38%, rgba(206,240,67,0.22), transparent 70%), radial-gradient(90% 60% at 50% 110%, rgba(48,70,51,0.07), transparent 70%)',
      }}
    />
    <Grain opacity={0.05} step={3} blend="multiply" />
  </AbsoluteFill>
);

// ───────── Grow: clip from left + rise + fade (title-demote-to-label content block) ─────────
export const Grow: React.FC<{
  at: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  rise?: number;
}> = ({ at, dur = 20, children, style, rise = 30 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, dur, EASE.out);
  if (frame < at) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.6),
        transform: `translateY(${((1 - p) * rise).toFixed(2)}px)`,
        clipPath: p < 1 ? `inset(-80px ${((1 - (0.3 + 0.7 * p)) * 100).toFixed(2)}% -80px -40px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Pop: scale-in with overshoot (chips, badges)
export const Pop: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties; origin?: string }> = ({
  at,
  dur = 12,
  children,
  style,
  origin = 'center',
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, dur, EASE.overshoot);
  const o = ramp(frame, at, 5, EASE.linear);
  return (
    <div style={{ transform: `scale(${(0.6 + 0.4 * p).toFixed(4)})`, transformOrigin: origin, opacity: o, ...style }}>{children}</div>
  );
};

// Scene exit: cuts are now carried by whips / the reason iris (see Video.tsx), so scenes no longer fade out.
export const SceneOut: React.FC<{ at: number; children: React.ReactNode; dur?: number }> = ({ children }) => (
  <AbsoluteFill>{children}</AbsoluteFill>
);

// Lime marker highlight behind a word (ink text stays readable on paper)
export const Hl: React.FC<{ children: React.ReactNode; p?: number }> = ({ children, p = 1 }) => (
  <span style={{ position: 'relative', whiteSpace: 'nowrap' }}>
    <span
      style={{
        position: 'absolute',
        left: -10,
        right: -10,
        top: '14%',
        bottom: '6%',
        background: C.lime,
        borderRadius: 14,
        transformOrigin: 'left center',
        transform: `scaleX(${p.toFixed(4)})`,
      }}
    />
    <span style={{ position: 'relative' }}>{children}</span>
  </span>
);

// Scene headline: two lines, Syne 700, blur-slide word by word; the lime marker sweeps once the last word lands
export const Headline: React.FC<{ at: number; l1: string; l2?: string; hl?: string; top?: number; size?: number }> = ({
  at,
  l1,
  l2 = '',
  hl,
  top = 290,
  size = 92,
}) => {
  const frame = useCurrentFrame();
  const n1 = l1.split(' ').filter(Boolean).length;
  const n2 = l2.split(' ').filter(Boolean).length;
  const at2 = at + n1 * 4 + 4;
  const atHl = at2 + n2 * 4;
  const nHl = hl ? hl.split(' ').filter(Boolean).length : 0;
  const mark = ramp(frame, atHl + (nHl - 1) * 4 + 14, 12, EASE.swift);
  const line: React.CSSProperties = { font: `700 ${size}px/1.06 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink };
  return (
    <div style={{ position: 'absolute', left: MARGIN, right: 140, top }}>
      <div style={line}>
        <Words text={l1} at={at} />
      </div>
      {(l2 || hl) && (
        <div style={{ ...line, marginTop: 6 }}>
          {l2 && <Words text={l2} at={at2} />}
          {l2 ? ' ' : ''}
          {hl && (
            <Hl p={mark}>
              <Words text={hl} at={atHl} />
            </Hl>
          )}
        </div>
      )}
    </div>
  );
};

// White card surface
export const cardStyle = (elev = 14): React.CSSProperties => ({
  background: C.card,
  borderRadius: 34,
  border: `1px solid ${C.line}`,
  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), ${softShadow(elev, { color: '#2a3324', strength: 0.9 })}`,
});

// ───────── Icons (simple line glyphs, no third-party logos) ─────────
export const Icon: React.FC<{ name: 'search' | 'lock' | 'phone' | 'chat' | 'megaphone' | 'camera' | 'music' | 'globe' | 'star' | 'mail' | 'pin' | 'check'; size?: number; color?: string; stroke?: number }> = ({
  name,
  size = 48,
  color = C.ink,
  stroke = 2.2,
}) => {
  const p = {
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M20 20l-4.6-4.6" /></>,
    lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
    phone: <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />,
    chat: <><path d="M4 18.5V6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8.5L4 20z" /><path d="M8.5 9.5h7M8.5 12.5h4.5" /></>,
    megaphone: <><path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1z" /><path d="M18.5 9a4 4 0 0 1 0 6" /></>,
    camera: <><rect x="3.5" y="6.5" width="17" height="13" rx="3" /><circle cx="12" cy="13" r="3.5" /><path d="M8.5 6.5l1.5-2.5h4l1.5 2.5" /></>,
    music: <><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></>,
    globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z" /></>,
    star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z" />,
    mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></>,
    pin: <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {p}
    </svg>
  );
};

// Big reason number filling the spoken "Un. / Deux. …" beat (silent viewing):
// pops with overshoot, holds, then shrinks away before the scene content arrives.
export const ReasonNumber: React.FC<{ at: number; n: number }> = ({ at, n }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 24) return null;
  const inP = ramp(frame, at, 10, EASE.overshoot);
  const out = ramp(frame, at + 15, 8, EASE.exit);
  return (
    <div
      style={{
        position: 'absolute', left: 540, top: 930, width: 360, height: 360, marginLeft: -180, marginTop: -180, borderRadius: '50%',
        background: C.lime, boxShadow: `0 0 0 8px ${C.ink}, 0 30px 60px rgba(17,17,17,0.18)`, display: 'grid', placeItems: 'center',
        transform: `scale(${((0.5 + 0.5 * inP) * (1 - 0.6 * out)).toFixed(4)})`, opacity: 1 - out,
        font: `700 240px/1 ${FONT.body}`, color: C.ink, paddingTop: 22,
      }}
    >
      {n}
    </div>
  );
};
