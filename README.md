# LIFEQUEST · AETHERIA 3.2

[In Greenhaven spielen](https://faulixx11.github.io/LIFEQUEST/) · [Aktivität ohne 3D eintragen](https://faulixx11.github.io/LIFEQUEST/#quick)

Ein deutschsprachiges Fantasy-Abenteuer für den Browser. Erlebnisse aus deinem Alltag bringen deiner Figur Erfahrung und Materialien. Du entscheidest selbst, welche Aufgaben du ausprobieren möchtest. Pausen kosten keine Punkte.

## Wildherz
Beobachte den Saatigel am Start oder schwäche ein wildes Wesen auf 36 % Leben. Drücke **G** oder **Fangen** und triff mit Enter oder Tippen das grüne Feld. Bei Lea rechts neben Elara beginnt die Wilde Liga. Unter **H → Wilde Liga** findest du alle vier Reisenden mit ihren zwölf Staffeln. Eine passende freiwillige Aktivität oder eine Beobachtung im Spiel gibt dir Startschutz.

**M** zeigt die offenen Kapitelwege. Nach dem Finale erreichst du unter **Fernlande** acht Fernfeuer mit Duellen und Rückreiseportalen. Leere Vorräte kosten beim Weiterwandern Leben. Raste kostenlos über die Vorratsanzeige. Bei einer Niederlage verlierst du 8 % Gold, höchstens 25. Ausrüstung und Gefährten bleiben.

## Dein erster Ausflug

1. Folge in Greenhaven der Markierung zu Elara. Drücke F in ihrer Nähe.
2. Öffne „+ Aktivität“. Erstelle zum Beispiel die Dauerquest „Eine Skizze zeichnen“. Bestätige sie erst, wenn du tatsächlich gezeichnet hast.
3. Schau in deinen Verlauf und prüfe deine Belohnungen. In der Schatzkammer kannst du dir eine Belohnung aussuchen. Mit Materialien kannst du in der Schmiede Ausrüstung herstellen.
4. Über Erinnerungen kannst du eine Notiz schreiben und sie in deiner Galerie ausstellen.
5. Folge dem Ostweg zu Sylvar. Für den Waldschlüssel hast du die Wahl. Besuche die drei Schreine und befreie Sylvar oder sammle fünf eigene Erlebnisse. Mit einer kreativen Tätigkeit reichen drei. Öffne das Kristalltor und befreie Elyr.
6. Mit **M** oder einem Tipp auf das Radar öffnest du die Karte. Wähle **Silver Coast** und **Zu Fuß weiter**. Der gelbe Punkt zeigt die Richtung zum nächsten Wegstück. Du kannst jederzeit ein anderes Ziel setzen oder es löschen. Nach dem ersten Besuch erreichst du freigeschaltete Orte auch über **Kapitel**.

## Was dich draußen erwartet

Vier Orte teilen eine zusammenhängende 3D-Welt. Die Landschaft entsteht abschnittsweise um dich herum. Die sechs gestrichelten Nebenwege sind Abkürzungen durch das Gelände. Die Karte zeigt die Hauptregionen, mit **Umgebung** folgst du dir auch jenseits der Übersicht. Bei versperrten Wegen hilft es, auf die nächste Straße zurückzugehen.

Nami an der Küste, Iven in den Bergen und Maelis in Eldoria führen durch die Geschichte. Jeder Ort hat zwei Wegzeichen und einen eigenen Dungeon. Halte außerhalb der Orte Ausschau nach Aetherlings. Im Bestiarium kannst du passende Arten mit einem Runensiegel an dich binden. Ein Begleiter wird stärker und kann auf Funde aufmerksam machen.

**Abenteuerbuch → Sternenstraße** öffnet die Übersicht der vier Lichter. Nach dem Finale öffnet sich die gesamte Welt. Bezwinge zuerst die drei äußeren Prüfungen. Nach Orvyn öffnet der Spiegelkompass den Weg zum Sternenregenten. Jede Truhe gibt einmalig 80 Gold oder 12 Essenz. Die ersten drei Lichter geben je 10 % Reisetempo auf Straßen, das Finale erhöht den Gesamtbonus auf 50 %. Der Bonus pausiert im Kampf. Bei einem Rückzug über 28 m, einer Niederlage oder einem Neustart beginnt der aktuelle Versuch neu.

„Zeit für mich“ bringt deiner Figur Quellwasser. „Kochen“ bringt Reisebrot. Dein eigenes Essen und Trinken wird weder gemessen noch bewertet. Nur die zurückgelegte Strecke und das Klima wirken auf die Vorräte der Figur. Tippe auf die Vorratsanzeige, um auch ohne Eintrag kostenlos zu rasten.

## Steuerung im Abenteuer

| Taste | Aktion |
|---|---|
| WASD, Pfeile oder Bildschirm-Joystick | Bewegen |
| Umschalt halten | Laufen beschleunigen |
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

