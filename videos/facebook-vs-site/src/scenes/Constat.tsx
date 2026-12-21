// Plan 2 — Le constat: the belief card, crossed out on "c'est faux".
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, ramp } from '../lib/Polish';
import { cardStyle } from '../ui';
import { Enter3D, Float } from '../fx';
import { MarkerStroke } from './Marker';

export const Constat: React.FC = () => {
  const frame = useCurrentFrame();
  // tossed away (ease-in, rotating) as the "4 raisons" title takes off
  const out = ramp(frame, BEAT.demote - 2, 14, EASE.exit);
  // shudder when the marker strikes
  const hit = frame - BEAT.faux;
  const jolt = hit >= 0 && hit < 12 ? 9 * Math.exp(-hit / 3) * Math.sin(hit * 1.9) : 0;
  const fade = ramp(frame, BEAT.faux + 4, 10, EASE.out);
  const slam = ramp(frame, BEAT.faux + 2, 7, EASE.snappy); // FAUX badge drops onto the card
  return (
    <div
      style={{
        position: 'absolute', inset: 0, opacity: 1 - out * out,
        transform: `translate(${(-1100 * out + jolt).toFixed(1)}px, ${(260 * out).toFixed(1)}px) rotate(${(-24 * out + jolt * 0.15).toFixed(2)}deg)`,
        transformOrigin: '50% 40%',
      }}
    >
      <Enter3D at={BEAT.beaucoup - 2} dur={26} style={{ position: 'absolute', left: MARGIN, right: MARGIN, top: 380 }}>
      <Float amp={6} seed={2}>
        <div style={{ ...cardStyle(12), padding: '56px 56px 52px', position: 'relative' }}>
          <div
            style={{
              position: 'absolute', top: -38, left: 48, width: 76, height: 76, borderRadius: '50%', background: C.lime,
              display: 'grid', placeItems: 'center', font: `700 70px/1 ${FONT.title}`, color: C.ink, paddingTop: 22,
            }}
          >
            “
          </div>
          <div style={{ position: 'relative', font: `700 70px/1.12 ${FONT.title}`, letterSpacing: '-0.02em', color: C.ink, opacity: 1 - 0.45 * fade, whiteSpace: 'nowrap' }}>
            Une page Facebook
            <br />
            suffit.
            <MarkerStroke at={BEAT.faux} width={700} thickness={20} rise={8} color={C.danger} style={{ left: -10, top: 22 }} seed={5} />
            <MarkerStroke at={BEAT.faux + 4} width={250} thickness={20} rise={6} color={C.danger} style={{ left: -10, top: 100 }} seed={7} />
          </div>
          <div style={{ font: `500 34px ${FONT.body}`, color: C.muted, marginTop: 26 }}>— beaucoup d’entreprises au Cameroun</div>
        </div>
      </Float>
      </Enter3D>
      {frame >= BEAT.faux + 2 && (
        <div
          style={{
            position: 'absolute', right: MARGIN + 40, top: 345, transform: `rotate(${(6 + 10 * (1 - slam)).toFixed(2)}deg) scale(${(2.4 - 1.4 * slam).toFixed(3)})`, opacity: Math.min(1, slam * 3),
            background: C.danger, color: '#fff', font: `700 44px ${FONT.title}`, padding: '10px 28px', borderRadius: 40, letterSpacing: '0.02em',
          }}
        >
          FAUX
        </div>
      )}
    </div>
  );
};
