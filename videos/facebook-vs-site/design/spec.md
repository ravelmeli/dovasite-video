# Spec de production : « Ta page Facebook n'est pas un site web »

Mode : co-création. Brief, décisions et charte : `brief.md`. Direction visuelle retenue : **C · Papier clair**.
Voix : `audio/voix-off.wav` (68,8 s, générée par le client). Timings mot à mot : `audio/mots.json`
(faster-whisper small ; le numéro de téléphone a été revérifié avec le modèle medium : « 650 67 12 75 »).

## Format

1080×1920, 30 fps, 71,0 s (2130 images). Zone sûre TikTok : contenu au-dessus de y = 1520, à gauche de x = 940.
Sous-titres intégrés (pilule anthracite, mot prononcé en citron), y ≈ 1395–1500.

## Plan → carte de plan → implémentation

| # | Temps (s) | Message | Carte (style) | Source de référence | Adaptation |
|---|---|---|---|---|---|
| 1 | 0–4,2 | Page suspendue = 0 client | slam-entrance-moves · score-slam | demos/effects/slam-entrance-moves/ScoreSlam.tsx | tampon « PAGE SUSPENDUE » : survol 9f (2,75→2,6, flou 10px) → chute ease-in 6f → ressort ; anneau d'impact avec disque blanc + anneau rouge (scène claire) ; secousse 5f. Seul « slam » du film. |
| 2 | 4,2–10,4 | « Une page Facebook suffit » → faux | marker-underline-title (en rature) + title-demote-to-label | demos/typography/marker-underline-title, demos/typography/title-demote-to-label/TitleDemoteToLabel.tsx | trait de feutre rouge 10f gauche-bas → droite-haut ; « 4 raisons » apparaît (montée 16f), tient ≥18f, puis descend en étiquette en haut à gauche (26f, bezier .6,0,.18,1, échelle 0,3) avec flou de vitesse ; barre de progression 4 étapes. |
| 3 | 10,4–23,0 | Raison 1 : ce n'est pas à toi | card-flip-reveal | demos/transition/card-flip-reveal/CardFlipReveal.tsx | une seule carte : face = page louée (+ menaces), dos = site possédé `chezmamango.cm` ; préparation 4f (−10°), retournement 16f vers 194°, ressort (damping 15) vers 180°, ombrage |cos θ|, reflet sur la tranche. |
| 4 | 23,0–31,3 | Raison 2 : tes abonnés ne te voient pas | radial-wave | demos/ui-entrance/radial-wave/RadialWave.tsx | grille 10×10 (1 point = 100 abonnés) ; vague décalage dist·0,35, fenêtre 0,18, dépassement 1+0,5·sin ; sur papier « allumé » = citron + contour encre (le pic de luminosité est invisible sur fond clair, cf. carte) ; le compteur d'abonnés suit les points allumés ; puis 93 points s'éteignent en ordre de lecture (0,4f d'écart), 7 restent, et le compteur est remplacé par « Moins d'1 sur 10 les voit ». Seconde vague inverse non utilisée (le récit est l'extinction). |
| 5 | 31,3–39,5 | Raison 3 : introuvable sur Google | type-and-filter | demos/interaction/type-and-filter/TypeAndFilter.tsx | frappe 3f/caractère, curseur fixe puis clignotant 8f, respiration 11f, résultats en cascade, pointeur + double onde de clic (3f d'écart, 10f, rayon 14→54/78) + contour 3px + halo. |
| 6 | 39,5–50,1 | Raison 4 : la confiance | before-after-slider-scrub | demos/data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx | même mise en page avant/après (même nom, mêmes colonnes) ; préparation 4f, balayage rapide 12f vers 100 % (retour 96 %), balayage lent 48f vers 4 % : écart assumé avec les 76/70/40 % de la carte, qui coupaient les adresses e-mail au milieu d'un mot ; poignée étirée selon la vitesse (max 1,18). Avant = état crédible (flou léger, désaturé). |
| 7 | 50,1–57,9 | Facebook attire, ton site vend | bezier-source-converge-merge | demos/ui-entrance/bezier-source-converge-merge/BezierSourceConvergeMerge.tsx | flux vertical (sources en haut, site en bas) ; tracé 0,04+i·0,045 / 0,17 ; convergence 0,34→0,74 ; rétrécissement 132→45→0 ; paquets 2 cycles entiers ; effacement 0,78→0,9 ; impulsion +12 % ; recentrage final. Points calculés analytiquement sur la courbe (pas de getPointAtLength). |
| 8 | 57,9–71,0 | Dovasite + WhatsApp | logo-shrink-wordmark-lockup + marker-underline-title | demos/outro/logo-shrink-wordmark-lockup/LogoShrinkWordmarkLockup.tsx | dans un panneau encre (le logo citron disparaît sur papier) : anneau 5,4→1, freinage +6 %, une onde de choc, logo décalé à gauche, logotype révélé par balayage (image, pas de lettres individuelles), slogan calé sur la voix (« en 7 jours ») plutôt qu'à 0,72 ; prix en 56 px citron ; « SITE » souligné au feutre vert forêt ; numéro en pilule citron, groupes de chiffres pulsés au rythme de la voix. |

## Son

- Voix : volume 1. Musique : `tonight-hiphop.mp3` (Mixkit, licence gratuite sans attribution), 0,075 sous la voix, 0,2 après la voix, fondus d'entrée/sortie. Pas de calage sur le tempo : le montage suit la voix.
- Bruitages Freesound (CC0), callés sur le pic mesuré de chaque fichier : tampon, impact sourd, feutre, whoosh, déclic, page tournée, clavier, clic souris. Liste et licences : `public/audio/sfx/FREESOUND-CREDITS.md`.
- Version sans musique : `npm run render:nobgm`.

## Données

Toutes les entreprises, sites, adresses e-mail, notes et avis montrés sont fictifs. Pas de logo ni d'interface exacte de Facebook ou Google. Seules données réelles : logo, prix (59 000 FCFA) et numéro WhatsApp de Dovasite, fournis par le client.

## Corrections après la revue indépendante (13/12/2026)

- Gros numéro (1 à 4) pendant « Un. / Deux. / Trois. / Quatre. » + « 1. » … dans les sous-titres (lecture sans le son).
- Sous-titres 56 px, ancrés en bas à y = 1510, marge droite 140 ; coupures en fin de groupe de sens, citation jamais coupée ; « 200 000 francs » comme dit à l'oral.
- Raison 3 : marge droite 140 (colonne d'icônes TikTok) ; bouton « Appel en cours ».
- Solution : noms des réseaux en 34 px, carte du site plus grande, titre « LA SOLUTION » décalé pour ne plus chevaucher l'étiquette « 4 raisons ».
- Son : voix 0,9, tampon 0,6, impact 0,3 ; copies normalisées (−1 dBFS) des bruitages trop faibles ; limiteur final (suréchantillonné) : −17,5 LUFS, crête −2 dB.
- Adresse Gmail fictive évidente (`mama.ngo.000@gmail.com`).
