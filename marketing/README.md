# Verkaufsauftritt (Entwurf)

Nichts hier ist veröffentlicht. Store-Texte, Marktvergleich und Preisvorschlag stehen im Dokument [Verkaufsauftritt Sprössling](https://claude.ai/artifact/Deb87GAQP24gwey1NFqCuc).

- `store/apple/`: 8 Bilder, 1320 x 2868
- `store/google/`: 8 Bilder, 1080 x 1920, dazu `titelbild.png`, 1024 x 500
- `landingpage/`: fertige statische Seite, lädt nichts von fremden Servern

Bilder nach jeder Änderung an App oder Inhalten neu erzeugen (Playwright mit Chromium muss installiert sein):

```bash
npm run inhalte
npx expo export --platform web --output-dir /tmp/web
node marketing/store/app-aufnahmen.mjs /tmp/web
node marketing/store/bilder.mjs
```

## Vor der Veröffentlichung
- Bilder neu erzeugen. Mehrere zeigen heute noch den Vermerk "Entwurf".
- Landingpage und Store-Text nennen "über 120" Fragen in "Darf ich …?". Zahl nach der fachlichen Prüfung nachzählen (`ls content/darf-ich | wc -l`).
- Landingpage: Impressum und Datenschutzerklärung ergänzen, Seitentitel auf "Sprössling" kürzen, `claude:search` entfernen.
- "Von einer Hebamme geprüft" erst schreiben, wenn alle Inhalte den Vermerk tragen.
