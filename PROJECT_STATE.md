# LIFEQUEST · AETHERIA 3.2.0

Ausgangspunkt war INFINITY 99555cc. Die Welt startet in Greenhaven. Die alte Heimatwelt und der Baumodus sind aus dem aktiven Spiel entfernt. Gespeicherte Bau- und Einrichtungsdaten bleiben im Export erhalten. Das Reisejournal zeigt markierte Erinnerungen in einer Galerie.

## Wildherz
Save 5 ergänzt optional wildheart und oldTrail. Die Browserprüfung tests/wildheart.mjs deckt Feldfang, Laden und Staffelstart ab. tests/continent-play.test.js verwendet für zwölf Staffeln und acht Fernfeuer gezielt hohe Testwerte. Langzeitbalance und echte Mobilgeräte bleiben offen.

## Ein Kontinent

Die Außenwelt bleibt beim Laufen eine einzige Szene. Greenhaven ist Ausgangspunkt, Silver Coast liegt im Osten, Stormpeak im Norden und Eldoria im Nordosten. Dungeons betreten und verlassen eigene Szenen. Die Reihenfolge der Hauptgeschichte gilt für die Aufträge und Tore. Bis Orvyn bleiben die Wege auf offene Kapitel begrenzt. Ein gesperrtes früheres Lager ist nach dem Finale über die Karte erreichbar. Nach Auron sind Expeditionen weiterhin möglich. Nach Orvyn und drei freiwilligen Prüfungen kann die Sternenstraße abgeschlossen werden.

Format 5 übernimmt alte Kapitelkoordinaten, legt eine Sicherung vor der Migration an und speichert Weltposition, Ortsbesuche, Kartenziel, Prüfungen und Truhenentscheidungen. Risiken sind insbesondere der Wechsel zwischen Browserprofilen und das Löschen des Website-Speichers.

## Spielbarer Umfang

- 23 Landschaftstypen, sechs zusätzliche Geländepfade, vier große Orte, vier Hauptakte und vier Dungeons. Prozedurale Gebiete können sich wiederholen.
- 31 verbündbare Arten einschließlich Sylvar und drei zusätzliche Wächterarten. Vier Sternenprüfungen einschließlich einer Doppelbegegnung. Feste Belohnungswahl ohne Kauf oder Zufallsziehung.
- 840 katalogisierte Aufgaben, 33 Kategorien, 32 Vorlagen für Dauerquests. Nur die Figur hat Vorratswerte. Der Hauptpfad hat eine vollständig im Spiel erreichbare Alternative.
- Abgeschlossene Schritte und Einschränkungen stehen in [Testbericht](docs/TEST_REPORT.md) und [Fortsetzung](NEXT_ACTION.md).

## Modulare Real-Life-Abenteuer

Die ursprünglichen 24 AETHERIA-Quests und die fünf Real-Life-Atlas-Pakete mit weiteren 200 Aufgaben sind im gemeinsamen Katalog registriert. Bestehende IDs und Reihenfolge bleiben erhalten. Die Atlas-Pakete verwenden erzählerische Regionsbezüge; diese sind kein Nachweis zusätzlicher spielbarer 3D-Orte. Der aktuelle CI-Stand ist im zugehörigen Integrations-PR einzusehen. Die übrigen Umfangszahlen und der vollständige Spielablauf sind separat mit den inzwischen integrierten Erweiterungen abzugleichen.
