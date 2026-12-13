// Raison 2 — radial-wave adapted to a 10×10 grid (100 dots = 10 000 followers, 1 dot = 100).
// Wave: offset = dist·0.35, per-dot window 0.18, overshoot 1+0.5·sin(w·π). On paper the brightness
// pulse is invisible (card pitfall), so "lit" = lime fill + ink ring instead of a glow.
// Then the reach drop: non-reached dots fade in reading order (0.4f stagger, 5f each, like
// type-and-filter's departure), 7 reached dots stay lit and pulse once.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT } from '../theme';
import { EASE, ramp } from '../lib/Polish';
import { Headline, Pop, SceneOut, cardStyle } from '../ui';

const COLS = 10;
const ROWS = 10;
const DOT = 46;
const GAP = 22;
const GRID_W = COLS * DOT + (COLS - 1) * GAP;
const LEFT = (1080 - GRID_W) / 2;
const TOP = 700;
const WAVE0 = BEAT.abonnes + 6;
const WAVE_LEN = 75; // frames for t: 0→1
const REACHED = new Set([12, 27, 41, 58, 66, 83, 95]); // 7 of 100 (deterministic)
const DIM0 = BEAT.petite + 4;

export const R2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (frame - WAVE0) / WAVE_LEN;
  const cx = (COLS - 1) / 2;
  const cy = (ROWS - 1) / 2;
  const maxD = Math.hypot(cx, cy);
  const counterIn = ramp(frame, BEAT.abonnes - 2, 14, EASE.out);
  const count = Math.round(10000 * ramp(frame, BEAT.abonnes - 2, 26, EASE.out));

  const dots = [];
  let rank = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const dist = Math.hypot(c - cx, r - cy) / maxD;
      const w1 = Math.max(0, Math.min(1, (t - dist * 0.35) / 0.18));
      let scale = w1 <= 0 ? 0.55 : w1 < 1 ? 0.55 + 0.45 * w1 + 0.5 * Math.sin(w1 * Math.PI) : 1;
      const reached = REACHED.has(i);
      let off = 0;
      if (!reached) {
        off = ramp(frame, DIM0 + rank * 0.4, 5, EASE.out);
        rank++;
      }
      const pulse = reached ? Math.sin(Math.PI * ramp(frame, DIM0 + 12, 14, EASE.linear)) : 0;
      scale = scale * (1 - 0.18 * off) + 0.35 * pulse;
      const lit = w1 > 0.15 ? 1 - off : 0;
      dots.push(
        <div
          key={i}
          style={{
            position: 'absolute', left: LEFT + c * (DOT + GAP), top: TOP + r * (DOT + GAP), width: DOT, height: DOT, borderRadius: '50%',
            background: lit > 0.5 ? C.lime : C.dotOff,
            boxShadow: lit > 0.5 ? `inset 0 0 0 4px ${C.ink}` : 'none',
            transform: `scale(${scale.toFixed(4)})`,
          }}
        />,
      );
    }
  }

  return (
    <SceneOut at={SCENES.r2.to - 12}>
      <Headline at={SCENES.r2.from + 10} l1="Tes abonnés" l2="" hl="ne te voient pas" size={86} />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: counterIn,
          font: `700 72px ${FONT.body}`, color: C.ink, fontVariantNumeric: 'tabular-nums',
        }}
      >
        {count.toLocaleString('fr-FR').replace(/\s/g, ' ')} <span style={{ font: `500 44px ${FONT.body}`, color: C.muted }}>abonnés</span>
      </div>
      {dots}
      <div style={{ position: 'absolute', left: 150, right: 150, top: 1150 }}>
        <Pop at={BEAT.moins}>
          <div style={{ ...cardStyle(22), padding: '26px 36px', textAlign: 'center' }}>
            <div style={{ font: `700 64px/1.1 ${FONT.title}`, color: C.ink }}>
              Moins d’<span style={{ fontFamily: FONT.body }}>1</span> sur <span style={{ fontFamily: FONT.body }}>10</span>
            </div>
            <div style={{ font: `500 32px ${FONT.body}`, color: C.muted, marginTop: 6 }}>voit tes publications</div>
          </div>
        </Pop>
      </div>
    </SceneOut>
  );
};
