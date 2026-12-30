import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { BEAT, SCENES, TOTAL, s } from './timeline';
import { Paper, useFonts } from './ui';
import { Iris, WHIP_LEAD, WHIP_LEN, whipP } from './fx';
import { EASE, SpeedBlur, ramp } from './lib/Polish';
import { VoiceText } from './VoiceText';
import { SCENE_TONE, Silk } from './tone';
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
  ['fs-878248.mp3', SCENES.solution.from - 3, 0.5],
  // push-through cuts: rising whoosh into the object, low thump as the new shot lands
  ...[SCENES.constat.from, SCENES.cta.from].flatMap((c) => [
    ['fs-60030.mp3', c - 9, 0.4] as [string, number, number],
    ['fs-879272.mp3', c, 0.22] as [string, number, number],
  ]),
];

// peak-normalised copies (−1 dBFS) of the quiet files; volumes below are set for these copies
const NORM: Record<string, string> = {
  'fs-388958.mp3': 'fs-388958-norm.mp3',
  'fs-630019.mp3': 'fs-630019-norm.mp3',
  'fs-878248.mp3': 'fs-878248-norm.mp3',
};

const VOICE_END = s(68.45);
// reason cuts are hidden under the lime iris; R4 → solution is a vertical whip-pan;
// hook → constat and solution → cta are "flou → coupe → flou" pushes THROUGH an object:
// the outgoing shot accelerates into it (ease-in, ×2.3, blur), the cut lands on the blur peak,
// the incoming shot arrives small and blurred and keeps moving forward (0.72 → 1, ease-out).
const CUTS = [SCENES.r1.from, SCENES.r2.from, SCENES.r3.from, SCENES.r4.from];
const WHIPS: number[] = [SCENES.solution.from];
const ZOOMS: Record<number, { x: number; y: number }> = {
  [SCENES.constat.from]: { x: 540, y: 985 }, // into the suspended page card
  [SCENES.cta.from]: { x: 540, y: 1140 }, // into the site card
};
const Z_OUT = 9;
const Z_IN = 11;
// content shift per scene: the top band (y 290–620) now belongs to the voice text
const SHIFT: Record<keyof typeof SCENES, number> = { hook: 80, constat: 0, r1: 80, r2: 80, r3: 80, r4: 80, solution: 100, cta: 0 };
const H = 1920;
type Cam = { y: number; z: number; blur: number; ox: number; oy: number };
// camera of a scene at frame f (null = not rendered)
const sceneCam = (key: keyof typeof SCENES, f: number): Cam | null => {
  const sc = SCENES[key];
  const inWhip = WHIPS.includes(sc.from);
  const outWhip = WHIPS.includes(sc.to);
  const inZoom = ZOOMS[sc.from];
  const outZoom = ZOOMS[sc.to];
  const start = sc.from - (inWhip ? WHIP_LEAD : 0);
  const stop = sc.to + (outWhip ? WHIP_LEN - WHIP_LEAD : 0);
  if (f < start || f >= stop) return null;
  // permanent slow push (the camera is never still)
  const push = 1 + 0.06 * EASE.smooth(Math.max(0, Math.min(1, (f - sc.from) / (sc.to - sc.from))));
  const cam: Cam = { y: 0, z: push, blur: 0, ox: 540, oy: 900 };
  if (inWhip && f < start + WHIP_LEN) cam.y = H * (1 - whipP(f - start));
  if (outWhip && f >= sc.to - WHIP_LEAD) cam.y = -H * whipP(f - (sc.to - WHIP_LEAD));
  if (inZoom && f < sc.from + Z_IN) {
    const v = ramp(f, sc.from, Z_IN, EASE.snappy);
    cam.z *= 0.72 + 0.28 * v;
    cam.blur = 26 * (1 - v);
  }
  if (outZoom && f >= sc.to - Z_OUT) {
    const u = ramp(f, sc.to - Z_OUT, Z_OUT, (t) => t * t * t);
    cam.z *= 1 + 1.3 * u;
    cam.blur = 30 * u;
    cam.ox = outZoom.x;
    cam.oy = outZoom.y;
  }
  return cam;
};

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const musicLevel = (f: number) =>
  interpolate(f, [0, 15, VOICE_END, VOICE_END + 20, TOTAL - 40, TOTAL - 1], [0, 0.085, 0.085, 0.2, 0.2, 0], clamp) *
  // silence before the reveal (« beaucoup moins. » … « Alors, »)
  interpolate(f, [s(49.55), s(49.7), s(50.15), s(50.3)], [1, 0, 0, 1], clamp);
// 0 = full music, 1 = muffled (low-pass copy)
const muffle = (f: number) =>
  Math.max(
    interpolate(f, [s(31.9), s(32.2), s(35.0), s(35.4)], [0, 1, 1, 0], clamp), // search typed on screen
    interpolate(f, [TOTAL - 95, TOTAL - 75], [0, 1], clamp), // outro
  );

export const Video: React.FC<z.infer<typeof schema>> = ({ bgm }) => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper />
      {SHOTS.map(({ key, C }, i) => {
        const cam = sceneCam(key, frame);
        if (cam === null) return null;
        const vy = (sceneCam(key, frame + 0.5)?.y ?? cam.y) - (sceneCam(key, frame - 0.5)?.y ?? cam.y);
        return (
          <SpeedBlur key={key} vx={0} vy={vy} amount={0.085} max={64}>
            <AbsoluteFill
              style={{
                transform: `translateY(${cam.y.toFixed(2)}px) scale(${cam.z.toFixed(4)})`,
                transformOrigin: `${cam.ox}px ${cam.oy}px`,
                filter: cam.blur > 0.3 ? `blur(${cam.blur.toFixed(2)}px)` : undefined,
              }}
            >
              <Silk tone={SCENE_TONE[key]} seed={i} />
              <AbsoluteFill style={{ transform: `translateY(${SHIFT[key]}px)` }}>
                <C />
              </AbsoluteFill>
            </AbsoluteFill>
          </SpeedBlur>
        );
      })}
      <VoiceText />
      <SectionLabel />
      {CUTS.map((cut, i) => (
        <Iris key={i} cut={cut} n={i + 1} slot={{ x: 420 + i * 80 + 35, y: 205 }} />
      ))}

      <Audio src={staticFile('audio/voix-off.wav')} volume={0.9} />
      {bgm && (
        <>
          <Audio src={staticFile('audio/bgm.mp3')} loop volume={(f) => musicLevel(f) * (1 - muffle(f))} />
          <Audio src={staticFile('audio/bgm-lp.mp3')} loop volume={(f) => musicLevel(f) * muffle(f) * 1.35} />
        </>
      )}
      {SFX.map(([file, at, vol, start = 0, len], i) => (
        <Sequence key={i} from={Math.max(0, at)} durationInFrames={len ?? 45} layout="none">
          <Audio src={staticFile(`audio/sfx/${NORM[file] ?? file}`)} volume={vol} startFrom={start} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
