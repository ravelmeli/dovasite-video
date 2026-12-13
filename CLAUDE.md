# dovasite-video

Vidéos éducatives TikTok pour l'agence Dovasite (https://dovasite.com/).

## Outil

Le skill `video-shotcraft` (https://github.com/Vincentwei1021/video-shotcraft, Apache-2.0) est installé
dans `.claude/skills/video-shotcraft/` (copie du commit `a05b9b1`, sans `.git`, `.github` ni les images du README).
Il fabrique des vidéos avec Remotion à partir de captures réelles, de « cartes de plans » et de sound design.

- Avant le premier rendu d'une session : `cd .claude/skills/video-shotcraft/template && npm ci`
  (les `node_modules` ne sont pas versionnés).
- Sur ce conteneur Linux, passer `--concurrency=1` aux commandes `npx remotion still/render`.
- Galerie des plans disponibles : https://vincentwei1021.github.io/video-shotcraft/

## Conventions du projet

- Format TikTok : vertical **1080×1920**, 30 fps (le skill produit du 1920×1080 par défaut : adapter la composition).
- Langue des vidéos : français.
- Chaque vidéo vit dans son propre dossier `videos/<slug>/` (projet Remotion).
