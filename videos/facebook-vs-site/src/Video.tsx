import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { BEAT, SCENES, TOTAL, s } from './timeline';
import { Paper, useFonts } from './ui';
import { Iris, WHIP_LEAD, WHIP_LEN, whipP } from './fx';
import { EASE, SpeedBlur } from './lib/Polish';
import { Captions } from './Captions';
import { Hook } from './scenes/Hook';
import { Constat } from './scenes/Constat';
import { SectionLabel } from './scenes/SectionLabel';
import { R1 } from './scenes/R1';
import { R2 } from './scenes/R2';
import { R3 } from './scenes/R3';
import { R4 } from './scenes/R4';
import { Solution } from './scenes/Solution';
import { Cta } from './scenes/Cta';

export const schema = z.object({ bgm: z.boolean() });

const SHOTS: { key: keyof typeof SCENES; C: React.FC }[] = [
  { key: 'hook', C: Hook },
  { key: 'constat', C: Constat },
  { key: 'r1', C: R1 },
  { key: 'r2', C: R2 },
  { key: 'r3', C: R3 },
  { key: 'r4', C: R4 },
  { key: 'solution', C: Solution },
  { key: 'cta', C: Cta },
];

// Sound events: [file, frame of the audible hit, volume, startFrom (frames into the file), length]
// Hit frames are aligned to each file's measured energy peak (audio-manifest.json).
const SFX: [string, number, number, number?, number?][] = [
  ['fs-683031.mp3', BEAT.stampLand - 6, 0.6], // rubber-stamp thump, peak 0.185 s
  ['fs-879272.mp3', BEAT.stampLand, 0.3], // low thud under the stamp
  ['fs-878248.mp3', BEAT.faux, 0.5], // marker strike
  ['fs-60030.mp3', BEAT.demote - 4, 0.22], // title demotes (whoosh, peak 0.145 s)
  ['fs-388958.mp3', BEAT.comptoir - 2, 0.7],
  ['fs-388958.mp3', BEAT.regles - 2, 0.7],
  ['fs-388958.mp3', BEAT.suspendre + 2, 0.7],
  ['fs-388958.mp3', BEAT.pirate - 2, 0.7],
  ['fs-630019.mp3', BEAT.tonSite - 2, 1], // card flip: page turn (quiet file)
  ['fs-878248.mp3', BEAT.petite + 4, 0.45], // reach drops
  ['fs-388958.mp3', BEAT.moins - 2, 0.7],
  ['fs-447909.mp3', BEAT.restaurant, 0.45, 0, 17 * 3], // typing, cut to the typing length
  ['fs-687107.mp3', BEAT.appelle - 4, 0.9], // click, peak 0.145 s
  ['fs-388958.mp3', BEAT.payer - 8, 0.6],
  ['fs-60030.mp3', BEAT.unSite - 4, 0.3], // slider fast swing
  ['fs-388958.mp3', BEAT.unSite + 12, 0.45], // rebound tick
  ['fs-878248.mp3', BEAT.gmail, 0.35], // slow sweep
  ['fs-388958.mp3', SCENES.solution.from + 140, 0.55], // target receives
  ['fs-879272.mp3', SCENES.cta.from + 28, 0.5], // logo brake
  ['fs-878248.mp3', BEAT.ecris + 12, 0.4], // marker underline
  ['fs-388958.mp3', BEAT.n650 - 10, 0.7], // number pill
  // reason irises: whoosh as the disc covers, tick as it lands in the progress bar
  ...[SCENES.r1.from, SCENES.r2.from, SCENES.r3.from, SCENES.r4.from].flatMap((c) => [
    ['fs-60030.mp3', c - 7, 0.32] as [string, number, number],
    ['fs-388958.mp3', c + 21, 0.35] as [string, number, number],
  ]),
  // whip-pans
  ...[SCENES.constat.from, SCENES.solution.from, SCENES.cta.from].map((c) => ['fs-878248.mp3', c - 3, 0.5] as [string, number, number]),
];

// peak-normalised copies (−1 dBFS) of the quiet files; volumes below are set for these copies
const NORM: Record<string, string> = {
  'fs-388958.mp3': 'fs-388958-norm.mp3',
  'fs-630019.mp3': 'fs-630019-norm.mp3',
  'fs-878248.mp3': 'fs-878248-norm.mp3',
};

const VOICE_END = s(68.45);
// reason cuts are hidden under the lime iris; the other cuts are vertical whip-pans
const CUTS = [SCENES.r1.from, SCENES.r2.from, SCENES.r3.from, SCENES.r4.from];
const WHIPS: number[] = [SCENES.constat.from, SCENES.solution.from, SCENES.cta.from];
const H = 1920;
// vertical offset of a scene (null = not rendered). Whip: both scenes ride one continuous strip.
const sceneY = (key: keyof typeof SCENES, f: number): number | null => {
  const sc = SCENES[key];
  const inWhip = WHIPS.includes(sc.from);
  const outWhip = WHIPS.includes(sc.to);
  const start = sc.from - (inWhip ? WHIP_LEAD : 0);
  const stop = sc.to + (outWhip ? WHIP_LEN - WHIP_LEAD : 0);
  if (f < start || f >= stop) return null;
  if (inWhip && f < start + WHIP_LEN) return H * (1 - whipP(f - start));
  if (outWhip && f >= sc.to - WHIP_LEAD) return -H * whipP(f - (sc.to - WHIP_LEAD));
  return 0;
};

export const Video: React.FC<z.infer<typeof schema>> = ({ bgm }) => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      {SHOTS.map(({ key, C }) => {
        const y0 = sceneY(key, frame);
        if (y0 === null) return null;
        const sc = SCENES[key];
        const vy = (sceneY(key, frame + 0.5) ?? y0) - (sceneY(key, frame - 0.5) ?? y0);
        // slow continuous push-in over the whole scene (camera never fully still)
        const push = 1 + 0.04 * EASE.smooth(Math.max(0, Math.min(1, (frame - sc.from) / (sc.to - sc.from))));
        return (
          <SpeedBlur key={key} vx={0} vy={vy} amount={0.085} max={64}>
            <AbsoluteFill style={{ transform: `translateY(${y0.toFixed(2)}px) scale(${push.toFixed(4)})`, transformOrigin: '50% 46%' }}>
              <C />
            </AbsoluteFill>
          </SpeedBlur>
        );
      })}
      <SectionLabel />
      {CUTS.map((cut, i) => (
        <Iris key={i} cut={cut} n={i + 1} slot={{ x: 420 + i * 80 + 35, y: 205 }} />
      ))}
      <Captions />

      <Audio src={staticFile('audio/voix-off.wav')} volume={0.9} />
      {bgm && (
        <Audio
          src={staticFile('audio/bgm.mp3')}
          loop
          volume={(f) =>
            interpolate(f, [0, 15, VOICE_END, VOICE_END + 20, TOTAL - 40, TOTAL - 1], [0, 0.075, 0.075, 0.2, 0.2, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      )}
      {SFX.map(([file, at, vol, start = 0, len], i) => (
        <Sequence key={i} from={Math.max(0, at)} durationInFrames={len ?? 45} layout="none">
          <Audio src={staticFile(`audio/sfx/${NORM[file] ?? file}`)} volume={vol} startFrom={start} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
