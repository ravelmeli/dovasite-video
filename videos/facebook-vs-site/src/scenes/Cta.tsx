// Appel à l'action — logo-shrink-wordmark-lockup inside an ink brand panel (lime logo needs a dark
// ground; on paper it would vanish). Local t over 100f: cut ring collapses 5.4→1 (inOut) with a
// decelerating 150° spin and a 2-layer scale echo, heals to the mark during 0.10–0.28; brake
// overshoot +6% (sin envelope 0.26–0.37) with one thin shockwave; mark shifts left 0.34–0.47 to make
// room; wordmark wipes in 0.46–0.70 with 2.5px→0 focus blur (the real logo is an image, so a wipe
// replaces per-letter slides); tagline line fades in 0.72–0.84 (a footnote, not per-letter).
// Then the WhatsApp CTA with a marker underline on « SITE » (10f, left-low → right-high).
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Grow, Icon, Pop } from '../ui';
import { Words } from '../fx';
import { MarkerStroke } from './Marker';

const T0 = SCENES.cta.from;
const LEN = 100;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

const PANEL = { left: 60, top: 300, w: 960, h: 480 };
const ICON_H = 100;
const ICON_W = (392 / 268) * ICON_H;
const WM_H = 94;
const WM_W = (1625 / 254) * WM_H;
const GAP = 18;
const TOTAL_W = ICON_W + GAP + WM_W;
const LOCK_LEFT = PANEL.w / 2 - TOTAL_W / 2;
const SHIFT = LOCK_LEFT + ICON_W / 2 - PANEL.w / 2;
const CY = 190; // lockup centre (panel coords)

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

const Group: React.FC<{ g: number; fs: number; at: number; children: React.ReactNode }> = ({ g, at, children }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 9, EASE.out);
  const s = frame >= at ? 1 + 0.08 * Math.sin(Math.PI * p) : 1;
  return (
    <span key={g} style={{ display: 'inline-block', transform: `scale(${s.toFixed(4)})`, margin: '0 9px' }}>
      {children}
    </span>
  );
};

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (frame - T0) / LEN;
  const panelIn = ramp(frame, T0 - 8, 14, EASE.out); // already there under the push-through blur

  // ring collapse + heal
  const col = inOut(clamp(t / 0.28));
  const ringScale = mix(5.4, 1, col);
  const spin = 150 * (1 - (1 - col) ** 2);
  const heal = clamp((t - 0.1) / 0.18);
  const gapDeg = mix(70, 0, heal);
  const brake = t > 0.26 && t < 0.37 ? 1 + 0.06 * Math.sin(Math.PI * ((t - 0.26) / 0.11)) : 1;
  const swap = clamp((t - 0.27) / 0.04); // ring → mark crossfade at the brake
  const shock = clamp((t - 0.28) / 0.1);
  const shift = SHIFT * EASE.swift(clamp((t - 0.34) / 0.13));
  const wm = EASE.out(clamp((t - 0.46) / 0.24));
  // tagline lands with the voice ("en 7 jours"), not at the card's 0.72 (that would be 0.6 s late)
  const tag = ramp(frame, BEAT.jours - 8, 12, EASE.out);
  const price = ramp(frame, BEAT.prix - 4, 12, EASE.out);

  const R = ICON_H * 0.62;
  // chat icon rings once after landing, then every ~1.5 s
  const cw = (frame - BEAT.whatsapp - 8) % 45;
  const chatWiggle = frame >= BEAT.whatsapp + 8 && cw < 14 ? 12 * Math.sin(cw * 1.4) * Math.exp(-cw / 5) : 0;
  // number pill: breathing + a light sweep once all four groups are read out
  const done = BEAT.n75 + 12;
  const breathe = frame >= done ? 1 + 0.018 * Math.sin((2 * Math.PI * (frame - done)) / 40) : 1;
  const sweepT = frame >= done ? ((frame - done) % 60) / 22 : -1;
  return (
    <>
      {/* ink brand panel */}
      <div
        style={{
          position: 'absolute', left: PANEL.left, top: PANEL.top, width: PANEL.w, height: PANEL.h, borderRadius: 48, background: C.ink,
          overflow: 'hidden', opacity: panelIn, transform: `scale(${(0.96 + 0.04 * panelIn).toFixed(4)})`,
          boxShadow: '0 30px 70px rgba(17,17,17,0.28)',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 70% at 50% 35%, rgba(206,240,67,0.12), transparent 70%)' }} />
        {/* ring (performance state) */}
        {swap < 1 && (
          <svg
            width={PANEL.w} height={PANEL.h}
            style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - swap, overflow: 'visible' }}
          >
            {[0.86, 0.93, 1].map((echo, k) => (
              <g
                key={k}
                transform={`translate(${PANEL.w / 2} ${CY}) rotate(${spin.toFixed(2)}) scale(${(ringScale * (k < 2 && col < 0.95 ? 1 + (1 - echo) * (1 - col) * 2 : 1) * brake).toFixed(4)})`}
                opacity={k < 2 ? 0.25 * (1 - col) : 1}
              >
                <path d={arc(R, gapDeg / 2, 180 - gapDeg / 2)} stroke={C.limeLogo} strokeWidth={16 / Math.max(1, ringScale * 0.6)} fill="none" strokeLinecap="round" />
                <path d={arc(R, 180 + gapDeg / 2, 360 - gapDeg / 2)} stroke={C.limeLogo} strokeWidth={16 / Math.max(1, ringScale * 0.6)} fill="none" strokeLinecap="round" />
              </g>
            ))}
          </svg>
        )}
        {/* one shockwave at the brake */}
        {shock > 0 && shock < 1 && (
          <div
            style={{
              position: 'absolute', left: PANEL.w / 2 - R * (1 + 2.4 * shock), top: CY - R * (1 + 2.4 * shock),
              width: 2 * R * (1 + 2.4 * shock), height: 2 * R * (1 + 2.4 * shock), borderRadius: '50%',
              border: `2px solid rgba(206,240,67,${(0.8 * (1 - shock)).toFixed(3)})`,
            }}
          />
        )}
        {/* mark */}
        {swap > 0 && (
          <Img
            src={staticFile('img/dovasite-icon.png')}
            style={{
              position: 'absolute', left: PANEL.w / 2 - ICON_W / 2 + shift, top: CY - ICON_H / 2, width: ICON_W, height: ICON_H,
              opacity: swap, transform: `scale(${brake.toFixed(4)})`,
            }}
          />
        )}
        {/* wordmark */}
        {wm > 0 && (
          <Img
            src={staticFile('img/dovasite-wordmark.png')}
            style={{
              position: 'absolute', left: LOCK_LEFT + ICON_W + GAP, top: CY - WM_H / 2 + 4, width: WM_W, height: WM_H,
              clipPath: `inset(-10% ${((1 - wm) * 100).toFixed(2)}% -10% 0)`,
              filter: wm < 1 ? `blur(${(2.5 * (1 - wm)).toFixed(2)}px)` : undefined,
              transform: `translateX(${((1 - wm) * 8).toFixed(2)}px)`,
            }}
          />
        )}
        {/* tagline + price */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY + 96, textAlign: 'center', opacity: tag }}>
          <div style={{ font: `600 48px ${FONT.title}`, color: C.lime }}>Ton site en <span style={{ fontFamily: FONT.body }}>7</span> jours</div>
          <div style={{ font: `500 40px ${FONT.body}`, color: '#fff', marginTop: 14, opacity: price, transform: `translateY(${((1 - price) * 12).toFixed(1)}px)` }}>
            à partir de <b style={{ font: `700 56px ${FONT.body}`, color: C.lime }}>59&#8239;000 FCFA</b>
          </div>
        </div>
      </div>

      {/* WhatsApp CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', color: C.ink }}>
        <Grow at={BEAT.ecris - 2} dur={16}>
          <div style={{ font: `700 104px/1.05 ${FONT.title}`, letterSpacing: '-0.02em' }}>
            Écris{' '}
            <span style={{ position: 'relative', display: 'inline-block' }}>
              « SITE »
              <MarkerStroke at={BEAT.ecris + 12} width={420} thickness={18} rise={10} color={C.forest} style={{ left: -6, top: 92 }} seed={9} />
            </span>
          </div>
        </Grow>
        <div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 18, font: `700 64px ${FONT.title}` }}>
          <span style={{ display: 'inline-block', opacity: ramp(frame, BEAT.whatsapp - 4, 8, EASE.out), transform: `rotate(${chatWiggle.toFixed(2)}deg) scale(${ramp(frame, BEAT.whatsapp - 4, 12, EASE.overshoot).toFixed(4)})` }}>
            <Icon name="chat" size={70} stroke={2.4} />
          </span>
          <Words text="sur WhatsApp" at={BEAT.whatsapp - 2} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1175, display: 'flex', justifyContent: 'center' }}>
        <Pop at={BEAT.n650 - 10} dur={14}>
          <div
            style={{
              background: C.lime, borderRadius: 70, padding: '20px 40px', font: `700 60px ${FONT.body}`, color: C.ink,
              boxShadow: `0 0 0 4px ${C.ink}, 0 20px 40px rgba(17,17,17,0.18)`, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
              position: 'relative', overflow: 'hidden', transform: `scale(${breathe.toFixed(4)})`,
            }}
          >
            {sweepT >= 0 && sweepT <= 1 && (
              <span
                style={{
                  position: 'absolute', top: -20, bottom: -20, width: 120, left: `${(-20 + 130 * sweepT).toFixed(2)}%`,
                  background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.75), transparent)', transform: 'skewX(-18deg)',
                }}
              />
            )}
            <span style={{ marginRight: 6 }}>+237</span>
            <Group g={0} fs={66} at={BEAT.n650}>6&#8239;50</Group>
            <Group g={1} fs={66} at={BEAT.n67}>67</Group>
            <Group g={2} fs={66} at={BEAT.n12}>12</Group>
            <Group g={3} fs={66} at={BEAT.n75}>75</Group>
          </div>
        </Pop>
      </div>
    </>
  );
};
