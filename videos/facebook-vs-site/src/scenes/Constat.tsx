// Plan 2 — Le constat: the belief card, crossed out on "c'est faux".
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, ramp } from '../lib/Polish';
import { Grow, cardStyle } from '../ui';
import { MarkerStroke } from './Marker';

export const Constat: React.FC = () => {
  const frame = useCurrentFrame();
  const out = ramp(frame, BEAT.demote, 12, EASE.exit); // exits as the title takes off
  const fade = ramp(frame, BEAT.faux + 4, 10, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${(-50 * out).toFixed(1)}px)` }}>
      <Grow at={BEAT.beaucoup + 2} dur={20} style={{ position: 'absolute', left: MARGIN, right: MARGIN, top: 380 }}>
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
      </Grow>
      {fade > 0 && (
        <div
          style={{
            position: 'absolute', right: MARGIN + 40, top: 345, transform: `rotate(6deg) scale(${(0.7 + 0.3 * fade).toFixed(3)})`, opacity: fade,
            background: C.danger, color: '#fff', font: `700 44px ${FONT.title}`, padding: '10px 28px', borderRadius: 40, letterSpacing: '0.02em',
          }}
        >
          FAUX
        </div>
      )}
    </div>
  );
};
