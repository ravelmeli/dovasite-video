// title-demote-to-label (A): "4 raisons" reveals centred (rise 16f), holds ≥18f with a 1.5% push,
// then ONE continuous 26f demotion (bezier .6,0,.18,1) scale→0.3 to the top-left label slot,
// left-centre origin, centring translate eases to 0, speed blur during flight.
// The landed label persists through the 4 reasons with a 4-step progress bar.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, SpeedBlur, bezier, mix, ramp } from '../lib/Polish';
import { WHIP_LEAD, WHIP_LEN, whipP } from '../fx';
import { INK, toneAt } from '../tone';

const REVEAL = BEAT.voici + 2;
const DEMOTE = BEAT.demote;
const HERO = 160;
const LABEL_SCALE = 0.3; // ≈48px label
const SLOT = { x: MARGIN, y: 205 };
const CENTER = { x: 540, y: 1200 };
const DEMOTE_EASE = bezier(0.6, 0, 0.18, 1);
// each step fills as the reason iris lands in it (cut + hold + shrink)
const STEPS = [SCENES.r1.from, SCENES.r2.from, SCENES.r3.from, SCENES.r4.from].map((c) => c + 19);

export const SectionLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const ink = INK[toneAt(frame)];
  if (frame < REVEAL || frame >= SCENES.solution.from - WHIP_LEAD + WHIP_LEN) return null;

  const demAt = (f: number) => ramp(f, DEMOTE, 26, DEMOTE_EASE);
  const dem = demAt(frame);
  const v = demAt(frame + 0.5) - demAt(frame - 0.5);
  const hold = ramp(frame, REVEAL + 14, DEMOTE - REVEAL - 14, EASE.linear);
  const scale = mix(1 + 0.015 * hold, LABEL_SCALE, dem);
  const x = mix(CENTER.x, SLOT.x, dem);
  const y = mix(CENTER.y, SLOT.y, dem);
  const rise = ramp(frame, REVEAL, 16, EASE.out);
  const whipY = -1920 * whipP(frame - (SCENES.solution.from - WHIP_LEAD)); // leaves with the R4 → solution whip

  // progress bar (after landing)
  const barIn = ramp(frame, DEMOTE + 22, 12, EASE.out);

  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${whipY.toFixed(1)}px)` }}>
      <SpeedBlur vx={v * (SLOT.x - CENTER.x)} vy={v * (SLOT.y - CENTER.y)} amount={0.2} max={12}>
        <div
          style={{
            position: 'absolute', left: x, top: y,
            transform: `translate(${(-(1 - dem) * 50).toFixed(3)}%, -50%) scale(${scale.toFixed(4)})`,
            transformOrigin: 'left center', whiteSpace: 'nowrap',
            font: `700 ${HERO}px/1 ${FONT.title}`, letterSpacing: '-0.03em', color: ink.text,
            clipPath: `inset(-20% -5% ${((1 - rise) * 100).toFixed(2)}% -5%)`,
          }}
        >
          <span style={{ display: 'inline-block', transform: `translateY(${((1 - rise) * 60).toFixed(1)}px)` }}>
            <span
              style={{
                display: 'inline-block', fontFamily: FONT.body, background: C.lime, color: C.ink, borderRadius: 26,
                padding: '0 34px', marginRight: 24,
              }}
            >
              4
            </span>
            raisons
          </span>
        </div>
      </SpeedBlur>
      {/* 4-step progress */}
      {barIn > 0 && (
        <div style={{ position: 'absolute', left: SLOT.x + 330, top: SLOT.y - 6, display: 'flex', gap: 10, opacity: barIn }}>
          {STEPS.map((st, i) => {
            const fill = ramp(frame, st, 8, EASE.out);
            return (
              <div key={i} style={{ width: 70, height: 12, borderRadius: 6, background: ink.track, overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', background: ink === INK.forest ? C.lime : C.ink, transformOrigin: 'left', transform: `scaleX(${fill.toFixed(4)})` }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
