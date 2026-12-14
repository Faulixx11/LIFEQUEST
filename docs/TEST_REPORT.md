# Abnahme AETHERIA 3.0.0

- Produktionsbuild mit Node 24 bestanden. 33 Einzeltests bestanden. Geprüft wurden unter anderem die Levelkurve, Questbelohnungen, Inventar, Handel, Klima, Schmiede, Aetherlings, die Regionalbosse und 50 generierte Expeditionskarten.
- Der Test in tests/wilds.test.js verwendet die echte Three.js-Szene mit einem Ersatz für die GPU. Er prüft Gelände, Bewegung, Wetter, Fundstellen, Sylvar, Kristalltor und Spielstanddaten. Er verwendet für einzelne Stationen direkte Positionswechsel.
- Chromium unter Linux lud Greenhaven, die Küste, den Berg und die zwei späteren Tempel mit präparierten Spielständen. Der Offline-Neustart nach einem 35-XP-Eintrag, die Galerie und die Suche im Abenteuerbuch bestanden. tests/book.mjs öffnete 27 Menüziele und die Wegbeschreibung. Die Fotoaktion wurde ausgelassen.
- Beim ersten Transferlauf mit Software-WebGL kam es vor dem Export zu einem Timeout an der Schaltfläche Einstellungen. Beim erneuten Lauf mit LOGIC_ONLY=1 und direktem Selektor waren Korrektur, Truhe, JSON-Export, Ablehnung der Version 99, Migration eines synthetischen Heimatstands aus Format 3 nach Greenhaven sowie Wiederherstellung erfolgreich. Dieser Lauf deaktiviert GPU-Zeichenaufrufe und ist kein visueller Test.
- Keine vollständige Abnahme auf physischen Mobilgeräten, kein Gerätewechsel und kein vollständiger manueller Durchlauf. Keine belastbare Aussage über Bildraten oder Spielstunden.

## Frühere Abnahme INFINITY 2.0.0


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
