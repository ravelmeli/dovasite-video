// Every time is derived from the voice-over word timings (audio/mots.json, Whisper).
// s(seconds) → frame at 30 fps.
export const s = (sec: number) => Math.round(sec * 30);

export const SCENES = {
  hook: { from: 0, to: s(4.2) },
  constat: { from: s(4.2), to: s(10.42) },
  r1: { from: s(10.42), to: s(23.0) },
  r2: { from: s(23.0), to: s(31.33) },
  r3: { from: s(31.33), to: s(39.53) },
  r4: { from: s(39.53), to: s(50.07) },
  solution: { from: s(50.07), to: s(57.93) },
  cta: { from: s(57.93), to: s(71.0) },
};
export const TOTAL = s(71.0);

// Key voice beats (absolute frames)
export const BEAT = {
  // hook
  ferme: s(0.84),
  stampLand: s(1.36),
  perds: s(2.3),
  // constat
  beaucoup: s(4.2),
  voici: s(7.64),
  faux: s(9.36),
  demote: s(9.86),
  // r1
  comptoir: s(12.18),
  regles: s(15.36),
  suspendre: s(15.92),
  pirate: s(17.58),
  tonSite: s(19.18),
  boutique: s(20.54),
  // r2
  abonnes: s(23.98),
  petite: s(26.66),
  moins: s(28.96),
  // r3
  restaurant: s(32.96),
  trouve: s(35.22),
  pasTaPage: s(36.64),
  appelle: s(37.92),
  // r4
  payer: s(40.64),
  vérifie: s(42.74),
  unSite: s(43.3),
  rassure: s(46.64),
  gmail: s(47.62),
  // solution
  garde: s(50.86),
  envoie: s(52.12),
  attirer: s(54.24),
  vendre: s(55.38),
  // cta
  dovasite: s(58.1),
  jours: s(59.78),
  prix: s(61.16),
  ecris: s(62.9),
  whatsapp: s(64.06),
  n650: s(65.08),
  n67: s(65.82),
  n12: s(67.08),
  n75: s(67.7),
};
