# Vidéo TikTok : « Ta page Facebook n'est pas un site web »

Projet Remotion, vertical 1080×1920, 30 fps, 71 s.

- `voix-off.md` : texte de la voix off ; `public/audio/voix-off.wav` : la voix enregistrée.
- `design/` : brief, charte, directions visuelles, spec de production.
- `src/` : code de la vidéo (une scène par fichier dans `src/scenes/`).

## Commandes

```bash
npm ci
npm run dev            # aperçu dans Remotion Studio
npm run render         # out/facebook-vs-site.mp4 (avec musique)
npm run render:nobgm   # out/facebook-vs-site-sans-musique.mp4
```

Si la voix change : retranscrire avec Whisper vers `audio/mots.json`, puis
`python3 scripts/build-captions.py` et ajuster les temps dans `src/timeline.ts`.
