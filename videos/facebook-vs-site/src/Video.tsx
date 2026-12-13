import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { BEAT, SCENES, TOTAL, s } from './timeline';
import { Paper, useFonts } from './ui';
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
  ['fs-683031.mp3', BEAT.stampLand - 6, 0.85], // rubber-stamp thump, peak 0.185 s
  ['fs-879272.mp3', BEAT.stampLand, 0.45], // low thud under the stamp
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
  // scene changes
  ['fs-878248.mp3', SCENES.r1.from, 0.3],
  ['fs-878248.mp3', SCENES.r2.from, 0.3],
  ['fs-878248.mp3', SCENES.r3.from, 0.3],
  ['fs-878248.mp3', SCENES.r4.from, 0.3],
  ['fs-878248.mp3', SCENES.solution.from, 0.3],
];

const VOICE_END = s(68.45);

export const Video: React.FC<z.infer<typeof schema>> = ({ bgm }) => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      {SHOTS.map(({ key, C }) => {
        const sc = SCENES[key];
        return frame >= sc.from && frame < sc.to ? <C key={key} /> : null;
      })}
      <SectionLabel />
      <Captions />

      <Audio src={staticFile('audio/voix-off.wav')} volume={1} />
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
          <Audio src={staticFile(`audio/sfx/${file}`)} volume={vol} startFrom={start} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
