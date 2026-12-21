// La solution — bezier-source-converge-merge, rotated to a vertical flow (sources on top, site below).
// Normalised local time t over 200f. Draw-on start 0.04+i·0.045, window 0.17 (outQuad);
// converge 0.34→0.74 (inOutCubic); node size 132→45 over the first 75%, then →0 (swallowed, not faded);
// accent packets: 2 whole cycles 0.1→0.74, phase i·0.13; erase 0.78→0.9 (negative dashoffset), after
// nodes are gone; target pulse +12% 0.70→0.78 → back by 0.86. Points are evaluated analytically on the
// cubic (no getPointAtLength), so frame 0 cannot jump. Target sits on an opaque card (hides line ends).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Grow, Hl, Icon, SceneOut } from '../ui';
import { Words } from '../fx';
import { SiteCard } from './Cards';

const T0 = SCENES.solution.from;
const LEN = 200;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const outQuad = (x: number) => 1 - (1 - x) * (1 - x);
const inOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

const SRC = [
  { x: 210, label: 'Facebook', icon: 'megaphone' as const },
  { x: 430, label: 'Instagram', icon: 'camera' as const },
  { x: 650, label: 'WhatsApp', icon: 'chat' as const },
  { x: 870, label: 'TikTok', icon: 'music' as const },
];
const SY = 640; // source centres
const TARGET = { x: 540, y: 1170 };
const P = (i: number) => {
  const x0 = SRC[i].x;
  return [
    [x0, SY + 70],
    [x0, SY + 330],
    [TARGET.x, TARGET.y - 330],
    [TARGET.x, TARGET.y - 60],
  ] as const;
};
const bez = (pts: readonly (readonly [number, number])[], u: number) => {
  const m = 1 - u;
  const a = m * m * m, b = 3 * m * m * u, c = 3 * m * u * u, d = u * u * u;
  return [a * pts[0][0] + b * pts[1][0] + c * pts[2][0] + d * pts[3][0], a * pts[0][1] + b * pts[1][1] + c * pts[2][1] + d * pts[3][1]];
};

export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (frame - T0) / LEN;
  const conv = inOutCubic(clamp((t - 0.34) / 0.4));
  const erase = clamp((t - 0.78) / 0.12);
  const pulse = t < 0.7 ? 0 : t < 0.78 ? Math.sin((Math.PI / 2) * ((t - 0.7) / 0.08)) : 1 - clamp((t - 0.78) / 0.08);
  const targetIn = ramp(frame, T0 + 8, 18, EASE.out); // after the whip, clear of the captions
  const labelsOut = ramp(frame, T0 + 0.4 * LEN, 8, EASE.out);
  const mark = ramp(frame, BEAT.vendre + 14, 12, EASE.swift);
  // after the merge, the camera brings the site to the centre and closer (card: erase-phase pan)
  const settle = EASE.smooth(clamp((t - 0.8) / 0.16));

  return (
    <SceneOut at={SCENES.solution.to - 10} dur={10}>
      {/* eyebrow + statement */}
      <Grow at={T0 - 4} dur={16} style={{ position: 'absolute', left: MARGIN, top: 230 }}>
        <div style={{ display: 'inline-block', font: `600 30px ${FONT.body}`, letterSpacing: '0.16em', color: C.ink, background: C.lime, padding: '8px 20px', borderRadius: 30 }}>
          LA SOLUTION
        </div>
      </Grow>
      <div style={{ position: 'absolute', left: MARGIN, right: 140, top: 310, font: `700 88px/1.06 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink }}>
        <div><Words text="Facebook attire." at={BEAT.attirer - 4} /></div>
        <div style={{ marginTop: 6 }}>
          <Hl p={mark}>
            <Words text="Ton site vend." at={BEAT.vendre - 2} />
          </Hl>
        </div>
      </div>

      {/* curves */}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {SRC.map((_, i) => {
          const pts = P(i);
          const d = `M ${pts[0][0]} ${pts[0][1]} C ${pts[1][0]} ${pts[1][1]}, ${pts[2][0]} ${pts[2][1]}, ${pts[3][0]} ${pts[3][1]}`;
          const draw = outQuad(clamp((t - (0.04 + i * 0.045)) / 0.17));
          const off = erase > 0 ? -erase : 1 - draw;
          return (
            <path key={i} d={d} fill="none" stroke={C.ink} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={off} />
          );
        })}
      </svg>

      {/* packets: 2 whole cycles between 0.1 and 0.74 */}
      {t > 0.1 && t < 0.74 &&
        SRC.map((_, i) => {
          const u = (((t - 0.1) / 0.64) * 2 + i * 0.13) % 1;
          const [x, y] = bez(P(i), u);
          return <div key={i} style={{ position: 'absolute', left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: '50%', background: C.lime, boxShadow: `0 0 0 4px ${C.ink}` }} />;
        })}

      {/* source nodes: slide along their curve, 3-stage shrink (swallowed) */}
      {SRC.map((s, i) => {
        const appear = ramp(frame, T0 + 4 + i * 6, 14, EASE.overshoot);
        const [x, y] = conv > 0 ? bez(P(i), conv) : [s.x, SY];
        const size = conv < 0.75 ? mix(132, 45, conv / 0.75) : mix(45, 0, (conv - 0.75) / 0.25);
        if (size <= 0.5) return null;
        const k = size / 132;
        return (
          <div key={s.label} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(appear * k).toFixed(4)})` }}>
            <div
              style={{
                width: 132, height: 132, borderRadius: '50%', background: C.card, display: 'grid', placeItems: 'center',
                boxShadow: `inset 0 1px 0 #fff, 0 0 0 1px ${C.line}, 0 14px 30px rgba(17,17,17,0.14)`,
              }}
            >
              <Icon name={s.icon} size={60} color={C.ink} stroke={2} />
            </div>
            <div style={{ position: 'absolute', left: '50%', top: 146, transform: `translateX(-50%) scale(${(1 / Math.max(0.35, k)).toFixed(3)})`, transformOrigin: 'top center', font: `600 34px ${FONT.body}`, color: C.ink2, whiteSpace: 'nowrap', opacity: 1 - labelsOut }}>
              {s.label}
            </div>
          </div>
        );
      })}

      {/* target: the owned site */}
      <div
        style={{
          position: 'absolute', left: TARGET.x, top: TARGET.y + 40 - 170 * settle, opacity: targetIn,
          transform: `translate(-50%, -50%) scale(${((0.9 + 0.1 * targetIn) * (1 + 0.12 * pulse) * (1 + 0.3 * settle)).toFixed(4)})`,
        }}
      >
        <SiteCard width={600} compact />
      </div>
    </SceneOut>
  );
};
