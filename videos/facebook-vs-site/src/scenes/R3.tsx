// Raison 3 — type-and-filter (adapted): typing at 3f/char with a solid caret that turns to an
// 8f blink when done, ~11f breath before results, results stagger in, then a pointer clicks the
// competitor: two concentric ripples (3f apart, 10f each, radius 14→54/78) + 3px accent outline + glow.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BEAT, SCENES } from '../timeline';
import { C, FONT, MARGIN } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { Grow, Headline, Icon, Pop, SceneOut, cardStyle } from '../ui';
import { Enter3D } from '../fx';

const QUERY = 'restaurant à Akwa';
const TYPE0 = BEAT.restaurant;
const TYPE_END = TYPE0 + QUERY.length * 3;
const RESULTS = TYPE_END + 11;
const CLICK = BEAT.appelle;

const Result: React.FC<{ url: string; title: string; stars: string; rating: string; info: string; selected?: number; calling?: boolean }> = ({
  url, title, stars, rating, info, selected = 0, calling = false,
}) => (
  <div
    style={{
      ...cardStyle(10), padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 20, position: 'relative',
      boxShadow: selected > 0
        ? `0 0 0 ${(3 * selected).toFixed(2)}px ${C.ink}, 0 0 ${(40 * selected).toFixed(1)}px rgba(206,240,67,${(0.9 * selected).toFixed(2)}), 0 18px 40px rgba(17,17,17,0.12)`
        : cardStyle(10).boxShadow,
    }}
  >
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ font: `500 26px ${FONT.body}`, color: C.muted, display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: C.bg2, display: 'grid', placeItems: 'center' }}>
          <Icon name="globe" size={22} color={C.muted} />
        </span>
        {url}
      </div>
      <div style={{ font: `600 36px/1.2 ${FONT.body}`, color: C.link, marginTop: 8 }}>{title}</div>
      <div style={{ font: `400 26px ${FONT.body}`, color: C.muted, marginTop: 6 }}>
        <span style={{ color: '#f2a60c', letterSpacing: 2 }}>{stars}</span> {rating} · {info}
      </div>
    </div>
    <div
      style={{
        flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '16px 24px', borderRadius: 40,
        background: calling ? C.lime : C.bg2, font: `600 28px ${FONT.body}`, color: C.ink,
      }}
    >
      <Icon name="phone" size={30} />
      {calling ? 'Appel en cours' : 'Appeler'}
    </div>
  </div>
);

export const R3: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(QUERY.length, Math.floor((frame - TYPE0) / 3) + 1));
  const typed = frame < TYPE0 ? '' : QUERY.slice(0, n);
  const typing = frame >= TYPE0 && frame < TYPE_END;
  const caretOn = frame < TYPE0 ? Math.floor(frame / 8) % 2 === 0 : typing ? true : Math.floor((frame - TYPE_END) / 8) % 2 === 0;
  const focus = ramp(frame, TYPE0 - 10, 8, EASE.out);

  // pointer: glides in, then clicks the first result's call button
  const ptrIn = ramp(frame, CLICK - 30, 6, EASE.out);
  const ptrMove = ramp(frame, CLICK - 28, 22, EASE.swift);
  const ptrOut = ramp(frame, CLICK + 18, 8, EASE.out);
  const px = mix(880, 800, ptrMove);
  const py = mix(1300, 850, ptrMove);
  const press = frame >= CLICK && frame < CLICK + 4 ? 0.88 : 1;
  const sel = ramp(frame, CLICK, 8, EASE.out);
  const ring = (start: number, rMax: number) => {
    const p = ramp(frame, start, 10, EASE.out);
    if (frame < start || p >= 1) return null;
    const r = mix(14, rMax, p);
    return (
      <div
        style={{
          position: 'absolute', left: px - r, top: py - r, width: r * 2, height: r * 2, borderRadius: '50%',
          border: `4px solid ${C.ink}`, background: `rgba(206,240,67,${(0.35 * (1 - p)).toFixed(3)})`, opacity: 1 - p,
        }}
      />
    );
  };

  // "nope" head-shake of the missing entry
  const nt = frame - (BEAT.pasTaPage + 6);
  const no = nt >= 0 && nt < 20 ? 16 * Math.exp(-nt / 5) * Math.sin(nt * 1.6) : 0;
  // camera: leans into the search bar while the query is typed, pulls back to reveal the results
  const zin = ramp(frame, TYPE0 - 14, 18, EASE.smooth);
  const zout = ramp(frame, RESULTS - 8, 20, EASE.smooth);
  const zoom = 1 + 0.08 * (zin - zout);
  // small push toward the competitor at the click
  const clickPush = ramp(frame, CLICK - 2, 10, EASE.out) * (1 - ramp(frame, CLICK + 14, 16, EASE.smooth));
  return (
    <SceneOut at={SCENES.r3.to - 12}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '515px 622px', transform: `scale(${(zoom + 0.03 * clickPush).toFixed(4)})` }}>
      <Headline at={SCENES.r3.from + 5} l1="Introuvable" l2="sur " hl="Google" />

      {/* search bar */}
      <Grow at={SCENES.r3.from + 24} dur={18} style={{ position: 'absolute', left: MARGIN, right: 140, top: 560 }}>
        <div
          style={{
            height: 124, borderRadius: 62, background: C.card, display: 'flex', alignItems: 'center', gap: 24, padding: '0 40px',
            boxShadow: `0 0 0 ${(4 * focus).toFixed(2)}px ${C.ink}, 0 0 0 ${(12 * focus).toFixed(2)}px rgba(206,240,67,${(0.8 * focus).toFixed(2)}), 0 20px 50px rgba(17,17,17,0.12)`,
            font: `500 46px ${FONT.body}`, color: C.ink,
          }}
        >
          <Icon name="search" size={52} />
          <span>
            {typed || <span style={{ color: C.muted }}>Rechercher</span>}
            <span style={{ display: 'inline-block', width: 4, height: 52, marginLeft: 4, verticalAlign: -8, background: C.ink, opacity: caretOn && frame >= TYPE0 - 10 ? 1 : 0 }} />
          </span>
        </div>
      </Grow>

      {/* results */}
      <div style={{ position: 'absolute', left: MARGIN, right: 140, top: 730, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Enter3D at={RESULTS} dur={20} rise={90} tilt={24}>
          <Result url="chez-tonton-ndole.cm" title="Chez Tonton Ndolé" stars="★★★★★" rating="4,8" info="Menu en ligne" selected={sel} calling={frame >= CLICK + 3} />
        </Enter3D>
        <Enter3D at={RESULTS + 6} dur={20} rise={90} tilt={24}>
          <Result url="petit-grill-akwa.cm" title="Le Petit Grill · Akwa" stars="★★★★☆" rating="4,4" info="Livraison" />
        </Enter3D>
      </div>

      {/* your page: nowhere */}
      <div style={{ position: 'absolute', left: MARGIN, right: 140, top: 1130, transform: `translateX(${no.toFixed(2)}px)` }}>
        <Pop at={BEAT.pasTaPage}>
          <div
            style={{
              border: `4px dashed ${C.danger}`, borderRadius: 30, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 20,
              background: 'rgba(229,72,61,0.06)', font: `600 38px ${FONT.body}`, color: C.ink,
            }}
          >
            <span style={{ font: `700 46px ${FONT.title}`, color: C.danger }}>✕</span>
            Chez Mama Ngo : introuvable
          </div>
        </Pop>
      </div>

      {/* pointer + click ripples */}
      {ring(CLICK, 54)}
      {ring(CLICK + 3, 78)}
      {ptrIn > 0 && ptrOut < 1 && (
        <svg
          width={64} height={64} viewBox="0 0 24 24"
          style={{ position: 'absolute', left: px - 10, top: py - 6, opacity: ptrIn * (1 - ptrOut), transform: `scale(${press})`, transformOrigin: '10px 6px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}
        >
          <path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      )}
      </div>
    </SceneOut>
  );
};
