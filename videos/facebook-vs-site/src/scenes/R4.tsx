// Raison 4 — before-after-slider-scrub: same layout, two states stacked. 4f pull-back, 12f fast
// swing, rebound, later a 48f slow sweep back (≈5:1 speed ratio). Adaptation: the card's 76/70/40 %
// stops would cut the e-mail values mid-word in a 860 px card, so the swing lands at 100 % (rebound
// 96 %, past the end of every value) and the sweep ends at 4 %, both in empty gutters — the voice
// line "une adresse Gmail… beaucoup moins" lands on the full "before" state. Handle stretches with velocity (peak 1.18). "Before" is a
// credible unfinished state (soft focus, low contrast), not a deliberately ugly fake.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Headline, Icon, Pop, SceneOut, cardStyle } from '../ui';

const CARD = { left: 110, top: 660, w: 860, h: 560 };
const SWING = BEAT.unSite - 4;
const SWEEP = BEAT.gmail;

const barAt = (f: number) => {
  if (f < SWING) return 8;
  if (f < SWING + 4) return mix(8, 5, ramp(f, SWING, 4, EASE.out));
  if (f < SWING + 16) return mix(5, 100, ramp(f, SWING + 4, 12, EASE.snappy));
  if (f < SWEEP) return mix(100, 96, ramp(f, SWING + 16, 8, EASE.swift));
  return mix(96, 4, ramp(f, SWEEP, 48, EASE.swift));
};

type Row = { icon: 'globe' | 'mail' | 'pin' | 'star'; label: string; value: string; ok: boolean };
const BEFORE: Row[] = [
  { icon: 'globe', label: 'Site web', value: 'aucun', ok: false },
  { icon: 'mail', label: 'E-mail', value: 'mama.ngo.000@gmail.com', ok: false },
  { icon: 'pin', label: 'Adresse', value: 'non renseignée', ok: false },
  { icon: 'star', label: 'Avis', value: 'aucun avis', ok: false },
];
const AFTER: Row[] = [
  { icon: 'globe', label: 'Site web', value: 'chezmamango.cm', ok: true },
  { icon: 'mail', label: 'E-mail', value: 'contact@chezmamango.cm', ok: true },
  { icon: 'pin', label: 'Adresse', value: 'Akwa, Douala', ok: true },
  { icon: 'star', label: 'Avis', value: '★★★★★ 4,8 · 37 avis', ok: true },
];

const Contact: React.FC<{ rows: Row[]; name: string; chip: string; pro: boolean }> = ({ rows, name, chip, pro }) => (
  <div style={{ ...cardStyle(14), position: 'absolute', inset: 0, padding: '40px 44px', overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ width: 96, height: 96, borderRadius: '50%', background: pro ? C.forest : '#d9d6cf', display: 'grid', placeItems: 'center', font: `700 36px ${FONT.body}`, color: pro ? C.lime : '#8b877f' }}>
        MN
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ font: `700 44px ${FONT.body}`, color: C.ink }}>{name}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
          <span style={{ font: `500 28px ${FONT.body}`, color: C.muted }}>Restaurant</span>
          <span style={{ padding: '4px 16px', borderRadius: 30, background: pro ? C.ink : C.bg2, color: pro ? C.lime : C.ink2, font: `600 24px ${FONT.body}` }}>{chip}</span>
        </div>
      </div>
    </div>
    <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 0', borderTop: `1px solid ${C.line}` }}>
          <span style={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', background: r.ok ? C.forest : 'rgba(229,72,61,0.12)' }}>
            {r.ok ? <Icon name="check" size={30} color={C.lime} stroke={3.2} /> : <span style={{ font: `700 28px ${FONT.body}`, color: C.danger }}>✕</span>}
          </span>
          <div style={{ width: 150, font: `500 30px ${FONT.body}`, color: C.muted }}>{r.label}</div>
          <div style={{ flex: 1, font: `600 32px ${FONT.body}`, color: r.ok ? C.ink : '#9a978f', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {r.value}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const R4: React.FC = () => {
  const frame = useCurrentFrame();
  const x = barAt(frame);
  const vel = barAt(frame + 0.5) - barAt(frame - 0.5);
  const stretch = 1 + Math.min(0.18, Math.abs(vel) * 0.03);
  const cardIn = ramp(frame, SCENES.r4.from + 26, 24, EASE.snappy);
  const barIn = ramp(frame, SWING - 14, 10, EASE.out);
  const bx = (CARD.w * x) / 100;
  const float = 6 * Math.sin((2 * Math.PI * frame) / 96 + 0.4);
  // the card lifts a little while the "pro" state is fully shown
  const win = ramp(frame, SWING + 14, 12, EASE.out) * (1 - ramp(frame, SWEEP, 30, EASE.smooth));

  return (
    <SceneOut at={SCENES.r4.to - 12}>
      <Headline at={SCENES.r4.from + 5} l1="Pas de site," l2="" hl="pas de confiance" size={84} />

      {/* order value */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center' }}>
        <Pop at={BEAT.payer - 6}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.ink, color: '#fff', borderRadius: 40, padding: '14px 30px', font: `600 36px ${FONT.body}` }}>
            Commande : <span style={{ color: C.lime, fontWeight: 700 }}>200&#8239;000 FCFA</span>
          </div>
        </Pop>
      </div>

      <div
        style={{
          position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h,
          opacity: Math.min(1, cardIn * 2.2), transformOrigin: 'center top',
          transform: `perspective(1800px) translateY(${((1 - cardIn) * 170 + float).toFixed(1)}px) rotateX(${((1 - cardIn) * 30).toFixed(2)}deg) scale(${(0.88 + 0.12 * cardIn + 0.025 * win).toFixed(4)})`,
        }}
      >
        {/* before (base layer): soft focus, desaturated, low contrast */}
        <div style={{ position: 'absolute', inset: 0, filter: 'saturate(0.35) contrast(0.85) blur(0.8px)' }}>
          <Contact rows={BEFORE} name="Chez Mama Ngo" chip="Gmail" pro={false} />
        </div>
        {/* after: revealed left of the bar */}
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(100 - x).toFixed(3)}% 0 0)` }}>
          <Contact rows={AFTER} name="Chez Mama Ngo" chip="Pro" pro />
        </div>
        {/* bar + handle */}
        <div style={{ position: 'absolute', left: bx - 1.5, top: -18, bottom: -18, width: 3, background: C.ink, opacity: barIn, boxShadow: '0 0 0 1px rgba(255,255,255,0.8), 0 0 18px rgba(17,17,17,0.25)' }} />
        <div
          style={{
            position: 'absolute', left: bx - 38, top: CARD.h / 2 - 38, width: 76, height: 76, borderRadius: '50%', background: C.card,
            opacity: barIn, transform: `scaleX(${stretch.toFixed(4)})`, display: 'grid', placeItems: 'center',
            boxShadow: `inset 0 1px 0 #fff, 0 0 0 3px ${C.ink}, 0 10px 24px rgba(17,17,17,0.25)`,
          }}
        >
          <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </div>
      </div>
    </SceneOut>
  );
};
