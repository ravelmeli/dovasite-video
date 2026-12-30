# Analyse motion design : « Comment créer une vidéo avec Claude » (TroisCoups)

Analyse image par image d'une vidéo de référence fournie le 30/12/2026 (fichier TikTok téléchargé, 1024×576, 30 i/s, 126,5 s).
Objectif : comprendre et réutiliser la **mécanique** (rythme, raccords, caméra, texte, son) pour les vidéos Dovasite.

> La vidéo appartient à l'agence TroisCoups. On en reprend la grammaire de mouvement, **pas** sa charte, ses textes, son logo ni ses visuels.
> Les vidéos Dovasite gardent leur propre identité (citron, forêt, Syne + Poppins) et leur format vertical 1080×1920.

## Fichiers

| Fichier | Contenu |
|---|---|
| `README.md` | Synthèse : chiffres, grammaire, catalogue des raccords, son, recette Remotion |
| `01-plans-000-032.md` | Plan par plan, 0 à 32 s (accroche, ordinateur, téléphone, prompt) |
| `02-plans-032-064.md` | Plan par plan, 32 à 64 s (démontage, timeline, voix) |
| `03-plans-064-096.md` | Plan par plan, 64 à 96 s (création, résultat, correction, mur) |
| `04-plans-096-fin.md` | Plan par plan, 96 s à la fin (offre, appel à l'action, carte finale) |
| `transcription.txt` | Voix off transcrite par Whisper, avec horodatage |

Méthode :
- **Voix** : transcription Whisper (modèle medium) mot à mot.
- **Coupes** : détection automatique (ffmpeg `scdet`).
- **Images** : planches de contact à 10 i/s sur toute la vidéo, plus des planches à 30 i/s (chaque image) sur chaque transition.
- **Mesures** : couleurs mesurées au pixel ; son analysé par spectrogramme, détection de silences et de transitoires.
- **Analyse** : 4 analyses parallèles d'environ 32 s chacune, puis synthèse.

## 1. Chiffres clés

| Mesure | Valeur |
|---|---|
| Durée | 126,5 s |
| Voix | 284 mots, ≈138 mots/min, un seul narrateur (voix de synthèse) |
| Coupes franches détectées | **20** (≈1 toutes les 6 s), toutes cachées dans un flou |
| Changements visuels | **1 toutes les 1,5 à 3 s** (plan, raccord continu, transformation d'objet) |
| Micro-événements | 1 toutes les **0,3 à 0,5 s** (mot, puce, curseur, compteur…) |
| Plan moyen | 1 phrase de voix = 1 plan = 2,5 à 4,5 s |
| Plans fixes | **aucun** (sauf la carte finale, figée 3 s) |
| Volume | −14,5 LUFS intégré, plage de volume 3,9 LU (très compressé, standard réseaux sociaux) |

## 2. Structure narrative

| Temps | Acte | Contenu |
|---|---|---|
| 0–8,8 s | **Accroche** | Promesse : « une vidéo comme celle-ci, avec Claude, sans caméra, sans logiciel » + minuteur « en moins de deux minutes » |
| 8,8–15,7 s | Mise en place | Ouvrir Claude (ordinateur, puis téléphone) |
| 15,7–35,8 s | **Étape 1** | Donner une vidéo modèle + la consigne à recopier (« la phrase la plus importante ») |
| 35,8–48,6 s | Ce que fait l'outil | « Il la démonte image par image » : vitesse caméra, raccords, mots |
| 48,6–62,2 s | **Étape 2** | La voix (ElevenLabs), choix entre deux voix |
| 62,2–72,2 s | **Étape 3** | « Crée la vidéo » : il écrit, il pose les mots, il vérifie |
| 72,2–93,3 s | **Preuve et retournement** | Lecteur vidéo, rembobinage de 15 s (« vous ne connaissiez pas ma voix »), silence d'1,25 s, « votre commerce », honnêteté (première version imparfaite → correction) |
| 93,3–97,8 s | **Révélation** | « La vidéo que vous regardez depuis le début ? Faite exactement comme ça » + mur de toutes les scènes |
| 97,8–120,2 s | **Appel à l'action** | Outils, offre, site, promotion, échéance, « écrivez Claude en message privé » |
| 120,2–126,5 s | Signature | Logo, « Vous savez tout. Enfin, presque. », minuteur qui finit à 0:00 |

**Ce qui fait rester** :
- **Promesse mesurable** : un minuteur affiché dès 6 s et décompté jusqu'à la fin.
- **Mise en abyme** : les cartes de la vidéo sont des images de la vidéo elle-même, y compris de scènes à venir.
- **Retournement** : « Il y a 15 secondes, vous ne connaissiez pas ma voix ».
- **Silence volontaire** : 1,25 s juste après « vous attendez ma prochaine phrase ».
- **Honnêteté** : la première version n'est pas parfaite, montrée par un mot de travers puis corrigé.
- **Révélation finale** : la vidéo a été faite avec la méthode qu'elle explique.

## 3. Charte visuelle observée

**Deux univers qui alternent presque à chaque plan.** Chaque coupe crée ainsi un contraste de luminosité, adouci par le flou :

| Univers | Fond | Texte | Mot-clé |
|---|---|---|---|
| Clair | « Soie » lavande-blanc à grands plis (#F9FAFD → #CCD1DC) | Marine ≈#050D2D | Bleu vif ≈#2445C7 |
| Bleu | Soie bleu roi (#112A84 → #1F3796) | Blanc | Pervenche ≈#A3BAFE |
| Nuit | Bleu nuit #04091A / #060B1F avec lames bleues en diagonale | Blanc | Pervenche ≈#7FA6FF |
| Interface | Gris très sombre #181818, cartes #2A2A2A | Gris clair | — |

Le fond « soie » est **le même motif décliné en trois teintes**, ce qui unifie toute la vidéo.

Seul accent chaud : l'orange de Claude (astérisque, bouton d'envoi). Le rouge n'est jamais utilisé.

**Matières** :
- verre dépoli (pastilles, sélecteurs, barre d'adresse, calendrier) avec liseré clair d'1 px ;
- chiffres en verre réfractant ;
- appareils 3D (portable, téléphone) avec ombres douces ;
- sols réfléchissants sous les compositions 3D ;
- profondeur de champ courte partout.

**Typographie** : une seule famille, grotesque sans empattement demi-grasse (type SF Pro / Inter Semibold).

| Usage | Taille | Position |
|---|---|---|
| Sous-titre de plan « décor » | 5,5–6 % de la hauteur | en bas |
| Titre de plan « interface » | 8–10 % | en haut, l'objet au centre |
| Phrase-choc | ≈10 % | au centre |

## 4. Système de texte (le cœur du style)

1. **Mot par mot sur la voix.** Chaque mot apparaît sur son attaque, de 3 images avant à 3 images après. Il peut arriver jusqu'à 8 images en retard quand un raccord tombe au même moment.
2. **Entrée d'un mot** : opacité 0 → 1, flou ≈6 px → 0, montée de 4 à 15 px, teinte **bleu pâle au départ**, qui vire à la couleur finale (blanc/marine ou accent). Le tout en **3 à 6 images**, ease-out.
3. **Recentrage** : la ligne est centrée, donc **elle glisse latéralement** (10 à 40 px) à chaque mot ajouté, en 2 à 3 images, **avec un flou de mouvement horizontal**. C'est la signature la plus visible.
4. **Le bloc se dézoome** au fil des mots pour tenir dans le cadre. Les blocs de plusieurs lignes sont ancrés en haut et grandissent vers le bas.
5. **Un ou deux mots-clés colorés par phrase**, jamais une ligne entière. La couleur porte le sens (à la fin, « tout » s'éteint quand « presque » s'allume).
6. **Contour lumineux** autour du mot le plus important : un soulignement qui se trace de gauche à droite, remonte et se referme en pilule, avec une lueur. Durée 7 à 19 images, ease-in-out, environ 4 fois dans la vidéo.
7. **Sortie** : flou + fondu + glissement vertical de 10 à 20 px en 3 à 5 images, **2 à 5 images avant le raccord image**. Le texte part en premier, l'image suit.
8. **Le texte complète l'image, il ne la répète pas toujours** (ex. « Jusqu'au 10 janvier. » pendant « Mais ça ne va pas durer »).

## 5. Caméra

- **Jamais immobile** : poussée ou dérive lente permanente (+5 à +12 % d'échelle sur 1 à 2 s).
- **Accélération vers le raccord** : la caméra accélère (ease-in) pendant les 4 à 8 dernières images du plan, puis le plan suivant démarre à pleine vitesse et freine (ease-out sur 5 à 10 images).
- **Profondeur de champ** pour guider l'œil : l'arrière-plan devient flou dès qu'un objet devient le sujet (bascule de mise au point).
- **Mouvements spectaculaires, un par séquence** :
  - traversée d'un nuage 3D (0–2 s) ;
  - travelling le long d'un mur de cartes (5,8 s) ;
  - orbite autour d'un bloc d'images (38,6 s) ;
  - couloir de cartes flottantes au-dessus d'un sol réfléchissant (40–42 s) ;
  - descente aérienne sur une carte de ville (81 s).
- **Caméra « documentaire » sur l'interface** : elle suit le curseur pendant la frappe, et chaque retour à la ligne est un panoramique en fouet d'environ 6 images.
- **Flou de mouvement généreux** : 3 à 8 images de flou directionnel ou radial à chaque déplacement rapide. Image parfaitement nette dès l'arrêt.
- **Courbes** : ease-out fort (expo) à l'arrivée, ease-in au départ, rarement un rebond (seulement sur les objets « physiques » : mot qui tombe, carte posée).

## 6. Catalogue des raccords

**Règle d'or : aucune coupe n'est visible.** Chacune des 20 coupes tombe sur une image floue. Toutes les autres transitions sont continues.

| Raccord | Mécanique | Exemples |
|---|---|---|
| **Flou → coupe → flou** (le plus fréquent) | Sortie : mouvement rapide 3–8 img ease-in + flou directionnel. Coupe au flou maximal. Entrée : même direction, plan flou et hors échelle (50 % ou 160 %) qui se met au point en 4–8 img ease-out | Presque toutes les coupes |
| **Fouet** (whip) horizontal ou vertical | Glissement très rapide avec traînées de flou ; **la direction est conservée** de l'autre côté de la coupe | 48,6 · 57,4 · 62,2 · 91,3 · 101 · 104,5 s |
| **Zoom à travers un écran** | Poussée qui accélère dans l'écran d'un appareil ; le contenu de l'écran devient le plan suivant | Portable (2 s, 11–12 s), lecteur (74 s), miniature (38 s) |
| **Zoom à travers un élément d'interface** | L'élément remplit le cadre ; son intérieur sert de fenêtre (masque) sur le plan suivant | Bouton Envoyer (65 s), bulle « en train d'écrire » (81 s), pilule promo (109 s) |
| **Recul hors d'un écran** | Le plan plein cadre recule et devient l'écran d'un ordinateur 3D ou une carte dans un mur | 36,2 s, 93,3 s |
| **Morphose d'objet** | Un objet devient un autre en gardant son contenu ou sa forme | Écran de portable → téléphone (12,5 s) ; onde → barre d'adresse (50 s) ; carte → vignette de timeline (42,5 s) ; calendrier → badge ; champ de saisie → bulle de message ; bulle → puce |
| **Objet qui tombe hors cadre** | La fenêtre au premier plan tombe vers le bas (ease-in + flou vertical) et dévoile la suivante, qui glisse en place | 3,7 · 5,1 s |
| **Même objet, mouvement inversé** | Coupe sur le même objet dont le roulis s'inverse | Carte unique (72,2 s) |
| **Titre fixe pendant que l'image change** | Fondu de 2 images dans l'écran + changement d'angle, sous un titre immobile | 106 s |
| **Rembobinage** | Plans précédents défilés à l'envers en 2–3 img chacun sous un premier plan fixe, avec un vrai compteur qui recule | 75 s |
| **Flash adouci** | Coupe d'un plan sombre très flou vers un plan clair flou (ou l'inverse) pour marquer une nouvelle idée | 8,8 · 30,9 · 65,3 · 81 s |
| **Tranches / glitch** | La fenêtre se découpe en bandes horizontales qui glissent | 66,2 s (une seule fois) |

## 7. Interfaces mises en scène (« le visuel traduit le verbe »)

Chaque verbe de la voix déclenche une action d'interface **à ±2 images**. Toutes les interfaces sont recréées et animées, pas filmées.

| Voix | Action à l'écran |
|---|---|
| « Ouvrez Claude » | Recherche système, frappe, ouverture de l'appli |
| « donnez-lui un modèle » | Glisser-déposer d'une vignette dans la zone de saisie |
| « écrivez-lui » | Frappe à ≈36 caractères/s, caméra qui suit le curseur |
| « Mettez pause » / « Recopiez » | Barre de lecteur avec le vrai temps de la vidéo / surlignage de sélection + bulle « Copier » |
| « vous envoyez » | Curseur sur le bouton, clic, le message part |
| « image par image » | Compteur d'images extraites (260 → 4 384) |
| « démonte » | Le bloc d'images 3D se scinde en deux |
| « les raccords » | Un losange pousse sur chaque coupe de la timeline |
| « chaque mot arrive » | Pastilles de mots qui naissent sous la tête de lecture |
| « choisir toutes les voix » | Bascule entre deux voix : couleur de l'onde et du texte |
| « il pose chaque mot » | Pastilles de mots posées sur une forme d'onde |
| « il vérifie chaque raccord » | Loupe en verre sur chaque jonction + coche |
| « ne sera pas parfaite » / « il corrige » | « parfaite. » tombe de travers / cadre de sélection + le mot se redresse + ligne de guide |
| « votre commerce » | Épingle qui tombe sur la carte + fiche du commerce |
| « jusqu'au 10 janvier » | Pastille qui avance jour par jour sur un calendrier |
| « Écrivez Claude en message privé » | Frappe lettre par lettre, le champ devient une bulle « Distribué » |

**Rythmes de frappe** : 36 car/s pour un long texte, 20 car/s pour un prompt court, ≈2 images par lettre pour un mot isolé.

**Compteurs** : défilement en ease-out (rapide puis ralentit). Le compteur de chiffres « −60 % » est à rouleaux.

## 8. Son

- **Voix** : une voix de synthèse française, rapide (≈138 mots/min), phrases courtes, rythme régulier.
- **Musique** : électro rythmée, environ 145 BPM (± quelques BPM, mesure automatique incertaine), basses fortes et continues. Mixée assez fort sous la voix.
- **Filtre « étouffé »** : la musique perd ses aigus (effet passe-bas) pendant les passages de lecture ou de démonstration :
  - 23–29 s, la consigne à recopier ;
  - 55,5–58,5 s, la génération des voix ;
  - les 3 dernières secondes.
  
  Elle revient en plein quand l'action reprend.
- **Silences totaux** (musique coupée) :
  - 29,22–29,35 s, sur « Mettez pause » : la pause est rendue audible ;
  - 38,15–38,40 s, juste avant « Il la démonte » : un trou avant la révélation ;
  - **79,73–80,97 s**, après « vous attendez ma prochaine phrase » : le silence crée l'attente annoncée.
- **Bruitages** : ≈70 transitoires aigus (souffles, clics, impacts) calés sur les raccords et les actions d'interface : clics de souris, frappe, souffle sur chaque fouet.
- **Fin** : la musique baisse en fondu sur les 2 dernières secondes, sans fondu au noir à l'image.

## 9. Recette pour Remotion (vidéos Dovasite)

Ce qu'on peut reprendre directement. Les durées sont en images à 30 i/s. Les composants existants du projet sont dans `videos/facebook-vs-site/src/fx.tsx`.

| Effet | Réglages | État dans le projet |
|---|---|---|
| Mot par mot | Opacité 0→1, flou 6→0 px, montée 0,1 em, teinte pâle → couleur finale, 4–5 img ease-out, déclenché sur l'horodatage Whisper du mot (−2 img) | `Words` existe (sans la teinte ni le calage Whisper) |
| Recentrage de ligne | Mesurer la largeur de la ligne à chaque mot, animer `translateX` vers le nouveau centre en 3 img ease-out, flou horizontal proportionnel à la vitesse | À créer |
| Contour lumineux | Chemin SVG en pilule autour du mot, `strokeDashoffset` 1→0 en 10–15 img ease-in-out, départ sous le mot, lueur via `drop-shadow` | À créer (proche de `MarkerStroke`) |
| Raccord flou → coupe → flou | Sortie : ease-in 6 img + `SpeedBlur` ; entrée : échelle 0,6 ou 1,5 → 1 + flou 12→0 px en 6 img ease-out, même direction | `whipP` + `SpeedBlur` existent (vertical seulement) |
| Zoom à travers un écran | Poussée ease-in sur 8–10 img vers l'écran, échelle ×4–6 ; le plan suivant est déjà rendu dans l'écran | À créer |
| Poussée permanente | Échelle 1 → 1,05–1,10 par plan, ease smooth | Existe (+4 %), à augmenter |
| Morphose d'objet | Interpoler `left/top/width/height/borderRadius` entre deux boîtes en 8 img ease-in-out, contenu en fondu croisé au milieu | À créer |
| Compteur | Valeur = fin × ease-out(t), `tabular-nums` ; compteur à rouleaux pour les gros chiffres | `DigitRoll` est disponible dans le skill |
| Frappe | 1 caractère toutes les 1–2 img, curseur plein pendant la frappe, qui clignote toutes les 8 img après | Existe (R3) |
| Fond « soie » | Image de drapé générée en 3 teintes (clair / bleu / nuit), dérive lente (translate + rotation), grain léger | À créer, aux couleurs Dovasite (papier / forêt / encre) |
| Musique étouffée | Filtre passe-bas automatisé sur la musique pendant les démonstrations, silences de 0,15 à 1,25 s avant les révélations | À faire au mixage (ffmpeg `lowpass` par plages) |

**Adaptation au format vertical 1080×1920** :
- texte en haut (y 160–600) ;
- objet au centre (y 600–1400) ;
- rien d'important sous y = 1520 ni à droite de x = 940 (interface TikTok) ;
- les fouets horizontaux deviennent souvent verticaux, plus naturels en 9:16.

**Correspondance avec les fiches du skill `video-shotcraft`** :
- `shot-transitions` (fouet avec freinage, traversée d'élément) ;
- `crash-zoom-punch` (zoom à travers) ;
- `blur-slide` et `type-rhythm-sync` (texte sur la voix) ;
- `marker-underline-title` (contour) ;
- `depth-layer-moves` (couloir de cartes) ;
- `cursor-flyover` (curseur) ;
- `circle-match-iris` (raccord par forme).

## 10. Points incertains

- **Police exacte** : SF Pro ou Inter.
- **Tempo exact de la musique** : la mesure automatique varie entre 143 et 146 BPM.
- **Icône ElevenLabs** : on ne sait pas si elle réagit vraiment au son.
- **Deux raccords** (2,5 s et 66,2 s) : leur nature n'est pas tranchée.
- **Amplitudes en %** : mesurées à l'œil, à ±20 %.
