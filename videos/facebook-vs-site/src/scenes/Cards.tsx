import React from 'react';
import { C, FONT } from '../theme';
import { Icon, cardStyle } from '../ui';

// Fictional business page (generic social layout, no third-party branding)
export const SocialCard: React.FC<{ width?: number; followers?: React.ReactNode; dim?: number; children?: React.ReactNode }> = ({
  width = 820,
  followers = '12 400',
  dim = 0,
  children,
}) => (
  <div style={{ ...cardStyle(16), width, overflow: 'hidden', position: 'relative' }}>
    <div
      style={{
        height: 230,
        background: 'linear-gradient(135deg, #e9a23b, #c0522d 60%, #6b2a1d)',
        position: 'relative',
        filter: `saturate(${1 - 0.75 * dim}) brightness(${1 - 0.12 * dim})`,
      }}
    >
      <div style={{ position: 'absolute', right: 46, bottom: 26, fontSize: 112 }}>🍲</div>
    </div>
    <div
      style={{
        position: 'absolute',
        top: 160,
        left: 48,
        width: 144,
        height: 144,
        borderRadius: '50%',
        background: '#fff3dc',
        border: `8px solid ${C.card}`,
        display: 'grid',
        placeItems: 'center',
        font: `700 46px ${FONT.body}`,
        color: '#c0522d',
        filter: `saturate(${1 - 0.75 * dim})`,
      }}
    >
      MN
    </div>
    <div style={{ padding: '92px 48px 42px', filter: `saturate(${1 - 0.8 * dim})`, opacity: 1 - 0.35 * dim }}>
      <div style={{ font: `700 50px ${FONT.body}`, color: C.ink }}>Chez Mama Ngo</div>
      <div style={{ font: `400 30px ${FONT.body}`, color: C.muted, marginTop: 4 }}>Restaurant · Akwa, Douala</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 24 }}>
        <span style={{ font: `700 78px ${FONT.body}`, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>{followers}</span>
        <span style={{ font: `500 32px ${FONT.body}`, color: C.muted }}>abonnés</span>
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 26 }}>
        <div style={{ flex: 1, textAlign: 'center', padding: '20px 0', borderRadius: 18, background: '#1f6feb', color: '#fff', font: `600 30px ${FONT.body}` }}>
          Suivre
        </div>
        <div style={{ flex: 1, textAlign: 'center', padding: '20px 0', borderRadius: 18, background: C.bg2, color: C.ink, font: `600 30px ${FONT.body}` }}>
          Message
        </div>
      </div>
    </div>
    {children}
  </div>
);

// Fictional business website (owned domain)
export const SiteCard: React.FC<{ width?: number; height?: number; compact?: boolean }> = ({ width = 820, height = 640, compact = false }) => {
  const k = compact ? width / 900 : 1;
  return (
    <div style={{ ...cardStyle(16), width, height: compact ? undefined : height, overflow: 'hidden', position: 'relative' }}>
      {/* browser bar */}
      <div style={{ height: 96 * k, background: C.bg2, display: 'flex', alignItems: 'center', gap: 12 * k, padding: `0 ${28 * k}px` }}>
        {['#e5483d', '#f2a60c', '#3fb950'].map((c) => (
          <span key={c} style={{ width: 18 * k, height: 18 * k, borderRadius: '50%', background: c, opacity: 0.8 }} />
        ))}
        <div
          style={{
            marginLeft: 14 * k,
            flex: 1,
            height: 58 * k,
            borderRadius: 30 * k,
            background: C.card,
            display: 'flex',
            alignItems: 'center',
            gap: 10 * k,
            padding: `0 ${22 * k}px`,
            font: `600 ${30 * k}px ${FONT.body}`,
            color: C.ink,
          }}
        >
          <Icon name="lock" size={30 * k} color={C.forest} stroke={2.6} />
          chezmamango.cm
        </div>
      </div>
      {/* hero */}
      <div style={{ background: C.forest, padding: `${46 * k}px ${44 * k}px ${50 * k}px`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 34 * k, top: 20 * k, fontSize: 120 * k, opacity: 0.95 }}>🍲</div>
        <div style={{ font: `700 ${62 * k}px/1.05 ${FONT.title}`, color: '#fff', letterSpacing: '-0.02em' }}>
          Chez Mama Ngo
        </div>
        <div style={{ font: `400 ${30 * k}px ${FONT.body}`, color: 'rgba(255,255,255,0.75)', marginTop: 10 * k }}>Cuisine camerounaise · Akwa</div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 28 * k,
            padding: `${16 * k}px ${34 * k}px`,
            borderRadius: 40 * k,
            background: C.lime,
            color: C.ink,
            font: `600 ${30 * k}px ${FONT.body}`,
          }}
        >
          Commander
        </div>
      </div>
      {!compact && (
        <div style={{ display: 'flex', gap: 18, padding: '30px 44px' }}>
          {['Menu', 'Horaires', 'Avis'].map((t) => (
            <div key={t} style={{ flex: 1, borderRadius: 18, background: C.bg, padding: '22px 0', textAlign: 'center', font: `500 28px ${FONT.body}`, color: C.ink2 }}>
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
