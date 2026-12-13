// Plan 1 — Accroche. Stamp slam = slam-entrance-moves · score-slam (light-scene variant):
// hover in front of the lens (2.75→2.6, blur 10px) → 6f ease-in slam to 0.965 → spring back to 1,
// impact ring with white pressure disc + saturated ring (light scenes), vertical shake decaying over 5f.
// Only slam of the film (≤2 rule).
import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Grow, Hl, SceneOut } from '../ui';
import { SocialCard } from './Cards';

const LAND = BEAT.stampLand; // stamp hits the card
const SLAM0 = LAND - 6; // 6f ease-in slam
const HOVER0 = SLAM0 - 9; // 9f hover in front of the lens

const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/\s/g, ' ');

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // card settles in on frame 0 (already visible: no blank first frame)
  const cardIn = ramp(frame, 0, 16, EASE.out);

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
  const mark = ramp(frame, BEAT.perds + 16, 12, EASE.swift);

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
          <Grow at={0} dur={14}>
            <div>Si Facebook</div>
          </Grow>
          <Grow at={4} dur={14}>
            <div>ferme ta page…</div>
          </Grow>
        </div>
        {/* headline B */}
        {swap > 0 && (
          <div
            style={{
              position: 'absolute', left: MARGIN, right: 140, top: 250, opacity: swap,
              transform: `translateY(${(30 * (1 - swap)).toFixed(1)}px)`,
              font: `700 92px/1.06 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink,
            }}
          >
            <div>Page suspendue</div>
            <div>
              = <Hl p={mark}><span style={{ fontFamily: FONT.body }}>0</span> client</Hl>
            </div>
          </div>
        )}

        {/* page card */}
        <div
          style={{
            position: 'absolute', left: 130, top: 560,
            transform: `translateY(${((1 - cardIn) * 40).toFixed(1)}px) scale(${(0.95 + 0.05 * cardIn).toFixed(4)})`,
          }}
        >
          <SocialCard
            dim={dim}
            followers={<span style={{ color: zeroRed ? C.danger : C.ink }}>{fmt(followers)}</span>}
          />
        </div>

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
