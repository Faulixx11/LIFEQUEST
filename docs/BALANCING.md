# Fortschritt und Wirtschaft

Die Schwellen bis Stufe 100 bleiben erhalten. Die Kurve steigt bis Stufe 150 weiter. Der Ostweg belohnt den ersten Sieg über Sylvar mit 25 XP und vier Essenz. Die folgende Simulation aus INFINITY enthält die neuen Belohnungen noch nicht.

Stufe 1 beginnt bei 0 XP. Für einen Schritt von Stufe L bis zur nächsten Stufe gilt bis L = 99 die Formel `65 + floor(70 × (L − 1) / 98)`. Ab Stufe 100 bleiben die verdienten XP erhalten. Die kumulierten Schwellen unterschreiten oder erreichen die frühere lineare Kurve, sodass beim Update kein Charakter eine Stufe verliert. Bereichsfähigkeiten behalten ihre eigenen 100-XP-Schritte.

Für den Waldschlüssel zählen drei belohnte Erlebnisse mit Kreativanteil oder fünf beliebige. An Küste und Berg gibt es nach dem Gespräch alternativ zwei Wegzeichen oder sechs bzw. neun Erlebnisse insgesamt. Ein regulärer Abschluss gibt fünf Essenz, zehn Schatzpunkte, Erz und Faden sowie thematische Materialien. Für Pulsschlag genügen acht Essenz, zwei Erz und ein Faden. Die Truhen bieten feste Optionen. Ein bereits vorhandenes Ausrüstungsteil lässt sich bei der Auswahl in Essenz umwandeln.

## Simulation

`tests/infinity.test.js` bucht an 30 getrennten Tagen je eine Vorlage. Für den Vergleich werden 215 virtuelle XP angesetzt, 50 für Elyr, zweimal 60 für die späteren Bosse, dreimal zehn für Schreine und dreimal fünf für neue Kreaturen. Der Vergleich setzt diese Erkundungserfolge voraus.

| Profil | Reale XP | Anteil an Gesamt-XP |
|---|---:|---:|
| Lernen | 750 | 78 % |
| Kreatives Werk | 1.350 | 86 % |
| Schultag | 3.000 | 93 % |

Die Profile dienen als Rechenbeispiele. Einmalige virtuelle Prämien führen langfristig zu einem steigenden Anteil realer XP. Die Zielgröße 80 % ist eine Designhypothese. Die Werte hängen insbesondere von der Wahl der Aktivität und frei konfigurierbaren Punkten ab.
