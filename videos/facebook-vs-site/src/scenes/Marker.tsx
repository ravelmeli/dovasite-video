// Marker stroke (marker-underline-title): variable-width felt-tip stroke drawn left→right in 10f,
// slightly rising left-low → right-high, ends ~0.6× the middle width, rough edge via feTurbulence.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../lib/Polish';

export const MarkerStroke: React.FC<{
  at: number;
  width: number;
  thickness?: number;
  rise?: number;
  color: string;
  dur?: number;
  style?: React.CSSProperties;
  seed?: number;
}> = ({ at, width, thickness = 18, rise = 10, color, dur = 10, style, seed = 3 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, dur, EASE.swift);
  if (frame < at) return null;
  const id = `mk-${seed}-${at}`;
  const N = 24;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = u * width;
    const yc = thickness + rise * (1 - u) + Math.sin(u * 6.1 + seed) * 1.6; // left low, right high, slight wobble
    const w = thickness * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * 0.5;
    top.push(`${x.toFixed(1)},${(yc - w).toFixed(1)}`);
    bot.unshift(`${x.toFixed(1)},${(yc + w).toFixed(1)}`);
  }
  const h = thickness * 2 + rise;
  return (
    <svg
      width={width}
      height={h}
      viewBox={`0 0 ${width} ${h}`}
      style={{ position: 'absolute', overflow: 'visible', clipPath: `inset(-20px ${((1 - p) * 100).toFixed(2)}% -20px -20px)`, ...style }}
    >
      <defs>
        <filter id={id} x="-5%" y="-40%" width="110%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="3.5" />
        </filter>
      </defs>
      <polygon points={[...top, ...bot].join(' ')} fill={color} filter={`url(#${id})`} strokeLinejoin="round" />
    </svg>
  );
};
