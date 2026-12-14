# Abnahme von LIFEQUEST · INFINITY 2.0.0

## Automatisierte Prüfungen

Produktionsbuild mit Node 24, esbuild und Three.js. 17 bestandene Einzeltests mit `node --test --test-isolation=none tests/*.test.js`. Die Tests prüfen unter anderem Aktivitätsgrenzen, Korrekturen, den Schulalltag, Ausrüstung, Sets, Klassen und die Verteilung der XP in drei simulierten Profilen.

Der Kampagnentest baut die beiden neuen Gebiete mit Three.js auf, prüft wichtige Wegpunkte, löst die sechs Pegel- und Schalterrätsel über die Menüaktionen und lädt Kopien der Zwischenstände. Er simuliert die Kämpfe gegen Nerida und Auron und kontrolliert die einmaligen Belohnungen. Er spielt die Laufwege nicht per Tastatur.

## Chromium unter Linux

- `tests/browser.mjs` prüft Greenhaven, eine eigene Dauerquest, 35 XP, Offline-Neuladen, einen Museumseintrag sowie die beiden späteren Regionen und ihre Hallen mit vorbereiteten Spielständen im älteren Format. Kleine Ansicht mit 390 × 800 CSS-Pixeln an der Küste.
- `tests/transfer.mjs` prüft Schnelleintrag, Korrektur, Schatzwahl, Export, Ablehnung der Version 99, Import und Wiederherstellung vor dem Import im selben Browser.
- `tests/guardians.mjs` rendert die drei Wächter für eine Sichtprüfung in einer separaten Testszene mit angeglichener Größe. Die Abbildung zeigt keine Kampfsituation.

## Reproduktion

Die normalen Tests brauchen nur die Projektabhängigkeiten. Für Browserprüfungen in einer separaten Arbeitskopie nach dem Build zusätzlich Playwright installieren. Den lokalen Server mit `npm start` starten und in einem zweiten Terminal die Tests ausführen.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
node tests/transfer.mjs
node tests/guardians.mjs
```

Screenshots landen in `test-results`. Die Tests verwenden isolierte Browserprofile und synthetische Spielstände.

## Grenzen

Kein vollständiger Durchlauf aller drei Kapitel mit manueller Steuerung. Kein Test auf einem physischen Android-Gerät oder iPad, kein Gerätewechsel und keine gesicherte Bildratenmessung. Chromium nutzte Software-WebGL. Die Tests belegen keine langfristige Wirkung auf Motivation und keinen vollständigen redaktionellen Check aller Aufgaben.
