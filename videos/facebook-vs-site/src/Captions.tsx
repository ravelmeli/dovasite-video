import React from 'react';
import { useCurrentFrame } from 'remotion';
import captions from './captions.json';
import { C, FONT, MARGIN } from './theme';
import { EASE, ramp } from './lib/Polish';

type Word = { w: string; s: number; e: number };
type Chunk = { s: number; e: number; words: Word[] };
const CHUNKS = captions as Chunk[];

// TikTok-style captions: ink pill, white text, the spoken word turns lime.
// Sits just above the TikTok UI zone (y ≈ 1390–1500).
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) {
    const next = CHUNKS[i + 1];
    const end = Math.min(CHUNKS[i].e + 0.45, next ? next.s : Infinity);
    if (t >= CHUNKS[i].s - 0.05 && t < end) idx = i;
  }
  if (idx < 0) return null;
  const ch = CHUNKS[idx];
  const inP = ramp(frame, Math.round((ch.s - 0.05) * 30), 5, EASE.snappy);
  return (
    <div
      style={{
        position: 'absolute',
        left: MARGIN - 20,
        right: 140,
        bottom: 1920 - 1510,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'rgba(17,17,17,0.9)',
          borderRadius: 22,
          padding: '14px 26px 16px',
          font: `600 56px/1.22 ${FONT.body}`,
          color: '#fff',
          textAlign: 'center',
          transform: `translateY(${((1 - inP) * 14).toFixed(2)}px) scale(${(0.97 + 0.03 * inP).toFixed(4)})`,
          opacity: inP,
          boxShadow: '0 12px 30px rgba(17,17,17,0.18)',
        }}
      >
        {ch.words.map((w, i) => {
          const nx = ch.words[i + 1];
          const active = t >= w.s - 0.04 && t < (nx ? nx.s - 0.04 : ch.e + 0.45);
          return (
            <React.Fragment key={i}>
            <span
              style={{
                color: active ? C.lime : '#fff', display: 'inline-block',
                // spoken word kicks up slightly as it lights
                transform: active ? `translateY(${(-6 * (1 - ramp(frame, Math.round((w.s - 0.04) * 30), 7, EASE.out))).toFixed(2)}px)` : undefined,
              }}
            >
              {w.w}
            </span>
            {i < ch.words.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
