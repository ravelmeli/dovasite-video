// v3 « style référence » : deux univers qui alternent à chaque scène (papier clair / forêt sombre),
// même motif de drapé « soie » décliné dans les deux teintes, qui dérive lentement.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SCENES } from './timeline';
import { C } from './theme';
import { Grain } from './lib/Polish';

export type Tone = 'paper' | 'forest';
export const SCENE_TONE: Record<keyof typeof SCENES, Tone> = {
  hook: 'paper',
  constat: 'forest',
  r1: 'paper',
  r2: 'forest',
  r3: 'paper',
  r4: 'forest',
  solution: 'paper',
  cta: 'paper',
};
export const sceneAt = (f: number): keyof typeof SCENES => {
  const keys = Object.keys(SCENES) as (keyof typeof SCENES)[];
  for (const k of keys) if (f >= SCENES[k].from && f < SCENES[k].to) return k;
  return f < 0 ? 'hook' : 'cta';
};
export const toneAt = (f: number): Tone => SCENE_TONE[sceneAt(f)];

// text palette per universe
export const INK: Record<Tone, { text: string; pale: string; key: string; muted: string; ring: string; track: string }> = {
  paper: { text: C.ink, pale: '#B9BFB2', key: C.ink, muted: C.muted, ring: C.forest, track: C.dotOff },
  forest: { text: '#F4F6EE', pale: '#6F8A74', key: C.lime, muted: '#A9B8AB', ring: C.lime, track: 'rgba(255,255,255,0.16)' },
};

const SILK: Record<Tone, { base: string; hi: string; sh: string; glow: string }> = {
  paper: { base: '#EEF0E7', hi: 'rgba(255,255,255,0.95)', sh: 'rgba(190,198,178,0.55)', glow: 'rgba(206,240,67,0.20)' },
  forest: { base: '#22332A', hi: 'rgba(86,122,90,0.55)', sh: 'rgba(8,16,10,0.60)', glow: 'rgba(206,240,67,0.10)' },
};

// Drapé : deux couches de grands plis diagonaux (dégradés doux), un halo citron, du grain.
// Surdimensionné (inset −30 %) pour rester couvrant quand la scène est dézoomée pendant un raccord.
export const Silk: React.FC<{ tone: Tone; seed?: number }> = ({ tone, seed = 0 }) => {
  const frame = useCurrentFrame();
  const k = SILK[tone];
  const t = frame + seed * 400;
  const folds = (a: number) =>
    `linear-gradient(${a}deg, transparent 0%, ${k.hi} 14%, transparent 27%, ${k.sh} 41%, transparent 52%, ${k.hi} 63%, transparent 74%, ${k.sh} 88%, transparent 100%)`;
  return (
    <div style={{ position: 'absolute', top: '-30%', left: '-30%', right: '-30%', bottom: '-30%', background: k.base, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          backgroundImage: folds(118),
          backgroundSize: '240% 240%',
          backgroundPosition: `${(30 + 12 * Math.sin(t / 140)).toFixed(2)}% ${(40 + t * 0.06).toFixed(2)}%`,
          opacity: 0.9,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: folds(64),
          backgroundSize: '300% 300%',
          backgroundPosition: `${(60 - t * 0.05).toFixed(2)}% ${(50 + 10 * Math.cos(t / 170)).toFixed(2)}%`,
          opacity: 0.45,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(45% 28% at 50% 42%, ${k.glow}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: tone === 'forest' ? 'radial-gradient(80% 60% at 50% 45%, transparent 55%, rgba(5,10,6,0.55) 100%)' : 'radial-gradient(85% 65% at 50% 45%, transparent 60%, rgba(48,70,51,0.10) 100%)' }} />
      <Grain opacity={tone === 'forest' ? 0.07 : 0.05} step={3} blend={tone === 'forest' ? 'overlay' : 'multiply'} />
    </div>
  );
};
