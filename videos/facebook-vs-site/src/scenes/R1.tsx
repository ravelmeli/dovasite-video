// Raison 1 — card-flip-reveal: the rented page (front) flips into the owned site (back).
// 4f anticipation (−10°) → 16f flip to 194° (bezier .55,0,.3,1) → spring (damping 15) back to 180°,
// lift +6% during flip, faces darken with |cos θ| (≤0.55), narrow edge light peaking at 90°.
// Back content scales 1.08→1 on landing, label 4f later. Single card (≤4).
import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';
import { Headline, Icon, Pop, SceneOut } from '../ui';
import { SiteCard, SocialCard } from './Cards';

const PREP = BEAT.tonSite - 6;
const FLIP = PREP + 4;
const LAND = FLIP + 16;
const flipEase = bezier(0.55, 0, 0.3, 1);

const Threat: React.FC<{ at: number; text: string; style: React.CSSProperties; out: number }> = ({ at, text, style, out }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, out, 7, EASE.exit);
  return (
    <div style={{ position: 'absolute', ...style, opacity: 1 - o, transform: `scale(${(1 - 0.3 * o).toFixed(3)})` }}>
      <Pop at={at}>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `4px solid ${C.danger}`,
            borderRadius: 40, padding: '14px 28px 14px 16px', font: `600 36px ${FONT.body}`, color: C.ink,
            boxShadow: '0 14px 30px rgba(17,17,17,0.14)', whiteSpace: 'nowrap',
          }}
        >
          <span style={{ width: 46, height: 46, borderRadius: '50%', background: C.danger, color: '#fff', display: 'grid', placeItems: 'center', font: `700 32px ${FONT.body}` }}>
            !
          </span>
          {text}
        </div>
      </Pop>
    </div>
  );
};

export const R1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let angle = 0;
  if (frame >= PREP && frame < FLIP) angle = mix(0, -10, ramp(frame, PREP, 4, EASE.out));
  else if (frame >= FLIP && frame < LAND) angle = mix(-10, 194, flipEase((frame - FLIP) / 16));
  else if (frame >= LAND) angle = mix(194, 180, spring({ frame: frame - LAND, fps, config: { damping: 15 } }));
  const lift = frame >= FLIP && frame < LAND + 8 ? Math.sin(Math.PI * Math.min(1, (frame - FLIP) / 24)) : 0;
  const rad = (angle * Math.PI) / 180;
  const shade = 1 - (1 - Math.abs(Math.cos(rad))) * 0.55; // ≤0.55 darkening at the thin edge
  const edge = Math.max(0, 1 - Math.abs(Math.abs(angle) - 90) / 30); // light band peaks at 90°
  const showBack = Math.abs(angle) > 90;

  const cardIn = ramp(frame, SCENES.r1.from + 22, 18, EASE.out);
  const backPop = ramp(frame, LAND, 12, EASE.out);
  const backLabel = ramp(frame, LAND + 4, 12, EASE.out);

  return (
    <SceneOut at={SCENES.r1.to - 12}>
      <Headline at={SCENES.r1.from + 10} l1="Ta page n’est" l2="" hl="pas à toi" />

      <div
        style={{
          position: 'absolute', left: 130, top: 610, width: 820, height: 660, perspective: 2400,
          opacity: cardIn, transform: `translateY(${((1 - cardIn) * 50).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
            transform: `rotateY(${angle.toFixed(3)}deg) scale(${(1 + 0.06 * lift).toFixed(4)})`,
          }}
        >
          {/* front: rented page */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', filter: `brightness(${shade.toFixed(3)})` }}>
            <SocialCard />
            <div style={{ position: 'absolute', right: -14, top: -34, transform: 'rotate(5deg)' }}>
              <Pop at={BEAT.comptoir}>
                <div style={{ background: C.ink, color: '#fff', font: `600 34px ${FONT.body}`, padding: '12px 26px', borderRadius: 40, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Icon name="pin" size={34} color={C.lime} /> Comptoir loué
                </div>
              </Pop>
            </div>
          </div>
          {/* back: owned site */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', filter: `brightness(${shade.toFixed(3)})` }}>
            <div style={{ transform: `scale(${showBack ? (1.08 - 0.08 * backPop).toFixed(4) : 1})`, transformOrigin: 'center' }}>
              <SiteCard height={560} />
            </div>
            <div
              style={{
                position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', gap: 18, alignItems: 'center',
                opacity: backLabel, transform: `translateY(${((1 - backLabel) * 18).toFixed(1)}px)`,
              }}
            >
              <span style={{ background: C.lime, borderRadius: 40, padding: '10px 26px', font: `700 40px ${FONT.title}`, color: C.ink }}>À TOI</span>
              <span style={{ font: `600 38px ${FONT.body}`, color: C.ink }}>ton nom sur la porte</span>
            </div>
          </div>
          {/* edge light */}
          {edge > 0.01 && (
            <div
              style={{
                position: 'absolute', inset: 0, borderRadius: 34, pointerEvents: 'none',
                background: `linear-gradient(90deg, transparent ${(20 + 60 * ((angle - 60) / 60)).toFixed(1)}%, rgba(255,255,255,${(0.7 * edge).toFixed(3)}) ${(30 + 60 * ((angle - 60) / 60)).toFixed(1)}%, transparent ${(40 + 60 * ((angle - 60) / 60)).toFixed(1)}%)`,
                mixBlendMode: 'screen',
              }}
            />
          )}
        </div>
      </div>

      {/* threats around the rented page */}
      <Threat at={BEAT.regles} out={PREP - 6} text="Règles changées" style={{ left: 60, top: 700 }} />
      <Threat at={BEAT.suspendre + 4} out={PREP - 6} text="Page suspendue" style={{ left: 450, top: 770 }} />
      <Threat at={BEAT.pirate} out={PREP - 6} text="Piratage" style={{ left: 560, top: 1240 }} />
    </SceneOut>
  );
};
