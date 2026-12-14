# LIFEQUEST · AETHERIA

[In Greenhaven spielen](https://faulixx11.github.io/LIFEQUEST/) · [Aktivität ohne 3D eintragen](https://faulixx11.github.io/LIFEQUEST/#quick)

Ein deutschsprachiges Fantasy-Abenteuer für den Browser. Erlebnisse aus deinem Alltag bringen deiner Figur Erfahrung und Materialien. Du entscheidest selbst, welche Aufgaben du ausprobieren möchtest. Pausen kosten keine Punkte.

## Dein erster Ausflug

1. Folge in Greenhaven der Markierung zu Elara. Drücke F in ihrer Nähe.
2. Öffne „+ Aktivität“. Erstelle zum Beispiel die Dauerquest „Eine Skizze zeichnen“. Bestätige sie erst, wenn du tatsächlich gezeichnet hast.
3. Schau in deinen Verlauf und prüfe deine Belohnungen. In der Schatzkammer kannst du dir eine Belohnung aussuchen. Mit Materialien kannst du in der Schmiede Ausrüstung herstellen.
4. Über Erinnerungen kannst du eine Notiz schreiben und sie in deiner Galerie ausstellen.
5. Erkunde den Ostweg. M öffnet die Karte mit Koordinaten und den Bedingungen für das Kristalltor. Besiege Elyr im Waldtempel. Reise mit M weiter zur Silver Coast und sprich mit Nami. Nach Nerida wartet Stormpeak mit der Himmelswarte. Die beiden späteren Kapitel lassen sich durch Erlebnisse oder über die Suche nach je zwei Orten freischalten.

## Steuerung im Abenteuer

| Taste | Aktion |
|---|---|
| WASD, Pfeile oder Bildschirm-Joystick | Bewegen |
| F | Interagieren |
| Leertaste | Springen |
| M, J, C | Karte, Aufgaben, Kampagne |
| I, B | Ausrüstung, Schmiede |
| H | Abenteuerbuch |
| 1 bis 4 | Fähigkeiten |

Die Oberfläche unterstützt auch Touch-Eingaben.

## Speichern und Aktualisieren

Verwende einen aktuellen Browser mit WebGL 2 und dauerhaftem Websitespeicher. Öffne das Spiel zuerst online. Nach der Installation des Service Workers ist der Start im selben Browser offline möglich. Bei einer Aktualisierung kann ein zweites Laden erforderlich sein.

Dein Spielstand liegt im Browserprofil auf diesem Gerät. Es gibt keine Kontosynchronisierung. Ältere lokale Speicherstände werden beim Laden übernommen. Exportiere vor Gerätewechsel, Import oder Löschen von Websitedaten eine private JSON-Sicherung über die Einstellungen. Fotos und Notizen können darin enthalten sein. Ein lokaler Dateistart und GitHub Pages verwenden getrennte Speicherbereiche.

## Lokal entwickeln

Node.js 22 oder 24 und npm installieren. Im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
npm start
```

[Lokales Spiel](http://127.0.0.1:4187/) öffnen. Nach Änderungen erneut bauen. GitHub Actions veröffentlicht den Inhalt von `dist` bei einem Push auf main.

[Stand](PROJECT_STATE.md) · [Testbericht](docs/TEST_REPORT.md) · [Technik](docs/ARCHITECTURE.md) · [Spielbalance](docs/BALANCING.md) · [Designgrundlagen](docs/SCIENCE_AND_DESIGN.md) · [Inhalte](docs/CONTENT_GUIDE.md) · [Lizenzen](docs/ASSET_LICENSES.md) · [Nächste Schritte](NEXT_ACTION.md)

