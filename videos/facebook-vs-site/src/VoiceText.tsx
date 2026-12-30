// v3 — le texte EST la voix (grammaire de la vidéo de référence, aux couleurs Dovasite) :
// - chaque mot apparaît sur son attaque Whisper (−2 img) : opacité, flou 16→0 px, montée 18 px,
//   teinte pâle → couleur finale, 5–7 img ease-out ;
// - la ligne est centrée et SE RECENTRE à chaque mot (largeur pondérée par l'entrée du mot, 3 img),
//   avec un flou horizontal proportionnel à la vitesse du glissement ;
// - 1–2 mots-clés par phrase : marqueur citron balayé derrière (papier) ou texte citron (forêt) ;
// - un contour en pilule se dessine autour du mot le plus important (départ sous le mot, 14 img) ;
// - la phrase sort (flou + montée + fondu, 5 img) avant la phrase suivante et avant le raccord image.
import React, { useState } from 'react';
import { continueRender, delayRender, useCurrentFrame } from 'remotion';
import captions from './captions.json';
import { SCENES } from './timeline';
import { C, FONT } from './theme';
import { EASE, ramp } from './lib/Polish';
import { getFontsPromise } from './ui';
import { INK, toneAt, type Tone } from './tone';

type Word = { w: string; s: number; e: number };
const WORDS: Word[] = (captions as { words: Word[] }[]).flatMap((c) => c.words);

type Phrase = { a: number; lines: number[]; kw?: number[]; ring?: number; top?: number };
// a = index du premier mot ; lines = nombre de mots par ligne ; kw/ring = index absolus
const PHRASES: Phrase[] = [
  { a: 0, lines: [3, 3], kw: [2] },
  { a: 6, lines: [3, 2], kw: [10] },
  { a: 11, lines: [2, 3, 2, 2], kw: [19] },
  { a: 20, lines: [3, 2, 2], kw: [21, 22], ring: 26 },
  { a: 28, lines: [3, 3, 3, 3], kw: [33] },
  { a: 40, lines: [3, 3, 3], kw: [45, 46] },
  { a: 49, lines: [3, 4], kw: [51] },
  { a: 56, lines: [2, 3, 3, 3], ring: 60, kw: [63] },
  { a: 68, lines: [4, 2, 2], kw: [70, 71] },
  { a: 76, lines: [4, 3], kw: [78, 79] },
  { a: 83, lines: [2, 4], kw: [84] },
  { a: 90, lines: [4, 3, 2], ring: 98 },
  { a: 99, lines: [5, 3], kw: [102, 103] },
  { a: 107, lines: [3, 2], kw: [111] },
  { a: 113, lines: [3, 2, 3], kw: [120] },
  { a: 121, lines: [4, 3, 2], ring: 129 },
  { a: 130, lines: [3, 2], kw: [132] },
  { a: 135, lines: [2, 3, 4, 3], kw: [146] },
  { a: 147, lines: [3, 4, 2], kw: [149], ring: 155 },
];

const SIZE = 80;
const LINE_H = 90;
const TOP = 282;
const MAXW = 920;
const LS = -0.02; // letter-spacing (em)
const FONT_CSS = `700 ${SIZE}px ${FONT.title}`;
const CUTS = Object.values(SCENES).map((s) => s.from).filter((f) => f > 0);
// before a push-through or a whip the text leaves earlier: it goes first, the image follows
const EARLY = new Set([SCENES.constat.from, SCENES.solution.from, SCENES.cta.from]);

const wf = (i: number) => Math.round(WORDS[i].s * 30) - 2; // apparition du mot (img)

// ── mesure des mots (canvas, après chargement des polices) ──
const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;
const measure = (txt: string) => {
  const hit = cache.get(txt);
  if (hit !== undefined) return hit;
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  ctx!.font = FONT_CSS;
  const w = ctx!.measureText(txt).width + LS * SIZE * [...txt].length;
  cache.set(txt, w);
  return w;
};
const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  useState(() => {
    const h = delayRender('voice-text fonts');
    const wait = () => {
      const p = getFontsPromise();
      if (!p) return setTimeout(wait, 10);
      p.then(() => {
        setReady(true);
        continueRender(h);
      });
    };
    wait();
    return null;
  });
  return ready;
};

// timing de chaque phrase : de l'avant-premier mot jusqu'à la sortie
const PLAN = PHRASES.map((p, k) => {
  const n = p.lines.reduce((x, y) => x + y, 0);
  const b = p.a + n - 1;
  const start = wf(p.a) - 1;
  const lastF = wf(b);
  const next = PHRASES[k + 1];
  const cut = CUTS.find((c) => c > lastF) ?? Infinity;
  const exit = Math.min(next ? wf(next.a) - 4 : Infinity, cut - (EARLY.has(cut) ? 14 : 8), Math.round(WORDS[b].e * 30) + 45);
  return { ...p, b, start, exit, tone: toneAt(Math.round(WORDS[p.a].s * 30) + 1) as Tone };
});

const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

// contour en pilule, tracé depuis le milieu du bas, sens horaire inverse (vers la droite puis le haut)
const pillPath = (w: number, h: number) => {
  const r = h / 2;
  return `M ${w / 2} ${h} L ${w - r} ${h} A ${r} ${r} 0 0 0 ${w - r} 0 L ${r} 0 A ${r} ${r} 0 0 0 ${r} ${h} Z`;
};

const Line: React.FC<{ idx: number[]; y: number; tone: Tone; kw: number[]; ring?: number; frame: number }> = ({ idx, y, tone, kw, ring, frame }) => {
  const ink = INK[tone];
  const sp = measure(' ');
  const widths = idx.map((i) => measure(WORDS[i].w));
  const full = widths.reduce((x, y2) => x + y2, 0) + sp * (idx.length - 1);
  const k = Math.min(1, MAXW / full); // la ligne se « dézoome » si elle est trop large
  const lineW = (f: number) =>
    idx.reduce((acc, i, j) => {
      const e = ramp(f, wf(i), 3, EASE.out);
      return acc + e * (widths[j] + (j > 0 ? sp : 0));
    }, 0) * k;
  const L = lineW(frame);
  const v = (lineW(frame + 0.5) - lineW(frame - 0.5)) / 2; // vitesse du recentrage (px/img)
  const bx = Math.min(12, Math.abs(v) * 0.7);
  const id = `vt${idx[0]}`;
  let x = 540 - L / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: LINE_H, filter: bx > 0.3 ? `url(#${id})` : undefined }}>
      {bx > 0.3 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} 0`} />
          </filter>
        </svg>
      )}
      {idx.map((i, j) => {
        const f0 = wf(i);
        const left = x;
        x += (widths[j] + sp) * k;
        if (frame < f0) return null;
        const p = ramp(frame, f0, 6, EASE.out);
        const c = ramp(frame, f0 + 1, 7, EASE.out);
        const isKey = kw.includes(i);
        const finalColor = isKey && tone === 'forest' ? ink.key : ink.text;
        const mark = isKey && tone === 'paper' ? ramp(frame, f0 + 5, 9, EASE.swift) : 0;
        const ringP = ring === i ? ramp(frame, f0 + 3, 14, EASE.smooth) : 0;
        const w = widths[j] * k;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left, top: 0, whiteSpace: 'nowrap', transformOrigin: 'left top',
              transform: `translateY(${((1 - p) * 18).toFixed(2)}px) scale(${k.toFixed(4)})`,
              opacity: Math.min(1, p * 1.4),
              filter: p < 0.995 ? `blur(${((1 - p) * 16).toFixed(2)}px)` : undefined,
            }}
          >
            {mark > 0 && (
              <div
                style={{
                  position: 'absolute', left: -12, right: -12, top: '18%', bottom: '2%', background: C.lime, borderRadius: 14,
                  transformOrigin: 'left center', transform: `scaleX(${mark.toFixed(4)})`,
                }}
              />
            )}
            <span style={{ position: 'relative', font: FONT_CSS, letterSpacing: `${LS}em`, lineHeight: `${LINE_H}px`, color: mixHex(ink.pale, finalColor.startsWith('#') ? finalColor : '#111111', c) }}>
              {WORDS[i].w}
            </span>
            {ringP > 0 && (
              <svg
                width={w / k + 24}
                height={LINE_H + 12}
                style={{ position: 'absolute', left: -12, top: 2, overflow: 'visible', filter: `drop-shadow(0 0 10px ${tone === 'forest' ? 'rgba(206,240,67,0.75)' : 'rgba(206,240,67,0.95)'})` }}
              >
                <path
                  d={pillPath(w / k + 24, LINE_H + 8)}
                  transform="translate(0 2)"
                  fill="none"
                  stroke={ink.ring}
                  strokeWidth={5}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - ringP}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const VoiceText: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  if (!ready) return null;
  const ph = PLAN.find((p) => frame >= p.start && frame < p.exit + 6);
  if (!ph) return null;
  const out = ramp(frame, ph.exit, 6, EASE.swift);
  let n = ph.a;
  return (
    <div
      style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 1 - out,
        transform: `translateY(${(-34 * out).toFixed(2)}px)`,
        filter: out > 0.01 ? `blur(${(14 * out).toFixed(2)}px)` : undefined,
      }}
    >
      {ph.lines.map((cnt, li) => {
        const idx = Array.from({ length: cnt }, (_, j) => n + j);
        n += cnt;
        return <Line key={li} idx={idx} y={(ph.top ?? TOP) + li * LINE_H} tone={ph.tone} kw={ph.kw ?? []} ring={ph.ring} frame={frame} />;
      })}
    </div>
  );
};
