// Plan 1 — Accroche. Stamp slam = slam-entrance-moves · score-slam (light-scene variant):
// hover in front of the lens (2.75→2.6, blur 10px) → 6f ease-in slam to 0.965 → spring back to 1,
// impact ring with white pressure disc + saturated ring (light scenes), vertical shake decaying over 5f.
// Only slam of the film (≤2 rule).
import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Hl, SceneOut } from '../ui';
import { Float, Words } from '../fx';
import { SocialCard } from './Cards';

const LAND = BEAT.stampLand; // stamp hits the card
const SLAM0 = LAND - 6; // 6f ease-in slam
const HOVER0 = SLAM0 - 9; // 9f hover in front of the lens

const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/\s/g, ' ');

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // card rises out of a 3D tilt; already ~40% in on frame 0 (no blank first frame)
  const cardIn = ramp(frame, -8, 24, EASE.snappy);

  // stamp
  const hover = ramp(frame, HOVER0, 9, EASE.smooth);
  const slam = frame < SLAM0 ? 0 : Math.min(1, ((frame - SLAM0) / 6) ** 2);
  const sp = spring({ frame: frame - LAND, fps, config: { damping: 14 } });
  let stampScale = mix(2.75, 2.6, hover);
  if (frame >= SLAM0) stampScale = mix(2.6, 0.965, slam);
  if (frame >= LAND) stampScale = mix(0.965, 1, sp);
  const stampBlur = frame < LAND ? mix(10, 0, slam) : 0;
  const stampOpacity = frame < HOVER0 ? 0 : frame < LAND ? 0.55 + 0.45 * slam : 1;
  const stampRot = frame < LAND ? mix(-4, -10, slam) : -10;

  // impact: ring (expand out-cubic, fade linear — decoupled), shake 5f exp decay
  const ringT = frame - LAND;
  const ringP = ringT < 0 ? 0 : 1 - (1 - Math.min(1, ringT / 16)) ** 3;
  const ringFade = ringT < 0 ? 0 : Math.max(0, 1 - ringT / 16);
  const shake = ringT >= 0 && ringT < 6 ? 16 * Math.exp(-ringT / 1.6) * (ringT % 2 === 0 ? 1 : -1) : 0;

  // followers drain 12 400 → 0 while "tu perds tous tes clients"
  const drain = ramp(frame, BEAT.perds - 4, 30, EASE.exit);
  const followers = Math.round(12400 * (1 - drain));
  const zeroRed = drain >= 1;
  const dim = ramp(frame, LAND, 14, EASE.out);

  // headline: "Si Facebook ferme ta page…" → "Page suspendue = 0 client"
  const swapOut = ramp(frame, BEAT.perds - 2, 6, EASE.exit);
  const swap = ramp(frame, BEAT.perds + 4, 10, EASE.out);
  const mark = ramp(frame, BEAT.perds + 34, 12, EASE.swift);

  return (
    <SceneOut at={SCENES.hook.to - 10} dur={10}>
      <AbsoluteFill style={{ transform: `translateY(${shake.toFixed(2)}px)` }}>
        {/* headline A */}
        <div
          style={{
            position: 'absolute', left: MARGIN, right: 140, top: 250, opacity: 1 - swapOut,
            transform: `translateY(${(-30 * swapOut).toFixed(1)}px)`,
            font: `700 92px/1.06 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink,
          }}
        >
          <div><Words text="Si Facebook" at={-4} /></div>
          <div><Words text="ferme ta page…" at={BEAT.ferme - 6} /></div>
        </div>
        {/* headline B */}
        {swap > 0 && (
          <div
            style={{
              position: 'absolute', left: MARGIN, right: 140, top: 250,
              font: `700 92px/1.06 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink,
            }}
          >
            <div><Words text="Page suspendue" at={BEAT.perds + 4} /></div>
            <div>
              <Words text="=" at={BEAT.perds + 12} />{' '}
              <Hl p={mark}>
                <Words text="0 client" at={BEAT.perds + 16} wordStyle={(i) => (i === 0 ? { fontFamily: FONT.body } : undefined)} />
              </Hl>
            </div>
          </div>
        )}

        {/* page card */}
        <div
          style={{
            position: 'absolute', left: 130, top: 560,
            opacity: Math.min(1, 0.4 + cardIn), transformOrigin: 'center top',
            transform: `perspective(1800px) translateY(${((1 - cardIn) * 170).toFixed(1)}px) rotateX(${((1 - cardIn) * 30).toFixed(2)}deg) scale(${(0.88 + 0.12 * cardIn).toFixed(4)})`,
          }}
        >
          <Float amp={6} seed={0.6}>
          <SocialCard
            dim={dim}
            followers={<span style={{ color: zeroRed ? C.danger : C.ink }}>{fmt(followers)}</span>}
          />
          </Float>
        </div>

        {/* red vignette breath on impact */}
        {ringT >= 0 && ringT < 20 && (
          <div style={{ position: 'absolute', inset: -100, background: `radial-gradient(70% 55% at 50% 47%, transparent 55%, rgba(229,72,61,${(0.22 * Math.exp(-ringT / 6)).toFixed(3)}) 100%)` }} />
        )}
        {/* impact ring: white pressure disc + saturated ring */}
        {ringT >= 0 && ringT < 18 && (
          <div style={{ position: 'absolute', left: 540, top: 905, width: 0, height: 0 }}>
            <div
              style={{
                position: 'absolute', width: 1400 * ringP, height: 1400 * ringP, left: -700 * ringP, top: -700 * ringP,
                borderRadius: '50%', background: `rgba(255,255,255,${(0.55 * ringFade).toFixed(3)})`,
                border: `${(10 * ringFade + 1.5).toFixed(1)}px solid rgba(229,72,61,${(0.85 * ringFade).toFixed(3)})`,
              }}
            />
          </div>
        )}

        {/* stamp */}
        <div
          style={{
            position: 'absolute', left: 540, top: 905, opacity: stampOpacity,
            transform: `translate(-50%, -50%) rotate(${stampRot}deg) scale(${stampScale.toFixed(4)})`,
            filter: stampBlur > 0.2 ? `blur(${stampBlur.toFixed(2)}px)` : undefined,
            border: `10px solid ${C.danger}`, color: C.danger, borderRadius: 22, padding: '8px 36px',
            font: `700 66px ${FONT.title}`, letterSpacing: '0.02em', textTransform: 'uppercase', whiteSpace: 'nowrap',
            background: 'rgba(255,255,255,0.78)',
          }}
        >
          Page suspendue
        </div>
      </AbsoluteFill>
    </SceneOut>
  );
};
