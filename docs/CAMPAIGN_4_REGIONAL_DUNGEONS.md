# CAMPAIGN #22 – unterschiedliche Dungeon-Grundrisse (C4)

Silver Coast: tatsächlich unterbrochener Innenhof mit abgesenktem Gezeitenbecken, zwei Umgehungen, Seitenarchiv, geradem Schleusengang und großzügiger oktogonaler Hüterhalle. Animierte Wasserzeichen, Muschelbögen und maritime Beleuchtung. Stormpeak: schmaler Ankunftssteg, verzweigter Siegelhof, Seitenarchiv und abknickende Westbrücke nach dem Siegel-Tor. Leuchtende Wegmarkierungen, Wolken unter den Stegen, Leitertürme und schwebende Ringe. Keine bloßen Farbvarianten. Waldtempel und Eldoria-Spiegelarchiv bleiben unverändert.

Die sichtbare Bodenfläche wird aus exakt demselben Raster wie map.inside erzeugt. Bestehende field.js-Interaktionspositionen, Höhenvertrag, Kollisionssignatur und Gate-Linie z=2 bleiben erhalten. Keine neuen Gegner, Rätsel-/Belohnungsregeln, Save-Felder oder zentrale Registrierung. Architektur und Leuchtstreifen sind instanziert. Die neue Funktion wird für die beiden bereits spielbaren Kapitel über temple.js aufgerufen. Legacy-Tempelcode bleibt als unveränderter Fallback erhalten.

Tests: unterschiedliche Topologie; Erreichbarkeit mit echter map.inside-/block-Logik (alle vorhandenen Siegel, Rückweg, Gegner, Schatz, Tor und Hüter); Tor geschlossen/offen, 6,5-m-Hüterkreis, deterministische Low-/High-Qualität, endliche Instanzmatrizen und begrenzte Mesh-Anzahl. Die diskrete Pfadsuche ist kein Browser-Spieldurchlauf; GPU-Bildzeiten, Kamera-/Touch-Steuerung und optische Abnahme müssen noch praktisch geprüft werden.

Nächste C4-Etappe nach Integration: eigenständige Rätselinteraktionen im 3D-Raum mit field.js/INTEGRATION abstimmen und Browserlauf beider Dungeons dokumentieren. C1: Orvyn und zentrale Eldoria-Registrierung bleiben separat.
