import {questPackRows} from './content/quest-packs/index.js'

// Je Zeile: Minuten und Merkmale | Titel | Aufgabe | Abschluss | Material | Voraussetzung.
// i/o/b: drinnen/draußen/beides, g: gemeinsam, $: Kosten, !: Challenge, +: viel Bewegung,
// L/F: Lernen/Freizeit, R/N/A/K: ruhig/neugierig/aktiv/kreativ, W/E: Woche/Langzeit.
export const categories = []
export const quests = []
// Stable identifiers are independent of their position in the catalogue.
const expeditions = [
 ['charter','Politik',30,'Die Republik der wandernden Inseln','Zwei Inseln wechseln jährlich ihren Platz. Schreibe eine Verfassung, die Wahlrecht, gemeinsame Vorräte und die friedliche Änderung einer Regel klärt.','Drei Verfassungsartikel und ein Streitfall'],
 ['stairs','Musik',10,'Treppe zum Mond','Summe eine aufsteigende Tonfolge. Lass die letzte Stufe aus und erfinde eine Antwort, die die Lücke schließt.','Ein musikalisches Frage-Antwort-Paar',''],
 ['memory','Lernen',15,'Das verschwundene Wort','Präge dir sechs beliebige Wörter ein. Schreibe aus dem Gedächtnis, welche geblieben sind. Probiere es mit sechs neuen Wörtern in einer Geschichte. Erkläre, weshalb ein Versuch kein Beweis ist.','Zwei Listen und eine Vermutung'],
 ['archive','Geschichte',35,'Post aus einer alten Stadt','Wähle eine Stadt der Antike im Geschichtsbuch. Schreibe einen Brief aus ihrem Alltag. Unterstreiche belegte Details und markiere, was du erfunden hast.','Ein Quellenbrief mit Legende','Geschichtsbuch, Papier, Stift'],
 ['traces','Fotografie',20,'Das Porträt ohne Gesicht','Stelle drei eigene Dinge so zusammen, dass sie von einem Hobby erzählen. Skizziere Nahaufnahme, Übersicht und ein überraschendes Detail.','Eine dreiteilige Bildgeschichte'],
 ['index','Programmierung',45,'Ein Suchwerkzeug für das Archiv','Entwickle lokal eine kleine Suche für fünf erfundene Buchtitel. Prüfe leere Eingabe, Großschreibung und fehlende Treffer.','Eine funktionierende Suche mit drei Tests','Computer und Editor'],
 ['braid','Handwerk',15,'Die geflochtene Spur','Lege drei Papierstreifen nebeneinander und führe abwechselnd den linken und den rechten über die Mitte. Skizziere die ersten Schritte.','Eine Flechtprobe mit Anleitung','Papierstreifen, Stift'],
 ['shade','Natur',5,'Farben am Fenster','Betrachte von einem vertrauten Platz aus eine Pflanze. Suche drei Farbnuancen und gib jeder einen eigenen Namen.','Eine kleine Farbpalette in Worten',''],
 ['breath','Erholung',5,'Mein Pausenort','Wähle eine bequeme Haltung und bemerke, was den Ort angenehm macht. Überlege, was du bei der nächsten Pause wiederhaben möchtest.','Ein persönlicher Pausenwunsch',''],
 ['echoes','Kommunikation',10,'Echo im Hafen','Erzählt einander mit einer vertrauten Person von einer Lieblingsgeschichte. Gebt in eigenen Worten wieder, was dem Gegenüber gefallen hat, und fragt nach.','Zwei bestätigte Zusammenfassungen','',true],
 ['fusion','Kochen',25,'Reise zweier Teigtaschen','Vergleiche in einem Kochbuch gefüllte Teigtaschen aus zwei Ländern. Skizziere die Faltweise und stelle die Füllungen gegenüber.','Zwei beschriftete Rezeptskizzen','Kochbuch, Papier, Stift'],
 ['voices','Literatur',20,'Das Gericht der Jahreszeiten','Erfinde einen Streit zwischen Winter und Frühling. Erzähle ihn in vier Sätzen aus Sicht eines Schneeglöckchens.','Eine kurze Fabel mit Urteil',''],
 ['clock','Strategie und Logik',20,'Drei Züge bis zum Fest','Zeichne drei Bahnlinien mit gemeinsamem Umstieg. Lege Abfahrten so fest, dass zwei Anschlüsse passen. Was ändert sich bei fünf Minuten Verspätung?','Ein Fahrplan mit Ersatzverbindung'],
 ['sign','Sprachen',15,'Willkommen in der Werkstatt','Entwirf in einer Sprache deiner Wahl drei Schilder für erfundene Werkstatträume. Ergänze eindeutige Piktogramme.','Ein kleines Wegeleitsystem'],
 ['riddle','Spaß',10,'Ein Rätsel aus Geräuschen','Ahmt abwechselnd mit einer vertrauten Person leise ein Alltagsgeräusch nach. Gebt jeweils einen Hinweis, falls das Rätsel schwer ist.','Zwei gelöste Klangrätsel','',true],
 ['pocket','Organisation',5,'Der erste freie Moment','Wähle ein freiwilliges Vorhaben. Überlege, welche Gelegenheit in deiner Woche dazu passt und welchen kleinen Anfang du dann machen möchtest.','Ein konkreter Satz mit Wenn und Dann',''],
 ['atlas','Kreativität',50,'Die Insel hinter dem Nebel','Zeichne die Küste eines erfundenen Königreichs. Trage Gebirge, Wasser und drei Siedlungen ein. Entwirf ein Wappen, das eine Ortsgeschichte verrät.','Karte, Legende und Wappen'],
 ['ridge','Kreativität',35,'Berge im Gegenlicht','Zeichne dieselbe Bergkette in drei Ebenen. Lass ferne Gipfel heller und unschärfer werden. Lege zuletzt eine Lichtseite fest.','Eine Landschaft mit erkennbarer Tiefe'],
 ['poster','Kreativität',25,'Kino ohne Kamera','Erfinde einen Film. Entwirf sein Plakat mit einer Silhouette, zwei Farben und einer Zeile, die neugierig macht.','Ein eigenständiges Plakat'],
 ['panels','Kreativität',75,'Vier Seiten bis zum Morgen','Erfinde eine Figur, die vor Sonnenaufgang etwas finden muss. Widme je eine Seite der Suche, dem Irrtum, der Wendung und der Heimkehr.','Vier Comicseiten, Strichfiguren genügen'],
 ['harbor','Handwerk',30,'Der Hafen aus einem Blatt','Falte eine freie Papierform zu einer Hafenhalle. Prüfe, wie sie ohne Klebstoff stehen kann, und zeichne die Faltfolge auf.','Ein selbst stehendes Modell und eine Anleitung'],
 ['harvest','Kochen',25,'Burgerbaukasten','Entwirf einen veganen Burger aus Zutaten, die du kennst. Wähle etwas Herzhaftes, etwas Knackiges und eine Sauce. Plane eine Alternative bei Unverträglichkeiten.','Eine Rezeptkarte mit Mengen und Ersatzidee'],
 ['spice','Kochen',15,'Das Duftarchiv','Lies die Beschreibungen dreier Gewürze auf Verpackungen oder in einem Kochbuch. Entwickle eine Kombination und erkläre, zu welchem Gericht sie passt.','Ein beschriftetes Gewürzprofil','Gewürzetiketten oder Kochbuch'],
 ['recipe','Kochen',40,'Die Küche von morgen','Schreibe ein Lieblingsrezept auf. Plane eine zweite Version mit verfügbaren Zutaten und markiere, wo du Hilfe brauchst.','Zwei Varianten mit sicheren Arbeitsschritten'],
 ['route','Entdeckung',20,'Ein Weg mit anderen Augen','Zeichne aus der Erinnerung einen vertrauten Weg. Wo könnte jemand mit Rollstuhl eine Pause machen oder eine Stufe umgehen? Markiere offene Fragen.','Ein Plan mit zwei konkreten Beobachtungen'],
 ['museum','Kultur',25,'Ausstellung im Schuhkarton','Kuratiere drei eigene Alltagsdinge zu einem Thema. Schreibe zu jedem eine kurze Museumsbeschriftung und überlege eine Reihenfolge.','Eine Mini-Ausstellung','Drei eigene Gegenstände'],
 ['argument','Politik',30,'Rat der Inseln','Ein Dorf hat Platz für eine Bibliothek oder einen Park. Beschreibe zwei Perspektiven fair. Formuliere einen Kompromiss und eine Frage, die vor der Entscheidung zu klären ist.','Eine begründete Ratsvorlage'],
 ['source','Geschichte',35,'Zwei Blicke auf ein Ereignis','Lies zwei unterschiedliche Darstellungen desselben Ereignisses. Notiere Urheber, Datum und Zielgruppe. Wo stimmen sie überein und was bleibt unklar?','Quellenvergleich mit offener Frage','Zwei Darstellungen'],
 ['seed','Naturwissenschaften',15,'Experiment auf dem Papier','Entwirf einen Vergleich zum Keimen von Samen. Ändere nur eine Bedingung, halte die übrigen gleich und skizziere eine leere Messtabelle.','Versuchsplan mit überprüfbarer Vorhersage'],
 ['light','Fotografie',25,'Ein Gegenstand, drei Stimmungen','Fotografiere einen eigenen Gegenstand vor einem neutralen Hintergrund in drei Lichtstimmungen. Alternativ skizziere die Schatten.','Drei Bilder mit kurzen Titeln'],
 ['score','Musik',15,'Namis Rückkehr','Erfinde ein Motiv mit vier Tönen oder Silben. Verändere den Rhythmus für die Heimfahrt. Summen, Klopfen oder Notieren genügt.','Ein Motiv in zwei Fassungen',''],
 ['quiet','Erholung',5,'Ein stiller Aussichtspunkt','Wähle einen angenehmen Platz. Nimm eine Farbe oder ein Geräusch wahr und bleib so kurz oder lange du möchtest.','Ein selbst gewählter Ruhemoment',''],
 ['tales','Literatur',30,'Der unzuverlässige Leuchtturm','Erzähle in zwei kurzen Briefen von derselben stürmischen Nacht, einmal vom Meer und einmal vom Land. Verstecke einen Widerspruch.','Zwei Briefe und eine mögliche Auflösung'],
 ['trade','Sprachen',20,'Ankunft im Hafen','Schreibe in einer Sprache deiner Wahl einen Dialog über Ankunft und Wegsuche. Markiere drei Wendungen, die du wiederverwenden möchtest.','Ein Dialog mit sechs Zeilen'],
 ['rules','Brettspiele',45,'Alle ins letzte Boot','Zeichne eine Insel mit sechs Feldern. Entwickle ein kooperatives Spiel, in dem alle Spielfiguren das Boot erreichen. Teste zwei Züge und ändere eine unklare Regel.','Spielplan und kurze Spielregeln'],
 ['logic','Programmierung',25,'Der Routenplaner','Entwirf auf Papier eine Folge von Wenn-dann-Regeln, die je nach Wetter und Zeit einen Ausflug wählt. Teste widersprüchliche Eingaben.','Entscheidungsbaum mit drei Testfällen'],
 ['sound','Natur',10,'Die Klangkarte','Lausche von einem ruhigen Ort aus. Ordne wahrgenommene Geräusche räumlich an oder stelle dir ihre Richtungen vor. Alternativ wähle sichtbare Bewegungen.','Eine gedankliche oder gezeichnete Karte',''],
 ['letter','Freundschaften',10,'Eine geteilte Erinnerung','Formuliere eine kurze Nachricht zu einem schönen gemeinsamen Moment. Entscheide selbst, ob du sie weitergeben möchtest.','Ein Entwurf in deinen eigenen Worten',''],
 ['plan','Organisation',15,'Wenn der Plan sich ändert','Wähle ein freiwilliges Vorhaben. Verbinde seinen ersten Schritt mit einem Ort und einer Gelegenheit. Erfinde eine ruhigere Alternative.','Ein Wenn-dann-Plan mit Ausweichmöglichkeit'],
 ['design','Praktische Fähigkeiten',30,'Eine Anleitung ohne Worte','Wähle eine bekannte Alltagshandlung, etwa Papier falten. Zeichne sie als Folge aus Symbolen. Prüfe am nächsten Versuch, ob ein Schritt fehlt.','Eine nachvollziehbare Bildanleitung']
]

function addExpeditions(){
 for(const [id,cat,min,title,desc,goal,materials='Papier, Stift',social=false] of [...expeditions,...questPackRows]){
  const reference=quests.find(q=>q.cat===cat)
  const challenge=min>=35
  const creative=['Kreativität','Musik','Handwerk','Fotografie','Brettspiele'].includes(cat)
  quests.push({
   id:'infinity-'+id,title,desc,goal,materials,cat,min,building:reference.building,
   place:id==='index'?'in':'both',cost:false,social,energy:min>=35?2:1,level:challenge?3:min>=20?2:1,
   kind:reference.kind,mood:creative?'kreativ':cat==='Erholung'?'ruhig':'neugierig',
   challenge,type:challenge?'Weekly':creative?'Creative':reference.kind==='Lernen'?'Learning':'Daily',
   repeat:challenge?'weekly':true,requires:'',season:'',contentVersion:1
  })
 }
}
const moods = { R:'ruhig', N:'neugierig', A:'aktiv', K:'kreativ' }
const environments = { i:'in', o:'out', b:'both' }

function section(cat, building, defaults, entries) {
  const sectionId = categories.push(cat)
  entries.trim().split(/\r?\n/).forEach((line, index) => {
    const [meta,title,desc,goal,materials='',need=''] = line.trim().split('|')
    const min = parseInt(meta, 10)
    const mark = meta + defaults
    const challenge = mark.includes('!')
    const place = environments[mark.match(/[ibo]/)[0]]
    const social = mark.includes('g')
    const mood = moods[mark.match(/[RNAK]/)[0]]
    const kind = mark.match(/[LF]/)[0] === 'L' ? 'Lernen' : 'Freizeit'
    const level = mark.includes('E') || (challenge && min >= 30) ? 3 : challenge || min >= 25 ? 2 : 1
    const energy = mark.includes('+') ? 3 : mood === 'aktiv' || social && min >= 20 || min >= 60 ? 2 : 1
    const requires = [need, social && 'Eine vertraute Person, die mitmachen möchte',
      place === 'out' && 'Ein sicherer, erlaubter Ort bei Tageslicht'].filter(Boolean).join(' · ')
    const type = mark.includes('E') ? 'Epic' : mark.includes('W') ? 'Weekly' :
      mark.includes('S') ? 'Story' : social ? 'Social' : min <= 5 ? 'Mini' :
      mood === 'ruhig' && kind === 'Freizeit' ? 'Rest' : mood === 'kreativ' ? 'Creative' :
      kind === 'Lernen' ? 'Learning' : place === 'out' ? 'Exploration' : 'Daily'
    quests.push({
      id:'q' + sectionId + '-' + (index + 1), title, desc, cat, min, level, energy, place, social,
      kind, building, challenge, repeat:true, materials, goal, cost:mark.includes('$'), mood, requires,
      type,
      season:mark.match(/[fhsv]/)?.[0] || ''
    })
  })
}

section('Schule',1,'iLN',`
10|Drei Rechenwege|Löse drei Aufgaben und prüfe eine durch die Gegenrechnung.|Drei Lösungen und eine Probe|Mathebuch, Stift
5|Morgen im Blick|Vergleiche den Stundenplan mit dem Inhalt deiner Tasche.|Die Tasche ist gepackt|Stundenplan
15|Textdetektiv|Markiere in einem Sachtext These, Argument und Beispiel in drei Farben.|Drei markierte Stellen|Text, Farbstifte
10|Fragezeichen|Formuliere zu einem unklaren Unterrichtsthema zwei konkrete Rückfragen.|Zwei notierte Fragen|Heft
15K|Geschichte als Zeitstrahl|Ordne fünf Ereignisse einer Epoche und verknüpfe Ursache und Folge.|Ein beschrifteter Zeitstrahl|Geschichtsbuch, Papier
20g|Probevortrag|Halte einen Kurzvortrag vor jemandem, den du kennst. Bitte um eine Rückfrage.|Eine Frage beantwortet|Vortragsnotizen
5|Abgabetermin|Prüfe, wann die nächste Abgabe ansteht, und plane den ersten Schritt ein.|Ein Starttermin steht|Aufgabenheft
15|Fehlerforscher|Sieh dir eine korrigierte Arbeit an und löse eine schwierige Stelle neu.|Eine verbesserte Lösung|Alte Arbeit
10|Quellencheck|Suche in einer Quelle nach Autor, Datum und Anlass. Was bleibt offen?|Eine Einschätzung der Quelle|Zeitung oder Schulbuch
20K|Kartenkunde|Skizziere einen Kontinent und trage drei Flüsse und zwei Gebirge ein.|Eine beschriftete Karte|Atlas, Papier
10|Einheitenwechsel|Rechne die Maße von drei Dingen in eine jeweils andere Einheit um.|Drei umgerechnete Maße|Lineal
25|Bücherstimme|Lies ein Kapitel und notiere, was die Hauptfigur am meisten will.|Ein Satz zum Motiv|Schullektüre
15K|Zelle im Modell|Stelle eine Pflanzenzelle mit Schulsachen dar. Erkläre die Funktion von drei Teilen.|Drei zugeordnete Funktionen|Stifte, Radierer, Lehrbuch
10|Diagramm lesen|Suche den höchsten und niedrigsten Wert in einer Grafik. Erkläre den Unterschied.|Ein Vergleich mit Einheit|Schulbuch
15g|Argument und Gegenrede|Sammelt zu längeren Schulpausen Gründe dafür und dagegen. Tauscht die Rollen.|Beide Seiten vertreten
5R|Tafelbild retten|Ergänze bei einer Mitschrift Datum, Thema und fehlende Überschriften.|Eine lesbare Mitschrift|Heft
20|Vom Text zur Formel|Übersetze eine Sachaufgabe erst in eine Skizze, dann in eine Gleichung.|Eine Gleichung mit Skizze|Mathebuch, Papier
15|Versuchsprotokoll|Fasse einen Versuch aus dem Unterricht in Frage, Beobachtung und Ergebnis zusammen.|Drei Abschnitte im Heft|Unterrichtsnotizen
10|Satzbaukasten|Stelle denselben Satz dreimal um. Wie verändert sich die Betonung?|Drei Satzvarianten|Papier, Stift
30!|Probeklausur|Stelle vier typische Prüfungsfragen zusammen. Bearbeite sie in Ruhe und vergleiche mit deinen Notizen.|Vier Antworten geprüft|Unterlagen
25!K|Ein Thema auf einer Seite|Verdichte ein Kapitel zu einer Lernübersicht mit einem eigenen Beispiel und einer Skizze.|Eine Lernseite|Heft, Stifte
45!g|Schülerredaktion|Schreibt zu zweit einen Bericht über ein Schulereignis ohne Namen und lest gegenseitig Korrektur.|Ein überarbeiteter Bericht|Papier, Stifte
60!W|Referat in Etappen|Verteile Recherche, Gliederung und einen Probedurchlauf auf drei Tage.|Ein geprobtes Referat|Quellen, Notizen
30!|Die Stadt auf der Brücke|Plane auf kariertem Papier ein Brückenviertel mit Wohnungen, einem Markt und kurzen Wegen für alle. Wähle einen Maßstab, damit es auf ein Blatt passt.|Ein begehbarer Stadtplan mit Legende|Stift, kariertes Papier
`)

section('Lernen',1,'bLN',`
5|Aus dem Kopf|Schließe nach einer Seite das Buch. Nenne drei Dinge, die hängen geblieben sind.|Drei Erinnerungen|Buch
10|Warum eigentlich?|Stelle zu einer Beobachtung dreimal hintereinander eine Warum-Frage.|Eine Kette aus drei Fragen
15K|Gedankenbaum|Zeichne zu einem Lieblingsthema drei Äste mit je zwei Beispielen.|Eine verzweigte Übersicht|Papier, Stift
10|Karteikartenstart|Schreibe fünf klare Fragen auf Karten und die Antworten auf die Rückseite.|Fünf Lernkarten|Karten, Stift
15g|Erklärpause|Erkläre jemandem einen Begriff ohne Fachwörter. Frag, was verständlich war.|Eine Erklärung mit Rückmeldung
5|Der erste Schritt|Zerlege eine große Lernaufgabe so weit, dass du sofort einen Teil erledigen kannst.|Ein Teil erledigt
20i|Inhaltsverzeichnis als Kompass|Suche die Antwort auf eine Frage nur mit Inhaltsverzeichnis und Register.|Eine Fundstelle mit Seitenzahl|Sachbuch
10K|Merkbild|Verbinde fünf neue Begriffe zu einer ungewöhnlichen Bildgeschichte.|Eine Geschichte aus fünf Begriffen
15|Vergleichsbrille|Stelle zwei ähnliche Begriffe in einer Tabelle mit Gemeinsamkeiten und Unterschieden gegenüber.|Eine ausgefüllte Tabelle|Papier, Stift
20R|Fokusinsel|Wähle eine Sache zum Üben. Lege Ablenkungen beiseite und gönn dir danach eine Pause.|Eine ungestörte Übungsphase
10|Gegenbeispiel|Nimm eine Regel mit dem Wort „immer“ und suche einen Fall, in dem sie scheitert.|Eine geprüfte Regel
15|Schätzen lernen|Schätze die Seitenzahl von drei Büchern. Vergleiche deine Schätzungen mit den echten Zahlen.|Drei Vergleiche|Drei Bücher
10|Drei Überschriften|Gib demselben Text eine sachliche, eine fragende und eine lustige Überschrift.|Drei Überschriften|Kurzer Text
15g|Wissenstausch|Zeigt euch gegenseitig einen kleinen Trick, etwa eine Papierfalttechnik. Probiert ihn aus.|Beide haben etwas ausprobiert
10|Begriffe sortieren|Sortiere zehn Fachbegriffe nach selbst gewählten Regeln. Benenne die Gruppen.|Zehn sortierte Begriffe|Notizzettel
5|Standort bestimmen|Teile ein Thema in „kann ich“, „unsicher“ und „noch offen“ auf.|Eine Lernlücke gefunden
15|Kopfkino|Lies eine Anleitung. Spiele die Schritte in Gedanken durch und prüfe die Reihenfolge.|Eine überprüfte Schrittfolge|Anleitung
10oA|Lernweg|Verknüpfe auf einem vertrauten Weg vier Stationen mit vier Lernbegriffen.|Vier gedankliche Anker
20|Selbsttest im Mix|Wechsle zwischen zwei Aufgabentypen und erkläre, woran du den passenden Lösungsweg erkennst.|Zwei Lösungswege unterschieden|Übungsaufgaben
25!|Doppelte Quelle|Lies zwei Darstellungen desselben Themas. Trenne gemeinsame Fakten von Meinungen.|Zwei Fakten und eine Bewertung|Zwei Texte
30!K|Anleitung ohne Worte|Zeichne einen alltäglichen Ablauf nur mit Bildern und Pfeilen. Folge der Zeichnung zur Probe.|Eine getestete Bildanleitung|Papier, Stift
45!W|Wiedersehen mit Wissen|Teste deine Lernkarten heute, morgen und in drei Tagen. Markiere schwierige Karten.|Drei kurze Durchgänge|Lernkarten
30!g|Lernspiel erfinden|Entwerft ein Spiel mit Fragen zu eurem Hobby. Spielt eine Runde und passt eine Regel an.|Ein getestetes Lernspiel|Karten, Stifte
90!E|Ein eigener Minikurs|Plane drei kleine Lektionen zu einer Fähigkeit, die du beherrschst. Baue eine Übung und eine Lösung ein.|Drei fertige Lektionen|Notizbuch
`)

section('Allgemeinwissen',2,'bLN',`
15|Unbekanntes Land|Schlage ein neues Land nach. Finde Hauptstadt, Landschaft und eine dort gesprochene Sprache.|Drei Entdeckungen|Atlas oder Lexikon
10|Vom Korn zum Brot|Ordne die Arbeitsschritte zwischen Getreidefeld und Frühstückstisch.|Eine geordnete Kette
10o|Wolkenblick|Vergleiche die Formen der Wolken mit einem Naturführer. Schau dabei von der Sonne weg.|Eine Wolkenform verglichen|Naturführer
15|Sonnensystem|Suche die Reihenfolge der Planeten und baue dir eine Eselsbrücke.|Ein eigener Merksatz|Sachbuch
10|Spuren der Antike|Finde im Geschichtsbuch eine Erfindung, die du heute noch nutzt.|Ein Beispiel aus dem Alltag|Geschichtsbuch
10|Eine Münze erzählt|Betrachte beide Seiten einer Münze. Welche Zeichen, Zahlen und Motive erkennst du?|Drei Details entdeckt|Münze
10|Wasser auf Reisen|Erkläre den Weg eines Wassertropfens von der Pfütze zur Wolke und zurück.|Ein beschriebener Kreislauf
15|Zeitzonen|Wähle zwei Städte auf einer Zeitzonenkarte. Vergleiche ihre angegebenen Uhrzeiten für denselben Moment.|Ein Zeitunterschied|Zeitzonenkarte
15K|Nahrungskette|Zeichne ein kleines Nahrungsnetz für Tiere und Pflanzen eines Waldes.|Vier verbundene Lebewesen|Naturbuch, Papier
5|Stoffkunde|Suche auf drei Kleidungsetiketten nach unterschiedlichen Fasern.|Drei Etiketten gelesen|Kleidung
15|Wer entscheidet?|Lies in einem Politikbuch, welche Aufgaben eine Gemeinde hat. Finde ein Beispiel aus deiner Umgebung.|Eine kommunale Aufgabe|Politikbuch
10|Licht und Schatten|Bewege eine Figur zwischen Leselampe und Wand. Wann wird ihr Schatten größer?|Eine Beobachtung erklärt|LED-Lampe, Figur
10|Alphabet der Zeichen|Suche fünf Piktogramme auf Verpackungen und kläre ihre Bedeutung mit der Legende.|Fünf Symbole entschlüsselt|Verpackungen
15|Tiere mit Tricks|Vergleiche, wie zwei Tierarten die kalte Jahreszeit überstehen.|Zwei Strategien|Tierlexikon
10|Blick ins Impressum|Finde heraus, wer ein Buch geschrieben, gestaltet und veröffentlicht hat.|Drei Rollen erkannt|Buch
15|Rohstoffreise|Untersuche bei einem Alltagsgegenstand, aus welchen Materialien seine Teile bestehen.|Eine kleine Materialliste|Alltagsgegenstand
15|Zahlensysteme|Entziffere eine römische Jahreszahl und schreibe ein anderes Jahr selbst in römischen Ziffern.|Zwei Umwandlungen|Nachschlagewerk
10|Klang im Raum|Vergleiche leises Klatschen in zwei unterschiedlich eingerichteten Zimmern. Wo klingt es länger nach?|Zwei Höreindrücke
15gF|Quizduell|Denkt euch abwechselnd Fragen aus euren Lieblingsthemen aus. Verratet auch die Antworten.|Sechs gespielte Fragen
30!K|Erdschichten|Skizziere einen Schnitt durch die Erde. Notiere für jede Schicht eine Eigenschaft.|Ein beschriftetes Modell|Lexikon, Stifte
30!|Flussreise|Verfolge einen Fluss von der Quelle zur Mündung und markiere drei Städte an seinem Lauf.|Eine Route mit drei Stationen|Atlas, Papier
20!|Brückenvergleich|Teste mit denselben Büchern als Stützen, ob glattes oder gefaltetes Papier mehr Büroklammern trägt.|Zwei Bauformen verglichen|Papier, Bücher, Büroklammern
45!g|Museum der Erfindungen|Wählt drei Erfindungen. Stellt euch vor, wie ein Alltag ohne sie aussähe, und spielt eine Szene.|Eine Szene mit drei Veränderungen|Sachbuch
60!W|Mondtagebuch|Skizziere den sichtbaren Mond an drei verschiedenen Tagen von zu Hause aus. Vergleiche seine Form.|Drei datierte Skizzen|Papier, Stift|Sicht auf den Mond
`)

// Zeit, Schwierigkeit und Energie sind Obergrenzen. Vorlieben beeinflussen
// die Reihenfolge. Bereits ausgeschlossene Aufgaben bleiben ausgeschlossen.
function norm(value) {
  return String(value || '').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
}
function words(value) {
  return [...new Set(norm(value).split(/[^a-z0-9]+/).filter(w => w.length >= 3 &&
    !['ich','mir','und','mit','die','das','der','mehr','mochte','will','einen','eine','fur','mein'].includes(w)))]
}
const feedbackLabels = {
  fun:'Hat Spaß gemacht', repeat:'Gerne wieder', long:'Zu aufwendig',
  easy:'Zu einfach', skip:'Kein Interesse', later:'Zurzeit unmöglich'
}
export function feedbackButtons(q, {s,btn,row,go,save}) {
  if (!quests.includes(q)) return ''
  const data = s.rpg.feedback
  const label = feedbackLabels[data[q.id]]
  return '<details><summary>Ideen anpassen'+(label?' · '+label:'')+'</summary>'+
    '<small>„Kein Interesse“ und „Zurzeit unmöglich“ blenden Vorschläge aus. Du kannst im Questbuch erneut wählen.</small>'+
    row(...Object.entries(feedbackLabels).map(([id,title])=>btn(title,()=>{
      if(data[q.id]===id)delete data[q.id]
      else data[q.id]=id
      save()
      go('detail',q.id,true)
    },data[q.id]===id?'':'soft')))+
    '<small>Zum Zurücksetzen die gewählte Bewertung noch einmal antippen.</small></details>'
}
export function suggest(list, filters={}, history=[], favorites=[], blocked=[]) {
  const f = filters
  const items=value=>norm(value).split(/[,;+]|\bund\b/).map(x=>x.trim()).filter(Boolean)
  const normalizeItem=x=>x.replace(/^(stift|buntstift|bleistift)e$/,'$1').replace(/^blatt papier$/,'papier')
  const available=new Set(items(f.materials).map(normalizeItem)), avoid=words(f.avoid)
  const preferences=new Map()
  for(const item of quests){
    const vote=f.feedback?.[item.id]
    if(!vote)continue
    const strength=vote==='fun'||vote==='repeat'?2:vote==='skip'?-1:0
    preferences.set(item.cat,(preferences.get(item.cat)||0)+strength)
  }
  const mode={
    quick:q=>q.min>=5&&q.min<=15, short:q=>q.min>=15&&q.min<=30,
    standard:q=>q.min>=30&&q.min<=60, great:q=>q.min>=60&&q.min<=180,
    day:q=>q.min>=180, weekend:q=>q.type==='Weekly'||q.type==='Epic',
    cozy:q=>q.mood==='ruhig'&&q.kind==='Freizeit',
    discovery:q=>q.place==='out'||['Entdeckung','Natur','Kultur','Abenteuer'].includes(q.cat),
    creative:q=>q.mood==='kreativ',knowledge:q=>q.kind==='Lernen',
    cooking:q=>q.cat==='Kochen',social:q=>q.social,
    epic:q=>q.type==='Epic',skill:q=>['Programmierung','Praktische Fähigkeiten','Handwerk','Musik','Sprachen'].includes(q.cat),
    offline:q=>!/(bildschirm|online|computer|tablet|internet|editor|handy|digital|webseite|software|smartphone|kamera|foto|video|recherche|programmier|aufnahme|app\b)/i.test([q.cat,q.desc,q.materials,q.requires].join(' '))
  }[f.mode]
  const fav = new Set(favorites), skip = new Set(blocked), seen = new Map()
  const now = new Date(), hour = now.getHours(), season = 'vvfffssshhhv'[now.getMonth()]
  const interests = words(f.interests), goals = words(f.goals)
  for(const item of history){
    const t = Date.parse(item.date)
    seen.set(item.id, Math.max(seen.get(item.id) || 0, Number.isNaN(t) ? 0 : t))
  }
  const pool = []
  for (const q of list) {
    const vote=f.feedback?.[q.id]
    if(vote==='skip'||vote==='later')continue
    if (skip.has(q.id) || (seen.has(q.id) && q.repeat === false)) continue
    const known = seen.has(q.id) || fav.has(q.id)
    if (f.min && q.min > +f.min || f.energy && (q.energy || q.level) > +f.energy ||
      f.level && q.level > +f.level || f.place && q.place !== 'both' && f.place !== q.place ||
      f.social && !!q.social !== (f.social === 'group') || f.cat && f.cat !== q.cat ||
      f.kind && f.kind !== q.kind || f.budget === 'free' && q.cost ||
      f.novelty && known !== (f.novelty === 'known')) continue
    if(typeof mode==='function'&&!mode(q))continue
    const hay = norm([q.cat, q.title, q.desc, q.goal, q.tags, q.materials,q.requires].join(' '))
    if(avoid.some(w=>hay.includes(w)))continue
    const material=norm(q.materials)
    if(f.tools==='none'&&material)continue
    if(f.tools==='paper'&&material&&!material.split(/,| und /).every(x=>/^(papier|stifte?|bleistift|buntstifte?|blatt|blatt papier)$/i.test(x.trim())))continue
    if(available.size&&material&&!items(material).every(item=>
      item.split(/ oder |\//).some(option=>available.has(normalizeItem(option.trim())))))continue
    const hits = terms => Math.min(2, terms.filter(w=>hay.includes(w.length > 5 ? w.replace(/(en|er|es|em|e|n)$/,'') : w)).length)
    let score = Math.random() * 4 + hits(interests) * 5 + hits(goals) * 4
    score+=Math.max(-5,Math.min(5,preferences.get(q.cat)||0))
    if(vote==='repeat')score+=7
    if(vote==='long'||vote==='easy')score-=9
    if(available.size&&material)score+=6
    if (f.mood && q.mood === f.mood) score += 12
    if (fav.has(q.id)) score += 3
    if (seen.has(q.id)) score -= Math.max(0, 12 - (now - seen.get(q.id)) / 86400000)
    if (q.season) score += q.season === season ? 3 : -6
    if (hour < 7 || hour >= 19) score += q.place === 'out' ? -7 : q.mood === 'ruhig' ? 1.6 : 0
    if (hour >= 7 && hour < 9 && q.min <= 10) score += 1
    if (f.min && q.min >= +f.min * 0.45) score += 1.5
    if (!f.kind && q.kind === 'Freizeit') score += 0.7
    pool.push({q,score})
  }
  const result = []
  while (pool.length && result.length < 5) {
    let best = 0
    for (let i=1;i<pool.length;i++) if (pool[i].score > pool[best].score) best = i
    const chosen = pool.splice(best,1)[0].q
    if (result.some(item=>item.id === chosen.id)) continue
    result.push(chosen)
    for (const pick of pool) {
      if (pick.q.cat === chosen.cat) pick.score -= 3
      if (pick.q.kind === chosen.kind && !f.kind) pick.score -= 0.6
      if (pick.q.mood === chosen.mood && !f.mood) pick.score -= 0.65
    }
  }
  return result
}


section('Sprachen',1,'bLN',`
15|Bonjour|Lerne zehn französische Wörter rund ums Frühstück.|Zehn Wörter geübt|Wörterbuch
5|Zimmerreise|Erkläre einem erfundenen englischen Gast, wo er bei dir etwas zum Schreiben findet. Umschreibe Wörter, die dir fehlen.|Eine verständliche Wegbeschreibung
10|Mein Tag|Erzähle in einer Fremdsprache von gestern.|Drei Sätze
15K|Postkarte|Schreibe einen fiktiven Urlaubsgruß auf Spanisch.|Ein kurzer Gruß|Wörterbuch, Papier
10g|Im Laden|Spielt einen Einkauf in eurer Lernsprache.|Ein Dialog
5|Lautmalerei|Sprich einen fremdsprachigen Zungenbrecher langsam nach.|Ein Versuch|Sprachbuch
10|Gegensätze|Finde fünf Paare wie groß und klein auf Englisch.|Fünf Wortpaare
15|Wortfamilie|Suche zu einem Verb verwandte Nomen und Adjektive.|Eine Wortfamilie|Wörterbuch
10|Falsche Freunde|Prüfe die Bedeutung von „gift“, „chef“ und „become“.|Drei Übersetzungen|Wörterbuch
15|Sprechblasen|Übersetze einen kurzen Comic sinngemäß ins Deutsche.|Eine Szene|Fremdsprachiger Comic
10g|Wege erklären|Lotst eine Spielfigur auf Englisch durch einen gezeichneten Stadtplan.|Ein erreichtes Ziel|Papier, Figur
5|Zahlenblick|Lies fünf Jahreszahlen in deiner Lernsprache vor.|Fünf Jahreszahlen
10|Zeitmaschine|Setze einen Satz in Vergangenheit, Gegenwart und Zukunft.|Drei Zeitformen
20R|Lesefenster|Lies eine kurze Geschichte in einer Fremdsprache erst ohne Wörterbuch.|Die Handlung erfasst|Geschichte
10K|Reimpaare|Finde zu fünf deutschen Wörtern je ein Reimwort.|Fünf Paare
10|Hörspur|Höre eine kurze fremdsprachige Aufnahme zweimal. Welche Wörter erkennst du?|Drei bekannte Wörter|Sprachaufnahme
15|Nachfragen|Übe höfliche Sätze zum Nachfragen und Bitten um Wiederholung.|Zwei Wendungen|Sprachbuch
5|Grußrunde|Vergleiche Begrüßungen in drei Sprachen.|Drei Grüße
15g|Tabuwort|Umschreibt englische Wörter, ohne sie zu nennen.|Drei Rateversuche
30!K|Zweisprachiges Heft|Gestalte ein kleines Bildwörterbuch zu deinem Hobby.|Zehn beschriftete Bilder|Papier, Stifte
20!|Freie Rede|Erzähle eine Minute lang ohne Vorlage in deiner Lernsprache von einer Insel.|Ein freier Vortrag
30!g|Reisebüro|Plant in einer Fremdsprache gemeinsam einen Fantasieausflug.|Eine vereinbarte Route
45!W|Sprachtagebuch|Schreibe an drei Tagen je einen kurzen Eintrag auf Englisch.|Drei Einträge|Heft
60!E|Übersetzungsstudio|Übertrage eine eigene Geschichte in eine zweite Sprache. Überarbeite sie später.|Eine geprüfte Übersetzung|Wörterbuch, eigener Text
`)

section('Bewegung',6,'bFA',`
5|Schulterpause|Kreise die Schultern langsam in beide Richtungen.|Eine lockere Pause
10o|Kleine Runde|Geh gemütlich um den Block.|Eine Runde
10g|Spiegelspiel|Macht abwechselnd die langsamen Bewegungen des anderen nach.|Ein Rollenwechsel
5|Fußwippe|Wippe im Sitzen abwechselnd auf Fersen und Zehen.|Beide Seiten bewegt
15+|Lieblingstanz|Tanze frei zu einem Stück deiner Wahl und mach Pausen nach Lust.|Ein Tanz|Eigene Aufnahme oder Musik
10|Zielwurf|Wirf zusammengerollte Socken in einen Korb. Variiere den Abstand.|Zwei Abstände|Socken, Korb
15og|Ballrunde|Spielt euch auf einer freien Wiese einen weichen Ball zu.|Einige Pässe|Softball
5|Hände wach|Öffne und schließe die Hände und bewege jeden Finger einzeln.|Alle Finger bewegt
20o+|Lauftempo|Wechsle auf einem vertrauten Weg zwischen Gehen und lockerem Traben.|Zwei Tempi ausprobiert
10|Achterbahn|Gehe in einer Acht um zwei Bodenmarkierungen.|Eine Acht in jede Richtung|Zwei Markierungen
15g|Sitzvolleyball|Spielt im Sitzen einen leichten Stoffball hin und her.|Ein Ballwechsel|Stoffball
5|Große Buchstaben|Zeichne mit den Armen deinen Vornamen in die Luft.|Ein ausgeschriebener Name
10|Linientreue|Gehe an einer flachen Bodenlinie entlang und setze bewusste Schritte.|Eine Strecke|Bodenlinie
20og+|Federball|Versucht gemeinsam, den Federball im Spiel zu halten.|Eine Spielrunde|Federballset
10K|Tanzfigur|Verbinde einen Seitenschritt, eine Drehung und eine Handbewegung.|Eine eigene Figur
5|Locker werden|Strecke dich im Sitzen behutsam in verschiedene Richtungen.|Eine angenehme Streckpause
15o|Dribbelweg|Führe einen Ball am Fuß um drei weiche Markierungen.|Ein Parcours|Ball, Markierungen
10g|Bewegungsalphabet|Stellt zu zweit Buchstaben mit Armen und Beinen dar.|Drei Formen
15o|Parkbankpause|Spaziere zu einer Bank und entspanne dort vor dem Rückweg.|Ein Hin- und Rückweg
30!og+|Frisbeerunde|Übt auf freier Wiese verschiedene kurze Würfe mit einer weichen Scheibe.|Zwei Wurfarten|Weiche Flugscheibe
20!K|Bewegungsfolge|Erfinde vier Bewegungen und verbinde sie zu einer kleinen Choreografie.|Vier verbundene Bewegungen
30!g|Wohnzimmerolympiade|Spielt Sockenwurf, Pantomime und Papierballrollen ohne Wertung.|Drei Stationen|Papier, Socken
60!oW|Wegewechsel|Erkunde an drei Tagen verschiedene sichere Spazierwege in deiner Nähe.|Drei Runden
90!ogE|Wanderplan|Plant mit einer erwachsenen Begleitung eine leichte Wanderung und macht unterwegs Pausen.|Ein gemeinsamer Ausflug||Erwachsene Begleitung
`)

section('Gesundheit',0,'bFR',`
5|Wasserpause|Gönn dir einen Schluck Wasser und fülle deine Flasche auf.|Eine gefüllte Flasche|Trinkflasche
5|Fernblick|Schau nach der Bildschirmzeit entspannt in die Ferne.|Eine Bildschirmpause
10i|Sitzplatz|Richte Stuhl, Tisch und Unterlagen so ein, dass du bequem sitzt.|Ein bequemer Platz
5|Wie geht es mir?|Finde ein Wort für deine Stimmung und überlege, was dir guttäte.|Ein benanntes Bedürfnis
10i|Abendlicht|Richte eine gemütliche Ecke für die letzte Zeit vor dem Schlafen ein.|Eine ruhige Ecke
10|Pausenplan|Reserviere morgen eine freie Pause zwischen zwei Terminen.|Ein freies Zeitfenster
5i|Frische Hände|Wasche die Hände gründlich mit Seife, auch zwischen den Fingern.|Saubere Hände|Seife, Wasser
10|Snackbox|Packe einen verträglichen Lieblingssnack für unterwegs ein.|Eine gepackte Box|Snack, Dose
10o|Schattenplatz|Verbringe eine ruhige Pause im Schatten an der frischen Luft.|Eine Pause draußen
5|Ruhemodus|Schalte für deine nächste Pause unnötige App-Benachrichtigungen stumm.|Eine ruhige Pause|Eigenes Gerät
10i|Taschencheck|Nimm Dinge aus dem Rucksack, die du heute nicht brauchst.|Eine leichtere Tasche|Rucksack
10g|Gutes Gespräch|Erzählt euch, was euch nach einem langen Tag hilft.|Ein ausgetauschter Tipp
5|Wetterwahl|Wähle für den nächsten Weg Kleidung passend zum Wetter.|Ein passendes Outfit
15i|Schlafplatz|Lüfte dein Bettzeug und richte den Schlafplatz gemütlich her.|Ein vorbereitetes Bett
5|Geräuschpause|Setze Kopfhörer ab und genieße einen Moment ohne Beschallung.|Eine stille Minute
15|Freundliche Worte|Formuliere einen aufmunternden Satz für einen schwierigen Tag.|Ein persönlicher Satz
10i|Flaschenpflege|Reinige Trinkflasche und Deckel und lasse beides trocknen.|Saubere Flasche|Spülmittel, Flasche
10|Unterstützung|Überlege, an wen du dich bei Fragen oder Sorgen wenden könntest.|Eine vertraute Ansprechperson
15K|Energiequellen|Male ein Bild von drei Dingen, die dir im Alltag guttun.|Drei Motive|Papier, Stifte
20!|Abendritual|Kombiniere zwei ruhige Tätigkeiten und teste sie vor dem Schlafengehen.|Ein ausprobiertes Ritual
25!g|Lieblingspause|Plant gemeinsam eine Pause mit Getränk, Bewegung und Ruhe.|Eine gemeinsame Pause
30!K|Wohlfühlbox|Sammle Dinge, die dich aufmuntern, in einer kleinen Schachtel.|Eine persönliche Auswahl|Schachtel
30!W|Stimmungskalender|Wähle an drei Tagen je eine Farbe für deine Stimmung. Notiere schöne Momente.|Drei Farbfelder|Farbstifte, Papier
45!W|Pausenvergleich|Probiere an verschiedenen Tagen Lesen, Gehen und Stille als Pause aus.|Eine bevorzugte Pausenart
`)

section('Erholung',0,'bFR',`
5|Einfach sitzen|Gönn dir ein paar Minuten ganz ohne Aufgabe.|Eine freie Pause
10i|Fensterkino|Beobachte das Wetter bequem vom Fenster aus.|Ein ruhiger Moment
15|Lieblingsseiten|Lies eine vertraute Stelle noch einmal zum Vergnügen.|Eine Lieblingsstelle|Buch
10o|Blätterrauschen|Hör unter einem Baum auf den Wind in den Blättern.|Eine Hörpause
15|Hörsessel|Mach es dir mit einer Hörgeschichte bequem.|Ein Stück gehört|Hörbuch
5|Augen zu|Schließe im Sitzen die Augen und lass die Gedanken wandern.|Eine kurze Auszeit
20i|Deckennest|Bau dir mit Kissen und Decke ein gemütliches Lesenest.|Eine Kuschelecke|Kissen, Decke
10K|Freies Kritzeln|Lass den Stift ohne Motiv über das Papier wandern.|Ein Kritzelbild|Papier, Stift
15g|Gemeinsame Stille|Sitzt zusammen und macht jeweils etwas Ruhiges.|Eine geteilte Ruhezeit
5|Farbpause|Such in deiner Umgebung eine Farbe, die dich beruhigt.|Ein Lieblingsfarbton
10|Schöne Erinnerung|Stell dir einen schönen Tag noch einmal mit allen Sinnen vor.|Eine Erinnerung
15i|Puzzlezeit|Lege nach Lust ein paar Puzzleteile, ohne fertig werden zu müssen.|Eine Puzzlepause|Puzzle
20o|Liegewiese|Mach es dir auf einer erlaubten Wiese im Schatten gemütlich.|Zeit im Grünen|Decke
10|Genusspause|Nimm dir in Ruhe Zeit für dein Lieblingsgetränk.|Eine bewusste Pause|Getränk
15|Urlaubsfantasie|Stelle dir einen idealen freien Tag am Meer vor.|Ein kleiner Tagtraum
10g|Erinnerungskiste|Schaut gemeinsam alte Erinnerungsstücke an.|Eine geteilte Erinnerung|Erinnerungsstücke
5|Weniger Reize|Lege das Handy außer Sicht und gönn dir einen stillen Moment.|Ein Moment für dich
15i|Langsam starten|Lass dir am freien Morgen bewusst Zeit beim Frühstück.|Ein gemütlicher Start
20K|Musterpause|Male wiederkehrende Bögen und fülle sie mit deinen Lieblingsfarben.|Ein freies Muster|Papier, Stifte
30!|Freiraum|Lass eine halbe Stunde unverplant. Du entscheidest spontan, was dir gefällt.|Zeit ohne Vorgaben
45!g|Lesesofa|Lest euch abwechselnd aus einem Buch vor und macht Pausen, wann ihr mögt.|Eine gemeinsame Lesezeit|Buch
30!o|Lieblingsplatz|Besuche einen ruhigen Ort in deiner Nähe und bleib, solange es angenehm ist.|Ein erholsamer Besuch
60!W|Ruhige Woche|Schaffe dir an mehreren Tagen bewusst Zeit für deine liebste ruhige Beschäftigung.|Mehrere kleine Auszeiten
120!|Freier Nachmittag|Verbringe einen entspannten Nachmittag ohne Leistungsziel. Auch Nichtstun zählt.|Ein Nachmittag nach Lust und Laune
`)


section('Kochen',3,'iFK',`
10|Brotgesicht|Gestalte auf einem Brot ein Gesicht aus passenden Belägen.|Ein essbares Gesicht|Brot, Belag
15|Schichtglas|Schichte Joghurt, Beeren und Flocken in ein Glas.|Drei sichtbare Schichten|Glas, Joghurt, Beeren, Flocken
10|Kräuterdip|Rühre gehackte Küchenkräuter unter Quark und schmecke ab.|Ein fertiger Dip|Quark, Kräuter
5|Zitronenfrische|Gib etwas Zitronensaft und frische Minze ins Wasser.|Ein erfrischendes Getränk|Wasser, Minze, Zitronensaft
15|Wrapwerkstatt|Fülle einen Wrap mit Salat und Aufstrich und rolle ihn ein.|Ein gerollter Wrap|Fladen, Salat, Aufstrich
10|Bananencreme|Zerdrücke eine Banane mit der Gabel und rühre Kakao unter.|Eine glatte Creme|Banane, Kakao
15|Regenbogenteller|Richte gewaschenes Obst nach Farben sortiert an.|Drei Obstfarben|Obst
10|Dressingglas|Schüttle Öl, Zitronensaft und Gewürze im geschlossenen Glas.|Ein gemischtes Dressing|Schraubglas, Dressingzutaten
15|Frühstück für morgen|Vermische Haferflocken mit Milch oder Pflanzendrink und stelle sie abgedeckt kalt.|Eine Portion im Kühlschrank|Flocken, Milch oder Pflanzendrink
10|Knuspermix|Kombiniere Getreideflocken, Kerne und Trockenobst für einen Snack.|Ein eigener Mix|Flocken, Kerne, Trockenobst
20g|Salatbar|Stellt gewaschenen Blattsalat, Mais und weitere Zutaten in Schälchen bereit. Mischt eigene Portionen.|Zwei Varianten|Salatzutaten
10|Bohnenpaste|Zerdrücke gegarte weiße Bohnen mit Öl und milden Gewürzen.|Ein Brotaufstrich|Gegarte Bohnen, Öl, Gewürze
10LN|Rezeptrechner|Berechne die Mengen eines Vier-Personen-Rezepts für zwei Personen.|Eine umgerechnete Liste|Rezept
15|Kalter Kakao|Rühre Kakao erst mit wenig Milch glatt, dann fülle das Glas auf.|Ein Kakao ohne Klümpchen|Kakao, Milch oder Pflanzendrink
10|Brotwürfel|Zupfe Brot in Stücke und serviere dazu zwei verschiedene Dips.|Eine kleine Probierplatte|Brot, Dips
15gN|Duftlabor|Vergleicht die Düfte dreier vertrauter Küchenkräuter. Welche passen zusammen?|Eine Kräuterkombination|Frische Küchenkräuter
15|Fruchtquark|Zerdrücke weiche Beeren und ziehe das Fruchtmus spiralförmig durch Quark.|Ein marmorierter Quark|Beeren, Quark
20|Picknickbox|Kombiniere belegte Brote, gewaschenes Obst und ein Getränk zum Mitnehmen.|Eine komplette Box|Vorräte, Behälter
10|Menükarte|Entwirf aus Dingen im Vorratsschrank ein Menü für einen freien Tag.|Drei Gerichte|Papier, Stift
30!g|Vorratsküche|Kocht mit einer erwachsenen Person aus vorhandenen Zutaten ein einfaches Gericht.|Ein gemeinsames Essen|Vorräte, Rezept|Erwachsene Begleitung
45!g|Pfannkuchencafé|Bereitet mit einer erwachsenen Person Pfannkuchen mit süßer und herzhafter Füllung zu.|Zwei Füllungen|Rezeptzutaten|Erwachsene Begleitung
60!g|Backstube|Backt mit einer erwachsenen Person nach einem einfachen Muffinrezept und dekoriert die abgekühlten Muffins.|Verzierte Muffins|Backzutaten|Erwachsene Begleitung
90!g$|Neue Küche|Sucht gemeinsam ein unbekanntes Gericht aus, kauft die fehlenden Zutaten und kocht mit einer erwachsenen Person.|Ein neues Gericht probiert|Rezept, Zutaten|Abgesprochenes Budget und erwachsene Begleitung
60!W|Rezeptsammlung|Halte drei deiner Lieblingsgerichte mit Zutaten und Arbeitsschritten in einem Heft fest.|Drei vollständige Rezepte|Heft, Stift
`)

section('Kreativität',4,'bFK',`
5|Ein Strich|Zeichne eine Tasse, ohne den Stift abzusetzen.|Eine durchgehende Linie|Papier, Stift
15|Drei Bilder|Zeichne einen Comic über einen verschwundenen Schlüssel.|Drei Panels|Papier, Stift
10|Fantasietier|Verbinde Merkmale von drei Tieren in einer Figur.|Ein neues Wesen|Papier, Stift
15|Wortwolke|Gestalte die Buchstaben eines Wortes passend zu seiner Bedeutung.|Ein gestaltetes Wort|Papier, Stifte
10|Winzige Geschichte|Schreibe eine Geschichte mit genau fünf Sätzen und einer Überraschung.|Fünf Sätze|Stift, Papier
20i|Schnipselstadt|Reiße aus Altpapier Häuser und klebe eine Skyline.|Eine Stadtsilhouette|Altpapier, Kleber
10|Farbgrenze|Male ein Bild nur in zwei Farben.|Ein zweifarbiges Bild|Papier, Farbstifte
15o|Bodenmosaik|Lege lose Blätter zu einem Muster. Verteile sie danach wieder.|Ein vergängliches Mosaik|Gefallene Blätter
10g|Wechselbild|Ergänzt abwechselnd die Zeichnung des anderen.|Ein gemeinsames Bild|Papier, Stifte
15|Papierschiff|Falte aus einem rechteckigen Blatt ein kleines Schiff und gib ihm einen Namen.|Ein benanntes Schiff|Papier, Faltanleitung
10|Reimwerk|Schreibe einen Vierzeiler über ein alltägliches Geräusch.|Vier Zeilen|Papier, Stift
20|Miniaturwelt|Baue aus Dingen auf dem Schreibtisch eine Landschaft.|Eine Tischlandschaft|Schreibtischsachen
15|Musterfinder|Zeichne eine Oberfläche mit Punkten, Linien und Schraffuren nach.|Drei Texturen|Papier, Stift
10|Monstergesicht|Drehe ein Kritzelbild, bis du ein Gesicht erkennst. Ergänze Augen.|Eine gefundene Figur|Papier, Stift
20|Post von morgen|Schreibe einen Brief aus einer erfundenen Zukunftsstadt.|Ein Zukunftsbrief|Papier, Stift
15|Figur aus Knete|Forme eine kleine Figur mit einem auffälligen Accessoire.|Eine verzierte Figur|Knete
15o|Spiegelungen|Fotografiere eine Spiegelung ohne erkennbare Personen oder Adressen.|Ein Spiegelbild|Kamera
10g|Erzählball|Erzählt abwechselnd eine Geschichte mit je einem Satz pro Person.|Ein gemeinsames Ende
15S|Inselwappen|Entwirf ein Wappen für die Insel mit einem Symbol für jedes deiner drei liebsten Gebäude.|Ein Wappen|Papier, Stifte
30!|Wimmelbild|Zeichne einen belebten Marktplatz und verstecke fünf kleine Sterne darin.|Fünf versteckte Sterne|Papier, Stifte
30!i|Faltmagazin|Falte ein kleines Heft und gestalte Titel, Bilder und einen kurzen Beitrag.|Ein lesbares Heft|Papier, Stifte
45!g|Schattentheater|Spielt mit Händen vor einer LED-Lampe eine kurze Geschichte an der Wand.|Eine Szene|LED-Lampe
60!W|Drei Blickwinkel|Zeichne denselben Gegenstand an drei Tagen von verschiedenen Seiten.|Drei Ansichten|Papier, Stift
120!E|Bilderbuch|Erfinde eine Figur, schreibe ihr Abenteuer und illustriere über mehrere Tage sechs Seiten.|Eine fertige Bildgeschichte|Papier, Stifte
`)

section('Natur',7,'oFN',`
10|Vogelstimmen|Lausche aus der Ferne und unterscheide zwei Vogelrufe.|Zwei verschiedene Klänge
15L|Blattformen|Vergleiche bei drei Pflanzen Blattrand, Größe und Form, ohne etwas zu pflücken.|Drei Blattbeschreibungen
10|Ameisenstraße|Beobachte aus Abstand, wie sich Ameisen fortbewegen.|Eine entdeckte Route
15K|Baumporträt|Skizziere einen Baum und beachte besonders seine Verzweigungen.|Eine Baumskizze|Papier, Stift
5R|Windzeichen|Entdecke zwei Dinge, die sich im Wind bewegen.|Zwei Windzeichen
20L|Rindenkunde|Vergleiche die Stämme zweier Bäume und schlage die Arten nach.|Zwei verglichene Bäume|Baumführer
10h|Herbstpalette|Finde am Boden fünf verschiedene Blattfarben.|Fünf Farbtöne
10f|Frühlingsboten|Suche an einem vertrauten Weg nach Knospen und ersten Blüten.|Ein Frühlingszeichen
15v|Winterspuren|Halte auf einem geräumten Weg Ausschau nach Tierspuren im Schnee.|Ein abgesuchter Weg||Schnee und sicherer Weg
15s|Blütenbesuch|Beobachte aus Abstand, welche Insekten auf einer Blüte landen.|Eine Beobachtung
10|Wolkenfiguren|Schau von der Sonne weg und suche in den Wolken nach Tierformen.|Eine Wolkenfigur
15g|Naturbingo|Sucht gemeinsam etwas Rundes, etwas Gestreiftes und etwas Glänzendes.|Drei Entdeckungen
15|Steinblick|Finde Steine mit unterschiedlichen Mustern und lass sie am Ort liegen.|Drei Steinmuster
10i|Pflanzenpflege|Prüfe bei einer Zimmerpflanze die Erde und gieße nur bei Bedarf.|Eine versorgte Pflanze|Zimmerpflanze
15|Mooswelten|Schau dir Moos mit einer Lupe im Schatten an. Welche Formen siehst du?|Ein entdecktes Detail|Lupe
10|Wetterspuren|Suche nach Anzeichen für den letzten Regen.|Zwei Beobachtungen
15L|Samenreise|Suche nach Flugfrüchten und überlege, wie der Wind sie trägt.|Eine Erklärung
15K|Grüntöne|Mische auf Papier Farbtöne passend zu drei Pflanzen in deiner Umgebung.|Drei Grünproben|Farbstifte, Papier
20R|Lauschkarte|Zeichne deinen Sitzplatz und trage Naturgeräusche nach Richtung ein.|Eine Klangkarte|Papier, Stift
30!L|Artenliste|Bestimme auf einem Spaziergang vier häufige Pflanzen mit einem Buch. Lass sie stehen.|Vier Zuordnungen versucht|Pflanzenführer
30!g|Kleine Safari|Beobachtet im Park Tiere aus Abstand. Vergleicht, wie sie sich bewegen.|Zwei Fortbewegungsarten
45!iW|Keimfenster|Ziehe Kresse nach Packungsanleitung und beobachte die Entwicklung mehrere Tage.|Drei Wachstumsnotizen|Kressesamen, Schale, Erde
45!W|Wetterstation|Notiere eine Woche lang Wolken, Wind und Niederschlag vor dem Fenster.|Ein Wochenüberblick|Notizbuch
120!E|Baum des Jahres|Besuche einen Baum zu verschiedenen Jahreszeiten und halte seine Veränderungen zeichnerisch fest.|Vier Jahreszeitenbilder|Zeichenheft
`)

section('Entdeckung',8,'oFN',`
15|Um die Ecke|Wähle bei Tageslicht eine erlaubte Nebenstraße auf einem vertrauten Weg.|Ein neuer Blickwinkel
10|Fassadensuche|Finde drei unterschiedliche Fensterformen, ohne hineinzusehen.|Drei Fensterformen
20|Neuer Lieblingsort|Besuche einen bisher unbekannten öffentlichen Platz in deiner Nähe.|Ein erkundeter Platz
15|Schriftenspaziergang|Vergleiche die Buchstaben auf fünf öffentlichen Schildern.|Eine Lieblingsschrift
10|Wegezeichen|Entdecke ein Wandersymbol und suche seine Bedeutung auf einer Übersichtstafel.|Ein entschlüsseltes Zeichen
15|Blick nach oben|Bleib auf einem sicheren Platz stehen und vergleiche die Dächer ringsum.|Drei Dachformen
20g|Abwechselnd führen|Wählt auf erlaubten Wegen abwechselnd die nächste Abzweigung und geht gemeinsam zurück.|Ein gemeinsamer Rundweg
15|Platzgeschichte|Lies eine öffentliche Infotafel und finde vor Ort ein erwähntes Detail.|Ein wiedererkanntes Detail
10|Muster unter Füßen|Vergleiche auf einem Gehweg verschiedene Pflastermuster.|Zwei Muster
15K|Stadtfarben|Halte drei für deinen Ort typische Farbkombinationen auf Papier fest.|Drei Farbpaare|Farbstifte, Papier
15|Versteckte Kunst|Suche im öffentlichen Raum eine Skulptur oder ein Wandbild.|Ein Kunstfund
20i|Regalexpedition|Schau in einer Bibliothek in einem für dich neuen Regal nach.|Ein überraschender Buchtitel||Zugängliche Bibliothek
10i|Atlaslotse|Tippe blind auf eine Atlasseite und erkunde den nächstgelegenen Ort auf der Karte.|Eine Kartenentdeckung|Atlas
15|Wegweiser|Finde heraus, zu welchen öffentlichen Zielen ein Wegweiser führt.|Zwei Ziele
10|Stadtgeräusche|Vergleiche den Klang einer belebten Straße vom Gehweg aus mit einem ruhigen Platz.|Zwei Klangbilder
15i|Schubladenarchiv|Sieh in deiner eigenen Schublade nach, was du lange vergessen hattest.|Ein wiederentdeckter Gegenstand
20g|Perspektivtausch|Zeigt euch gegenseitig einen Lieblingsplatz in der Nähe.|Zwei gezeigte Orte
15|Barrierefrei unterwegs|Achte auf Rampen, abgesenkte Bordsteine und Leitsysteme an einem öffentlichen Platz.|Ein Beispiel für Zugänglichkeit
10|Buslinien lesen|Lies an einer Haltestelle, wohin die nächste Linie fährt.|Ein Ziel und zwei Zwischenhalte
30!K|Entdeckerkarte|Zeichne eine kleine Karte mit öffentlichen Sehenswürdigkeiten ohne private Adressen.|Vier markierte Ziele|Papier, Stift
45!g|Farbrallye|Wählt eine Farbe und findet gemeinsam zehn Dinge in diesem Farbton.|Zehn Funde
60!g|Stadtführung|Führe eine vertraute Person zu drei sehenswerten Orten und erzähle eine Besonderheit pro Ort.|Drei Stationen
120!g$|Tagesausflug|Besucht mit erwachsener Begleitung per Bus oder Bahn einen neuen Ort. Plant Rückfahrt und Pausen ein.|Ein gemeinsamer Ausflug|Fahrkarten|Erlaubnis und erwachsene Begleitung
90!W|Ortschronik|Vergleiche eine historische Ortsansicht mit dem heutigen öffentlichen Platz und notiere Veränderungen.|Drei Unterschiede|Alte Ansichtskarte, Papier
`)


section('Freundschaften',3,'bgFR',`
5|Spieleabend?|Frage eine vertraute Person, ob sie Lust auf einen Spieleabend hat.|Eine Einladung, jede Antwort zählt
5|Echtes Danke|Bedanke dich für eine konkrete Kleinigkeit, die dir geholfen hat.|Ein ausgesprochenes Danke
10|Lieblingsmoment|Erinnert euch zusammen an ein lustiges gemeinsames Erlebnis.|Eine geteilte Erinnerung
15K|Freundschaftszeichen|Denkt euch ein Symbol für eure Freundschaft aus und zeichnet es.|Ein gemeinsames Zeichen|Papier, Stifte
10|Gemeinsamer Nenner|Findet drei Dinge, die ihr beide mögt, und eine Vorliebe, die euch unterscheidet.|Drei Gemeinsamkeiten und ein Unterschied
15|Wunschliste|Sammelt kostenlose Dinge, die ihr in den Ferien tun möchtet.|Drei Ideen
15A|Kleine Hilfe|Biete jemandem Hilfe bei einer einfachen Alltagsaufgabe an.|Ein Hilfsangebot
10|Buchtipp|Zeigt euch gegenseitig einen Lieblingscomic oder ein Buch.|Zwei Lesetipps|Bücher oder Comics
15oA|Frische Luft|Lade jemanden auf einen kurzen Spaziergang ein. Geht los, wenn es für beide passt.|Eine freundliche Einladung
5|Ermutigung|Wünsche einer vertrauten Person für etwas Bevorstehendes alles Gute.|Ein guter Wunsch
15N|Hobbytausch|Zeigt euch die Grundlagen eurer liebsten Beschäftigungen.|Zwei kleine Vorführungen
10|Entweder oder|Stellt euch spielerische Fragen wie „Berge oder Meer?“ und erklärt eure Wahl.|Fünf Antworten
20K|Gemeinsame Figur|Eine Person zeichnet eine Figur, die andere erfindet ihre Geschichte.|Eine Figur mit Geschichte|Stift, Papier
10|Kompliment|Sag jemandem, welche Fähigkeit du an der Person schätzt.|Eine wertschätzende Rückmeldung
15i|Frühstückszeit|Nehmt euch bei einem gemeinsamen Frühstück Zeit für ein Gespräch.|Eine gemeinsame Mahlzeit|Frühstück
15N|Neuigkeiten|Frage eine bekannte Person, was sie gerade gerne macht. Höre in Ruhe zu.|Ein kurzes Gespräch
10K|Insiderlexikon|Erfindet Namen für drei lustige Situationen, die ihr kennt.|Drei erfundene Begriffe
20|Offene Runde|Frage jemanden aus deinem Bekanntenkreis, ob die Person bei einer Gruppenaktivität mitmachen möchte.|Ein Angebot ohne Druck
15K|Gute Wünsche|Schreibt euch freiwillig kleine aufmunternde Notizen und tauscht sie aus.|Zwei Notizen|Zettel, Stifte
30!o|Picknick zu zweit|Plant eine kleine Pause im Park und bringt jeweils eine Kleinigkeit von zu Hause mit.|Ein gemeinsames Picknick|Decke, Snacks
45!i|Spieletausch|Bringt euch gegenseitig ein Lieblingsspiel bei und testet beide Spiele.|Zwei Spielrunden|Spiele
60!K|Freundschaftsheft|Gestaltet gemeinsam Seiten mit Erinnerungen, Bildern und Wünschen ohne private Angaben.|Ein kleines Heft|Papier, Stifte
60!W|Eine Woche, drei Ideen|Probiert an verschiedenen Tagen drei gemeinsame Freizeitideen aus.|Drei gemeinsame Aktivitäten
120!oA|Wunschnachmittag|Plant einen Nachmittag, bei dem jede Person eine Station auswählt. Lasst Zeit für Pausen.|Ein geteilter Nachmittag
`)

section('Kommunikation',3,'bLN',`
5|Ich-Botschaft|Formuliere „Du hörst nie zu“ als persönliche Bitte um Aufmerksamkeit.|Eine freundliche Bitte
10g|Echo|Höre einer vertrauten Person zu und fasse das Gesagte mit eigenen Worten zusammen.|Eine geprüfte Zusammenfassung
10|Offene Fragen|Formuliere drei Ja-Nein-Fragen so um, dass sie zum Erzählen einladen.|Drei offene Fragen
5|Nein sagen|Übe eine höfliche Absage für einen Termin, der dir nicht passt.|Eine klare Absage
10g|Rückfragen|Lasst euch ein Hobby erklären und fragt nach einem spannenden Detail.|Eine passende Nachfrage
10K|Tonfall|Sprich denselben kurzen Satz erfreut, erstaunt und nachdenklich.|Drei Ausdrucksweisen
15|Kurze Nachricht|Entwirf eine Einladung mit Anlass, Uhrzeit und Rückfragemöglichkeit, ohne sie zu versenden.|Ein Entwurf|Papier, Stift
10g|Weg ohne Zeigen|Beschreibe eine einfache Form, die jemand nach deinen Worten zeichnet.|Zwei verglichene Bilder|Papier, Stifte
10|Klartext|Kürze einen umständlichen Absatz, ohne die Kernaussage zu verlieren.|Ein kürzerer Absatz|Text, Stift
10|Gute Kritik|Formuliere für einen erfundenen Vortrag eine Stärke und einen konkreten Verbesserungstipp.|Eine hilfreiche Rückmeldung
15g|Kompromiss|Plant im Rollenspiel eine Pause, wenn eine Person lesen und die andere spielen möchte.|Ein gemeinsamer Vorschlag
5|Sprechpause|Lies einen kurzen Absatz laut und setze bewusste Pausen.|Ein vorgelesener Absatz|Buch
10K|Bildhafte Sprache|Erkläre einen abstrakten Begriff mit einem Beispiel aus dem Alltag.|Ein anschaulicher Vergleich
10g|Gefühle raten|Spielt freiwillig Gefühle mit Mimik vor. Fragt nach, ob ihr richtig geraten habt.|Ein Rollenwechsel
10|Gerücht oder Fakt?|Trenne in einem Beispieltext Beobachtungen von Vermutungen.|Zwei markierte Aussagen|Text
10|Missverständnis|Finde für eine knappe Nachricht zwei mögliche Bedeutungen und eine neutrale Rückfrage.|Eine klärende Frage
15g|Gutes Interview|Stellt euch gegenseitig drei Fragen zu einem unverfänglichen Thema wie Lieblingsessen.|Ein kurzes Interview
5|Um Hilfe bitten|Benenne bei einem Beispielproblem genau, wobei du Unterstützung brauchst.|Eine konkrete Bitte
10|Faire Entschuldigung|Entwirf für einen fiktiven Fehler eine Entschuldigung samt Wiedergutmachung.|Ein Lösungsvorschlag
25!g|Perspektivwechsel|Vertretet zu einem Freizeitthema erst eure eigene, dann die andere Meinung.|Zwei Perspektiven vertreten
30!|Kurzrede|Schreibe und probe eine zweiminütige Rede mit Einstieg, Beispiel und Schluss.|Eine geprobte Rede|Stichwortzettel
30!g|Runde leiten|Moderiert ein Gespräch über eine Ausflugsidee und lasst alle freiwillig zu Wort kommen.|Ein zusammengefasstes Ergebnis
40!K|Ohne Fachsprache|Erkläre dasselbe Thema einmal für Anfänger und einmal für Fortgeschrittene.|Zwei unterschiedliche Fassungen|Notizbuch
45!W|Zuhörwoche|Probiere in drei Gesprächen Nachfragen, Zusammenfassen und Denkpausen aus.|Drei erprobte Techniken
`)

section('Organisation',0,'iLN',`
5|Freier Tisch|Räume die Mitte deines Schreibtisches für die nächste Aufgabe frei.|Eine freie Fläche
10|Kalenderblick|Trage deine nächsten festen Termine ein und prüfe Überschneidungen.|Ein aktueller Kalender|Kalender
10|Drei Prioritäten|Wähle für morgen drei wichtige Dinge und ordne sie nach Dringlichkeit.|Eine geordnete Liste|Notizzettel
15|Papierpost|Sortiere eigene lose Blätter nach Aufbewahren, Bearbeiten und Rückfragen.|Drei Stapel|Eigene Unterlagen
10|Federmäppchen|Teste deine Stifte und sortiere sie nach Verwendung.|Ein einsatzbereites Mäppchen|Stifte
15|Ordnerbaum|Entwirf eine sinnvolle Ordnerstruktur für deine Schuldateien.|Eine gezeichnete Struktur|Papier, Stift
10|Dauer schätzen|Schätze die Dauer einer kleinen Aufgabe und vergleiche mit der gemessenen Zeit.|Ein Zeitvergleich|Uhr
5|Gedankenablage|Notiere offene Dinge, die du dir gerade merken musst.|Eine kurze Merkliste|Zettel, Stift
15|Schulordner|Hefte Mitschriften eines Fachs nach Datum ab.|Ein geordnetes Fach|Ordner
10|Fundstation|Lege einen festen Platz für Dinge fest, die du oft suchst.|Ein neuer Stammplatz
15|Pufferzeit|Plane einen Tag mit Wegen und freien Zeiten zwischen Terminen.|Ein realistischer Tagesplan|Kalender
10|Kabelübersicht|Beschrifte lose, nicht angeschlossene Ladekabel nach Gerät.|Zugeordnete Kabel|Papieretiketten
15K|Wochenwand|Gestalte einen sichtbaren Wochenplan mit beweglichen Zetteln.|Ein nutzbarer Plan|Haftnotizen
10|Ausflugsliste|Schreibe eine Packliste für einen Tagesausflug und prüfe sie gedanklich.|Eine Packliste|Papier, Stift
5|Eine Entscheidung|Wähle eine unwichtige freiwillige Aufgabe, die du liegen lassen kannst.|Ein freier Platz im Plan
15g|Gemeinsamer Termin|Vergleicht freie Zeiten für eine Unternehmung und findet einen möglichen Termin.|Ein Terminvorschlag
10|Morgenstation|Lege Kleidung und Dinge für den nächsten Morgen bereit.|Alles griffbereit
15|Materiallager|Sortiere deine Bastelsachen nach Papier, Farben und Zubehör.|Drei sortierte Gruppen|Behälter
10|Lesezeichen|Gib fünf wichtigen Buchseiten beschriftete Papierstreifen als Register.|Fünf markierte Seiten|Buch, Papierstreifen
25!|Prüfungskalender|Plane rückwärts vom Prüfungstag bis heute und füge Wiederholungen und Pausen ein.|Ein Lernkalender|Kalender
30!K|Aufgabenwand|Erstelle die Spalten „Offen“, „Dabei“ und „Fertig“ und ordne deine Aufgaben zu.|Eine gefüllte Übersicht|Zettel, Stift
30!g|Teilen statt suchen|Ordnet gemeinsam ein freigegebenes Spieleregal und vereinbart eine einfache Sortierregel.|Ein geordnetes Regal|Spiele|Erlaubnis der Beteiligten
45!W|Zeitprotokoll|Notiere an drei Tagen, wie lange deine Wege dauern. Passe deine Puffer an.|Drei Messungen und ein Plan|Uhr, Notizbuch
60!E|Monatsprojekt|Verteile ein eigenes Ziel auf vier Wochen mit je einem kleinen Zwischenziel.|Ein Plan mit vier Etappen|Kalender
`)


section('Musik',5,'bFR',`
5|Musikpause|Hör ein Lieblingsstück mit geschlossenen Augen im Sitzen.|Ein Stück bewusst gehört|Musik
10LN|Instrumentensuche|Konzentriere dich beim Hören auf einzelne Instrumente.|Drei Klangfarben|Musik
10A|Puls finden|Tippe beim Hören den Grundschlag locker mit dem Fuß.|Ein mitgefühlter Puls|Musik
15LN|Stilkunde|Vergleiche zwei Musikrichtungen nach Tempo, Klang und Besetzung.|Drei Unterschiede|Zwei Aufnahmen
10K|Klangfarben|Male beim Zuhören mit Farben, die zur Stimmung passen.|Ein Hörbild|Papier, Stifte, Musik
10g|Musiktausch|Zeigt euch je eine Aufnahme, die ihr mit einer Erinnerung verbindet.|Zwei Erinnerungen|Musik
15iL|Langsam üben|Übe eine bekannte Stelle auf deinem Instrument in angenehmem Tempo.|Eine geübte Stelle|Instrument, Noten
5|Stille danach|Lass nach einem Stück bewusst Ruhe einkehren. Welcher Eindruck bleibt?|Ein Nachklang|Musik
10LN|Laut und leise|Achte bei einer Aufnahme auf einen allmählichen Lautstärkewechsel.|Eine gefundene Stelle|Musik
15|Drei Stimmungen|Wähle passende Stücke zum Entspannen, Aufräumen und Tanzen.|Drei Musiktipps|Musiksammlung
15LN|Notenlesen|Suche auf einer Notenseite nach Pausen, Wiederholungen und Taktstrichen.|Drei Zeichen erkannt|Noten
10|Bassspur|Höre bei einem Stück nur auf die tiefen Töne.|Eine Bassstimme verfolgt|Musik
15LN|Instrumentenfamilien|Ordne acht bekannte Instrumente nach der Art der Klangerzeugung.|Acht Zuordnungen|Musikbuch
10gN|Hörquiz|Spielt euch bekannte Titel kurz vor und erratet sie abwechselnd.|Eine Quizrunde|Musiksammlung
15LN|Wer steckt dahinter?|Lies die Angaben zu einer Aufnahme. Wer hat komponiert, wer spielt?|Zwei Rollen geklärt|Albumheft
10K|Titelbild|Entwirf eine neue Hülle für dein Lieblingsalbum ohne dessen Vorlage.|Ein eigener Entwurf|Stifte, Papier
15o|Konzert der Umgebung|Lausche im Park nach wiederkehrenden und einmaligen Geräuschen.|Zwei Klangarten
10L|Konzertplan|Lies ein Konzertprogramm und wähle einen Beitrag, der dich neugierig macht.|Eine begründete Wahl|Programmheft
15i|Instrumentenblick|Lerne die Namen von drei Bauteilen eines Instruments kennen.|Drei Bezeichnungen|Musikbuch
30!LN|Zwei Deutungen|Vergleiche zwei Einspielungen desselben Werks. Achte auf Tempo und Ausdruck.|Zwei Beobachtungen|Zwei Einspielungen
30!g|Wohnzimmerkonzert|Hört gemeinsam eine kurze Auswahl eurer Lieblingsstücke und stellt die Auswahl vor.|Ein geteilter Hörabend|Musik
45!K|Musikausstellung|Gestalte eine kleine Ausstellung über ein Instrument mit Zeichnung, Geschichte und Klangbeschreibung.|Eine Infoseite|Musikbuch, Papier
60!LW|Neues Stück|Übe ein leichtes Stück aus deinem Notenheft in kleinen Abschnitten über mehrere Tage.|Alle Abschnitte ausprobiert|Instrument, Noten
90!ig$|Live dabei|Besucht mit Erlaubnis ein altersgerechtes Konzert mit vertrauter Begleitung.|Eine Liveaufführung|Eintrittskarte|Abgesprochenes Budget und Begleitung
`)

section('Praktische Fähigkeiten',4,'iLN',`
10|Schleifenkunst|Übe eine gleichmäßige Schleife an einem losen Schuh.|Eine gebundene Schleife|Schuh
15|Briefumschlag|Falte aus einem Blatt einen Umschlag für eine Karte.|Eine passende Hülle|Papier, Kleber
10|Handtuchtrick|Falte drei Handtücher auf dieselbe Größe.|Ein gleichmäßiger Stapel|Handtücher
15|Eine Schachtel für Schätze|Falte aus Altpapier einen Einsatz für eine Schachtel. Passe seine Fächer an deine Schätze an.|Ein Einsatz für zwei verschiedene Fundstücke|Papier, Schachtel
10|Verpackung lesen|Finde Füllmenge, Zutaten und Lagerhinweise auf einer Packung.|Drei Angaben|Verpackung
15K|Geschenkverpackung|Verpacke ein Buch mit wiederverwendbarem Papier.|Ein verpacktes Buch|Papier, Klebeband
10|Kleiderzeichen|Entschlüssle die Pflegesymbole eines Shirts mit einer Legende.|Ein erklärtes Etikett|Shirt, Symboltabelle
15b|Orientierung|Drehe einen Stadtplan so, dass die Straßen zu deiner Blickrichtung passen.|Eine ausgerichtete Karte|Stadtplan
10|Koffertrick|Vergleiche gerollte und gefaltete Kleidung auf Platzbedarf.|Zwei Packweisen|Tasche, Kleidung
15|Tastaturtraining|Tippe einen kurzen Absatz und korrigiere ihn mit der Tastatur.|Ein korrigierter Absatz|Computer
10|Papiermaß|Schätze die Länge eines Tisches in Blattbreiten und prüfe sie.|Eine geprüfte Schätzung|Papier
10|Kartenhaus|Baue ein kleines Haus aus Spielkarten auf rutschfestem Grund.|Ein Bauversuch|Spielkarten
15g|Tisch decken|Deckt gemeinsam für die nächste Mahlzeit und prüft, ob alles da ist.|Ein gedeckter Tisch|Geschirr, Besteck
10|Sauber kleben|Repariere einen Riss in einer eigenen Papiermappe mit Klebeband.|Eine geflickte Mappe|Klebeband, Mappe
15|Wegskizze|Zeichne den Weg zwischen zwei öffentlichen Orten mit Orientierungspunkten.|Eine verständliche Skizze|Stift, Papier
10K|Flechtversuch|Flechte drei kurze Wollfäden zu einem Band.|Ein geflochtenes Band|Wolle
15|Tabellenstart|Erstelle eine Tabelle für fünf Bücher mit Titel, Genre und Seitenzahl.|Fünf Zeilen|Papier oder Computer
10|Taschenlampe finden|Kläre, wo die Taschenlampe im Haushalt liegt, und teste sie kurz auf dem Tisch.|Ein Funktionstest|Taschenlampe
15|Schuhpflege|Bürste trockenen Schmutz von deinen Schuhen und ordne die Schnürsenkel.|Saubere Schuhe|Bürste
30!K|Stiftehalter|Gestalte aus einer leeren Pappschachtel und gefalteten Trennwänden einen Stiftehalter.|Ein einsatzbereiter Halter|Pappe, Kleber
25!|Paketprobe|Polstere eine leere Schachtel mit Altpapier so aus, dass ein Spielzeug darin kaum verrutscht.|Eine stabile Verpackung|Karton, Papier, Spielzeug
30!g|Bauanleitung|Baue ein kleines Modell und beschreibe die Schritte so, dass jemand es nachbauen kann.|Zwei verglichene Modelle|Bausteine
45!|Kalenderblatt|Konstruiere mit dem Lineal ein passendes Kalenderraster für den nächsten Monat.|Ein fertiger Monatskalender|Lineal, Papier
60!W|Reparaturatelier|Sammle eigene beschädigte Papierprodukte und repariere über mehrere Tage lose Einbände und Ecken.|Drei reparierte Stellen|Papier, Kleber
`)

section('Persönliche Projekte',4,'bFK',`
5|Funkenliste|Sammle fünf Dinge, die du einmal gestalten oder ausprobieren möchtest.|Fünf Projektideen|Notizbuch
10|Projekttitel|Gib einer Idee einen Namen und beschreibe sie in einem Satz.|Ein Projektsteckbrief|Notizbuch
10|Kleinstversion|Überlege, wie dein Wunschprojekt in einer Stunde machbar wäre.|Ein begrenzter Umfang
15|Materialcheck|Prüfe, welche Projektmaterialien du schon hast und was du ersetzen kannst.|Eine Bestandsliste|Projektidee
15|Stimmungstafel|Sammle Farben, Formen und Wörter für die Atmosphäre deines Projekts.|Eine Gestaltungsvorlage|Papier, Stifte
10|Zielgruppe|Beschreibe eine erfundene Person, für die deine Idee nützlich wäre.|Ein fiktives Profil|Papier, Stift
15g|Ideenrunde|Stelle eine unfertige Idee vor und bitte um zwei neugierige Fragen.|Zwei Denkanstöße
20|Papierprototyp|Baue oder zeichne die wichtigste Funktion deiner Idee aus Papier.|Ein erster Prototyp|Papier, Stifte
15|Rückblick|Suche eine frühere Arbeit und notiere, was du heute anders machen würdest.|Zwei Verbesserungen|Eigene Arbeit
10|Projektpause|Schreibe bei einem ruhenden Vorhaben auf, wo du wieder einsteigen könntest.|Ein nächster Schritt|Notizbuch
15|Logbuch|Gestalte eine Vorlage mit Datum, Fortschritt, Problem und nächstem Versuch.|Eine Logbuchseite|Heft
15|Titelauswahl|Teste drei Schriftstile für den Namen deines Projekts.|Drei Varianten|Papier, Stifte
20|Erste Seite|Gestalte die Eröffnung für ein eigenes Buch, Album oder Skizzenheft.|Eine Anfangsseite|Heft
10|Hindernisplan|Wähle eine mögliche Hürde und finde eine kostenlose Alternative.|Ein Ersatzplan
15|Abschluss definieren|Lege drei Dinge fest, an denen du ein fertiges Projekt erkennst.|Drei Kriterien|Papier, Stift
15|Ideenarchiv|Ordne eigene Skizzen in eine Mappe und gib ihnen kurze Titel.|Eine sortierte Sammlung|Mappe, Skizzen
20oN|Motivsuche|Suche für ein eigenes Projekt drei Inspirationen im öffentlichen Raum.|Drei Motivideen
10g|Kurzvorstellung|Erzähle in einer Minute, warum dir ein Projekt wichtig ist.|Eine kurze Vorstellung
15|Vorher und nachher|Dokumentiere einen eigenen Arbeitsschritt mit zwei Skizzen.|Ein Bildpaar|Papier, Stift
45!g|Testwerkstatt|Lass eine vertraute Person deinen Entwurf ausprobieren und passe eine Stelle an.|Ein verbesserter Prototyp|Eigener Entwurf
60!W|Sammlung mit System|Lege eine kleine Sammlung eigener Bilder mit einheitlichen Beschriftungen an.|Fünf beschriftete Werke|Eigene Bilder
90!E|Ein Brettspiel|Entwirf Spielbrett, Figuren und Regeln für ein kooperatives Spiel und teste es.|Ein spielbarer Entwurf|Pappe, Stifte, Figuren
120!E|Privatausstellung|Wähle eigene Werke aus und arrangiere sie zu Hause mit Titelkarten und Rundgang.|Eine Ausstellung|Eigene Arbeiten, Papier
180!E|Herzensprojekt|Setze eine eigene Idee über mehrere Wochen in kleinen Schritten um und halte das Ergebnis fest.|Ein persönliches Ergebnis|Projektmaterial
`)

section('Kultur',2,'bFN',`
10|Bildbetrachtung|Wähle ein Gemälde und beschreibe erst Farben, dann Handlung.|Zwei Beobachtungen|Kunstbuch
15|Märchenreise|Lies ein Märchen aus einer dir neuen Region.|Eine gelesene Geschichte|Märchenbuch
15o|Architektur|Vergleiche zwei öffentliche Gebäude aus verschiedenen Zeiten von außen.|Zwei Baumerkmale
10|Gedichtstimme|Lies ein kurzes Gedicht leise und laut. Was verändert sich?|Zwei Leseweisen|Gedichtband
15L|Festkalender|Lies über ein dir unbekanntes Fest und seine Bedeutung.|Ein erklärter Brauch|Sachbuch
10|Bühnenberufe|Entdecke im Programmheft, wer für Kostüme und Kulissen zuständig war.|Zwei Berufsrollen|Programmheft
20|Comicsprache|Untersuche, wie ein Comic Bewegung und Geräusche sichtbar macht.|Zwei Stilmittel|Comic
15K|Standbild|Stelle die Körperhaltung einer Figur aus einem Gemälde bequem nach.|Eine Pose|Kunstbuch
15|Sagenwelt|Suche in einer regionalen Sage einen realen und einen fantastischen Ort oder Gegenstand.|Zwei Elemente|Sagenbuch
10|Buchgestaltung|Vergleiche Einband, Schrift und Papier zweier Bücher.|Ein Gestaltungsunterschied|Zwei Bücher
15g|Familiengeschichte|Frage eine vertraute Person nach einem Spiel aus ihrer Kindheit, wenn sie erzählen möchte.|Eine freiwillige Frage
15L|Alte Schrift|Vergleiche ein historisches Alphabet mit heutigen Buchstaben.|Drei Buchstabenpaare|Geschichtsbuch
20i|Filmblick|Achte in einer altersgerechten Filmszene auf Perspektiven und Bildausschnitte.|Zwei Kameraeinstellungen|Film
10|Kunst im Alltag|Finde an einem Gebrauchsgegenstand ein bewusst gewähltes Gestaltungselement.|Ein Designdetail
15o|Denkmal|Lies die Inschrift eines öffentlichen Denkmals und überlege, woran es erinnert.|Eine gedeutete Inschrift
20K|Kritik schreiben|Verfasse eine kurze Rezension zu einem Buch ohne das Ende zu verraten.|Eine Empfehlung|Papier, Stift
15|Bibliotheksfund|Entdecke im Katalog der Bibliothek ein Genre, das du noch nie gelesen hast.|Ein neuer Lesetipp|Bibliothekskatalog
10|Museum im Kopf|Wähle drei Dinge, die in hundert Jahren unseren Alltag erklären könnten.|Drei Ausstellungsstücke
15g|Redensarten|Tauscht vertraute Sprichwörter aus und erklärt ihre Bedeutung.|Zwei Redensarten
45!i|Kostenlose Ausstellung|Besuche eine frei zugängliche Ausstellung und suche dir ein Lieblingswerk aus.|Ein begründeter Favorit||Kostenlose Ausstellung in der Nähe
90!ig$|Museumstag|Besucht mit Erlaubnis ein Museum und zeigt euch gegenseitig eure spannendsten Funde.|Zwei Entdeckungen|Eintrittskarte|Abgesprochenes Budget
120!ig$|Theaterabend|Besucht mit erwachsener Begleitung eine altersgerechte Aufführung. Sprecht über eure Lieblingsszene.|Ein gemeinsamer Theaterbesuch|Karten|Erlaubnis und erwachsene Begleitung
60!WK|Kunstepochen|Wähle drei Epochen und zeichne für jede ein typisches Detail.|Drei Studien|Kunstbuch, Papier
120!E|Lesereise|Lies über mehrere Wochen Erzählungen aus drei Ländern. Vergleiche die Hauptfiguren.|Drei Figurenporträts|Erzählungen
`)


section('Haushalt',0,'iFA',`
5|Bett machen|Ziehe die Decke glatt und schüttle das Kissen auf.|Ein gemachtes Bett
10|Sockenpartner|Finde passende Paare in der sauberen Wäsche.|Sortierte Socken|Saubere Wäsche
10|Krümeldienst|Wische den Esstisch mit einem feuchten Tuch ab.|Ein sauberer Tisch|Tuch
15|Bodenrunde|Kehre einen freien Zimmerboden und nimm den Staub auf.|Ein gekehrter Boden|Besen, Kehrblech
10|Bücherreihe|Stelle lose Bücher zurück und richte die Buchrücken aus.|Ein aufgeräumtes Fach
15|Wäscheleine|Hänge leichte Wäschestücke auf einem gut erreichbaren Ständer auf.|Aufgehängte Wäsche|Wäscheständer
10|Abwasch|Spüle eigene Tassen und Teller mit warmem Wasser ab und trockne sie.|Sauberes Geschirr|Spülmittel, Tuch
5|Eingangsbereich|Stelle Schuhe paarweise an ihren Platz und halte den Durchgang frei.|Ein freier Eingang
15|Papierkreislauf|Trenne eigenes Altpapier von einseitig nutzbaren Blättern.|Ein Stapel Schmierpapier
10|Kissenwechsel|Beziehe dein Kopfkissen frisch.|Ein frischer Bezug|Kissenbezug
10|Kleidersortierung|Trenne in deinem Zimmer saubere Kleidung von Schmutzwäsche.|Ein gefüllter Wäschekorb|Wäschekorb
10|Staubfänger|Wische ein leeres, leicht erreichbares Regalbrett ab.|Ein staubfreies Brett|Staubtuch
15|Besteckordnung|Sortiere saubere Löffel und Gabeln in die passenden Fächer.|Ordentliches Besteck
10|Vorratsblick|Sortiere eigene verpackte Snacks nach aufgedrucktem Datum.|Eine Reihenfolge
10|Taschenreinigung|Leere deine Sporttasche und entferne Krümel aus den Fächern.|Eine saubere Tasche
5|Handtuchwechsel|Hänge ein frisches Handtuch auf und lege das alte zur Wäsche.|Ein frisches Handtuch
15|Spielzeugcheck|Ordne verstreute Spielteile ihren Schachteln zu.|Sortierte Spiele
10g|Arbeit teilen|Frage zu Hause, welche kleine Aufgabe du heute übernehmen kannst.|Eine vereinbarte Aufgabe
15|Dosenpuzzle|Finde für leere Vorratsdosen die passenden Deckel.|Passende Sets
30!g|Bettwäschewechsel|Bezieht mit einer vertrauten Person gemeinsam Decke, Kissen und Matratze frisch.|Ein frisch bezogenes Bett|Bettwäsche
30!|Schubladenprojekt|Räume eine eigene Schublade aus, wische sie aus und ordne alles neu ein.|Eine übersichtliche Schublade|Tuch
25!|Garderobencheck|Probiere selten getragene Kleidung an und lege Unpassendes zur Besprechung beiseite.|Eine geprüfte Auswahl
45!g|Spieletag danach|Bringt gemeinsam einen genutzten Spielbereich in Ordnung und prüft ein Spiel auf Vollständigkeit.|Ein aufgeräumter Bereich
60!W|Eine Miniwerkstatt|Gestalte aus vorhandenem Material einen Platz für dein Hobby. Probiere ihn aus und ändere später, was dich beim Arbeiten noch stört.|Ein getesteter und verbesserter Hobbyplatz
`)

section('Selbstständigkeit',0,'bLN',`
10|Einkaufszettel|Prüfe für ein geplantes Essen, welche Zutaten fehlen.|Eine Einkaufsliste|Rezept
15|Preise vergleichen|Vergleiche bei zwei Packungsgrößen den Preis je Kilogramm.|Zwei Grundpreise|Prospekt
10|Fahrplan lesen|Suche eine Verbindung zwischen zwei öffentlichen Haltestellen für einen Werktag.|Abfahrt und Ankunft|Fahrplan
10|Pünktlich los|Rechne vom Beginn eines Termins Weg, Vorbereitung und Puffer zurück.|Eine Startzeit
5|Schlüsselroutine|Lege einen festen sicheren Ort für deinen Schlüssel zu Hause fest.|Ein Aufbewahrungsort
15|Formularprobe|Fülle ein Musterformular vollständig mit erfundenen Angaben aus.|Ein Übungsformular|Musterformular
10g|Anrufprobe|Übt im Rollenspiel eine telefonische Frage nach Öffnungszeiten.|Ein Probeanruf ohne Telefon
15|Wunschbudget|Plane einen fiktiven Ausflug mit vorgegebenem Betrag und einer Reserve.|Eine Kostenübersicht|Papier, Stift
10|Plan B|Überlege, wie du bei Regen eine geplante Unternehmung drinnen machen könntest.|Eine Alternative
15|Eigene Entscheidung|Vergleiche zwei Freizeitideen nach Aufwand, Interesse und verfügbarer Zeit.|Eine begründete Wahl
10|Quittung prüfen|Rechne auf einem eigenen Kassenbon die Summe nach.|Eine geprüfte Summe|Kassenbon
10|Leihfrist|Prüfe das Rückgabedatum eines geliehenen Buchs und plane die Rückgabe.|Ein Rückgabetermin|Leihbeleg
10|Öffnungszeiten|Lies auf einem Aushang nach, wann ein öffentliches Angebot geöffnet ist.|Ein mögliches Besuchsfenster|Aushang
15|Wiederverwenden|Finde drei sinnvolle neue Nutzungen für eine leere Schachtel und teste eine.|Eine verwendete Schachtel|Schachtel
10|Frühstart|Stelle einen eigenen Wecker für den nächsten Schultag und prüfe den Wochentag.|Ein geprüfter Wecker|Wecker
15g|Absprachen|Vereinbare für einen Ausflug mit deiner Familie Treffpunkt und Rückkehrzeit.|Ein gemeinsamer Plan
10|Handgepäck im Regen|Plane einen Tagesausflug mit wenig Gepäck. Was würdest du anders mitnehmen, wenn es plötzlich regnet? Begründe die Änderung.|Eine wetterfeste Variante|Papier, Stift
15|Eigenes Frühstück|Bereite dir ein einfaches kaltes Frühstück zu und hinterlasse den Platz sauber.|Ein fertiges Frühstück|Vorräte
15|Etikettenvergleich|Vergleiche zwei Produkte nach Inhalt, Menge und Verpackungsart.|Drei verglichene Merkmale|Zwei Produkte
30!g$|Kleine Besorgung|Besorgt gemeinsam einen abgesprochenen Alltagsartikel und prüft den Einkaufszettel.|Eine erledigte Besorgung|Einkaufszettel|Abgesprochenes Budget
30!|Routenvergleich|Plane für einen öffentlichen Ort zwei Anfahrtswege mit Rückweg und Umstieg.|Zwei vollständige Routen|Liniennetz, Fahrplan
30!g|Gastgeber sein|Bereite für eine bekannte Person Sitzplatz, Getränk und eine gemeinsame Beschäftigung vor.|Ein vorbereiteter Besuch|Getränk
45!W|Essensplanung|Plane für drei Tage einfache Mahlzeiten unter Berücksichtigung vorhandener Vorräte.|Ein Dreitagesplan|Vorratsliste
60!E|Ein eigener Ablauf|Entwickle eine alltagstaugliche Morgenroutine, teste sie eine Woche und passe sie an.|Eine erprobte Routine|Uhr, Notizen
`)

section('Spaß',8,'bFK',`
5|Unsinnswort|Erfinde ein Wort und gib ihm eine überraschende Bedeutung.|Ein Fantasiebegriff
10g|Pantomime|Spielt euch ohne Worte Alltagssituationen vor und ratet abwechselnd.|Ein Rollenwechsel
10|Papierflieger|Falte einen Papierflieger und lass ihn auf einer freien Fläche von Menschen weg gleiten.|Ein Testflug|Papier
10g|Wer bin ich?|Erratet mit Ja-Nein-Fragen ein heimlich ausgewähltes Tier.|Ein Ratespiel
5|Wackelblick|Zeichne kleine Augen auf Zettel und lege sie auf eigene Alltagsgegenstände.|Ein lustiges Gesicht|Papier, Stift
15i|Kuscheltierkino|Inszeniere mit Stofftieren eine lustige Filmszene aus deiner Fantasie.|Eine eigene Szene|Stofftiere
10g|Koffer packen|Wiederholt abwechselnd eine wachsende Liste absurder Reisegegenstände.|Eine gemeinsame Liste
15|Murmelweg|Rolle eine Papierkugel durch ein Labyrinth aus Büchern auf dem Boden.|Eine Strecke|Bücher, Papier
10o|Wolkenpost|Erfinde für eine Wolkenfigur eine kurze Abenteuergeschichte.|Eine Wolkenfigur mit Namen
15g|Stadt, Land, Quatsch|Spielt eine Wortrunde mit den Kategorien Fantasieort, Tier und Superkraft.|Eine ausgefüllte Runde|Papier, Stifte
10|Witzige Werbung|Denke dir einen albernen Werbespruch für eine einzelne Socke aus.|Ein Werbespruch
10g|Geräuscheraten|Erzeugt leise Geräusche mit Alltagsdingen und lasst sie erraten.|Drei Rätsel|Alltagsgegenstände
15|Kopfüber|Zeichne ein Tier, während das Blatt auf dem Kopf steht. Drehe es zum Schluss um.|Ein Überraschungsbild|Papier, Stift
10i|Minigolf|Rolle einen weichen Ball durch ein selbst gebautes Tor aus Pappe.|Ein Spielversuch|Softball, Pappe
10|Superkraft|Erfinde eine völlig unpraktische Superkraft und finde einen Einsatz dafür.|Eine originelle Lösung
15g|Was fehlt?|Legt zehn Dinge aus. Eine Person schaut weg, die andere nimmt eines weg. Ratet abwechselnd.|Zwei Runden|Zehn kleine Dinge
10|Monsterstimmen|Lies eine alltägliche Notiz mit drei verschiedenen Fantasiestimmen vor.|Drei Stimmen|Notiz
15oA|Hüpfmuster|Zeichne mit Kreide auf einer erlaubten freien Fläche Felder und hüpfe nach Lust hindurch.|Ein ausprobiertes Muster|Straßenkreide
15S|Inselrätsel|Erfinde für einen Ort auf der Insel drei Hinweise, die seinen Namen nicht verraten.|Drei Hinweise|Notizbuch
30!g|Schatzsuche|Verstecke einen kleinen Gegenstand im Zimmer und leite eine vertraute Person mit Rätseln dorthin.|Eine gelöste Suche|Zettel, Gegenstand
30!i|Kettenreaktion|Stelle eine kurvige Dominoreihe mit einer Verzweigung auf und teste sie.|Eine getestete Reihe|Dominosteine
45!g|Improtheater|Zieht Zettel mit erfundenen Rollen und Orten. Spielt spontan drei kurze Szenen.|Drei Szenen|Zettel, Stifte
60!g|Spielenachmittag|Probiert gemeinsam ein neues altersgerechtes Gesellschaftsspiel aus und erklärt euch die Regeln.|Eine Spielrunde|Gesellschaftsspiel
90!E|Eigener Rätselpfad|Entwirf über mehrere Tage eine Geschichte mit Bilderrätsel, Suchaufgabe und Lösungswort. Teste alle Hinweise.|Ein lösbarer Rätselpfad|Papier, Stifte
`)

// Neue Kapitel werden unten angehängt. So bleiben alle bisherigen IDs stabil.
section('Strategie und Logik',1,'iLN',`
10|Fähre für fünf|Eine Fähre trägt zwei Menschen. Alle können sie steuern. Wie viele Überfahrten braucht eine Fünfergruppe mindestens? Lege die Fahrten mit Spielsteinen nach.|Ein Ablauf mit Rückfahrten|Fünf Spielsteine
15|Drei Kisten|Beschrifte Kisten mit Apfel, Birne, Mix. Alle Schilder sind falsch. Aus welcher Kiste musst du eine Frucht ziehen, um alle richtig zuzuordnen?|Eine begründete Wahl|Papier
25|Schon wieder Stau|Zeichne zwei Wege von einem Dorf zum Hafen. Baue einen Umweg ein, sodass jedes Haus auch nach einer Brückensperre erreichbar bleibt.|Ein geprüftes Wegenetz|Papier, Stift
30!|Der Rat von Greenhaven|Entwirf eine Regel für die Verteilung von zehn Marktständen auf drei Gilden unterschiedlicher Größe. Teste sie, wenn eine vierte hinzukommt.|Eine Regel und ein Grenzfall
20g|Rätsel auf Bestellung|Erfindet füreinander ein Rätsel mit genau drei Hinweisen. Überprüft, ob mehrere Lösungen möglich sind.|Eine eindeutige Lösung
60!W|Das eigenwillige Schachbrett|Erfinde eine friedliche Schachfigur mit einem neuen Zugmuster. Teste an zwei Tagen, welche Felder sie erreichen kann.|Eine Spielregel und ein Testplan|Schachbrett oder Papier
`)
section('Philosophie',2,'bLN',`
5|Geliehene Zeit|Würdest du einen Tag wiederholen, auch wenn du dabei nichts verändern kannst? Begründe deine Antwort.|Ein Gedanke
10|Das reparierte Schiff|Alle Bretter eines Schiffs werden ersetzt. Ist es noch dasselbe Schiff? Finde einen Vergleich aus deinem Alltag.|Ein Vergleich
15|Glück oder Glücksgefühl|Erfinde zwei Figuren, die unter einem guten Leben etwas völlig anderes verstehen. Worin wären sie sich trotzdem einig?|Eine Gemeinsamkeit
20g|Gerecht geteilt|Diskutiert mit einer vertrauten Person, wann eine gleiche Aufteilung ungerecht wäre. Tauscht eure Perspektiven.|Ein Gegenbeispiel
30!K|Der letzte Traum|Schreibe einen kurzen Dialog über eine Welt, in der nur eine Person träumen kann. Wer darf über ihre Träume bestimmen?|Eine Szene mit zwei Sichtweisen|Notizbuch
45!W|Gedankenlabor|Halte an drei verschiedenen Tagen einen Moment fest, in dem du etwas schön fandest. Entwickle daraus deine eigene Definition von Schönheit.|Eine persönliche Definition|Notizbuch
`)
section('Geschichte',2,'bLN',`
10|Unsichtbare Arbeit|Betrachte ein Bild von einem historischen Marktplatz. Welche Arbeit musste schon vor Öffnung des Markts getan werden?|Eine begründete Vermutung|Geschichtsbuch
15|Zeitreise mit Gepäck|Wähle einen Gegenstand von heute. Recherchiere, welche Alternative es vor hundert Jahren gab.|Ein Vergleich mit Quelle|Buch oder Recherchezugang
20|Wappen lesen|Suche ein historisches Stadtwappen und finde heraus, was sein auffälligstes Bild bedeutet.|Eine belegte Symbolerklärung|Stadtchronik oder Recherchezugang
30!K|Eine Nachricht reist|Zeichne nach, wie eine mittelalterliche Nachricht von einer Handelsstadt zur nächsten gekommen sein könnte. Markiere Unsicherheiten.|Eine kommentierte Route|Atlas, Stift
45!|Zwei Stimmen|Lies zwei unterschiedliche Darstellungen eines historischen Ereignisses. Was wird jeweils ausgelassen und wer erzählt?|Ein Vergleich mit Quellen|Zwei Darstellungen
180!o|Spuren einer Epoche|Plant mit einer vertrauten Begleitung eine kostenlose Route zu öffentlichen Gebäuden aus einer Epoche. Prüft Wege und Pausen vorab. Haltet vor Ort ein Baudetail im Bild fest.|Eine Skizze mit zeitlicher Einordnung|Papier, Stift|Sichere Begleitung und erreichbare Gebäude
`)
section('Politik',2,'bLN',`
10|Wo wird entschieden?|Finde auf einer offiziellen Informationsseite oder im Schulbuch heraus, wer über öffentliche Spielplätze entscheidet.|Eine Zuständigkeit geklärt|Schulbuch oder Recherchezugang
15|Die leere Parkbank|Ein fiktiver Stadtrat hat Geld für Sitzbänke oder Schattenbäume. Erkläre je einen guten Grund für beide Ideen.|Zwei Argumente
20|Frei erfundene Verfassung|Gib einer erfundenen Insel drei Grundrechte. Wie könnten Bewohner erkennen, ob eines missachtet wurde?|Drei konkrete Beispiele
25g|Mehrheit und Minderheit|Simuliert eine Abstimmung über einen Ausflugsort. Findet anschließend eine Lösung, die auch die kleinste Gruppe einbezieht.|Ein Kompromiss
30!|Vom Vorschlag zum Gesetz|Zeichne aus deinem Schulbuch den Weg einer Gesetzesidee durch die Institutionen deines Landes nach.|Ein Diagramm mit Stationen|Schulbuch, Papier
45!W|Morgenblatt|Vergleiche, wie zwei seriöse Nachrichtenquellen über dasselbe öffentliche Ereignis berichten. Schreibe später eine eigene sachliche Überschrift.|Eine nachvollziehbare Überschrift|Zwei Artikel
`)
section('Naturwissenschaften',1,'bLN',`
5|Warum ist der Himmel blau?|Suche in einem Wissensbuch eine Erklärung zur Lichtstreuung. Formuliere einen Satz für ein jüngeres Kind.|Eine verständliche Erklärung|Wissensbuch
10|Was schwimmt?|Lege einen geschlossenen Deckel und einen kleinen Stein in eine Schüssel Wasser. Vermute zuerst, was passiert und warum.|Eine Beobachtung mit Vermutung|Schüssel, Wasser, Deckel, Stein
15|Der Schatten eines Würfels|Leuchte mit einer gewöhnlichen Taschenlampe aus verschiedenen Richtungen auf einen Spielwürfel. Wie verändert sich der Schatten?|Zwei Schattenformen verglichen|Taschenlampe, Spielwürfel
20K|Miniatursonnensystem|Nutze Papierpunkte, um ein Modell des Sonnensystems zu legen. Welche Abstände sind im Modell stark verzerrt?|Ein Modell mit Erklärung|Papier, Planetenübersicht
40!W|Wurzeln am Fenster|Beobachte einige Tage, wie eine geeignete Saat auf feuchtem Papier keimt. Zeichne die ersten Veränderungen, ohne etwas zu probieren.|Zwei Entwicklungsskizzen|Saat, Papier, flache Schale
45!|Eine Erfindung und ihr Irrtum|Erkunde eine wissenschaftliche Entdeckung. Welche frühere Erklärung konnte sie verbessern?|Eine korrigierte Annahme mit Quelle|Sachbuch oder Recherchezugang
`)
section('Fotografie',4,'bFK',`
5|Die kleinste Bühne|Fotografiere einen eigenen Alltagsgegenstand so nah, dass er wie eine Landschaft aussieht.|Ein ungewöhnlicher Ausschnitt|Kamera
10|Nur eine Farbe|Finde ein Motiv mit verschiedenen Tönen derselben Farbe. Verändere den Winkel, bis sich die Töne klar unterscheiden.|Ein monochromes Foto|Kamera
15|Das Porträt ohne Gesicht|Erzähle durch ein Stillleben von einer erfundenen Figur. Vermeide persönliche Daten im Bild.|Ein erzählendes Foto|Kamera, Gegenstände
20o|Linien durch die Stadt|Fotografiere von einem sicheren Fußweg aus Linien an einer Fassade, die den Blick lenken. Lass Menschen, Kennzeichen und Hausnummern aus dem Bild.|Eine Aufnahme mit Fluchtpunkt|Kamera
30!|Eine Geschichte ohne Worte|Stelle mit Papierfiguren eine Begegnung, ein Missverständnis und eine Lösung in drei Bildern dar.|Eine dreiteilige Fotoserie|Papier, Kamera
60!W|Lichtarchiv|Fotografiere dasselbe Stillleben morgens und nachmittags. Wähle die passendere Stimmung für ein Buchcover.|Zwei Bilder und eine Wahl|Kamera
`)
section('Literatur',2,'bFR',`
5|Buch auf Probe|Lies die erste Seite eines unbekannten Buches. Welches Wort gibt dir einen Hinweis auf die Stimmung?|Ein Schlüsselwort|Buch
10K|Eine Tür später|Denk dir für eine Buchfigur einen anderen Ausgang aus, der schon bei der ersten Entscheidung beginnt.|Ein alternatives Ende|Bekannte Geschichte
15K|Brief an eine Nebenfigur|Schreibe einer Nebenfigur über etwas, das sie im Buch übersehen hat. Der Brief bleibt bei dir.|Ein fiktiver Brief|Papier
20N|Der unzuverlässige Erzähler|Finde eine Textstelle, an der der Erzähler möglicherweise irrt. Welche andere Deutung passt?|Eine zweite Lesart|Erzählung
30!K|Ein Ort, zwei Stimmen|Beschreibe denselben Bahnhof aus der Sicht einer ankommenden und einer abreisenden Person.|Zwei Miniaturen|Notizbuch
90!W|Eine Anthologie für Regentage|Wähle im Lauf einer Woche kurze Texte zum Thema Regen. Schreibe für jeden eine eigene knappe Leseempfehlung.|Eine private Lesesammlung|Bücher, Papier
`)
section('Programmierung',4,'iLN',`
10|Roboterfrühstück|Entwirf auf Papier sehr genaue Anweisungen zum Decken eines Tischs. Wo müsste ein Roboter nachfragen?|Eine verbesserte Anweisung|Papier
15|Tage in Sekunden|Schreibe eine kleine Funktion, die Tage in Sekunden umrechnet. Teste null und einen halben Tag.|Zwei geprüfte Ergebnisse|Editor
20|Rasterkunst|Stelle ein eigenes Wappen mit Nullen und Einsen dar. Lass ein kleines Programm es als Textbild anzeigen.|Ein gedrucktes Symbol|Editor
30!|Mini-Wörterbuch|Baue ein lokales Wörterbuch für fünf erfundene Wörter. Plane auch eine Antwort für unbekannte Wörter.|Eine getestete Suche|Editor
45!K|Verzweigter Wald|Schreibe ein kleines Textabenteuer mit zwei Entscheidungen und verschiedenen Enden. Spiele jeden Weg einmal durch.|Ein lokales Mini-Spiel|Editor
90!W|Digitales Herbarium|Programmiere über mehrere Sitzungen eine lokale Pflanzenliste mit Suche und Sortierung. Verwende erfundene Beispiele statt Standortdaten.|Zwei getestete Funktionen|Editor
`)
section('Handwerk',4,'iFK',`
10|Papierecke|Falte aus einem quadratischen Blatt ein Lesezeichen für eine Buchecke. Probiere aus, ob es fest genug sitzt.|Ein passendes Lesezeichen|Papier, Buch
15|Geschenkband aus Resten|Flechte drei kurze Stoffreste zu einem wiederverwendbaren Band für ein Buchgeschenk.|Ein geflochtenes Band|Stoffstreifen
20|Ein Haus mit Licht|Baue ein kleines Papierhaus mit Fensteröffnungen aus gefalteten Streifen. Beleuchte es nur mit einer LED-Leuchte.|Ein leuchtendes Modell|Papier, Klebeband, LED
25|Standfest|Falte einen Tischhalter für eine Postkarte. Verändere seine Grundfläche, bis die Karte stehen bleibt.|Ein funktionierender Halter|Karton, Karte
45!|Stadt aus Verpackungen|Gestalte aus sauberen Pappverpackungen eine kleine Altstadt mit Durchgang und Platz.|Ein Modell mit Weg|Leere Schachteln, Stifte
90!W|Ein Spiel zum Mitnehmen|Gestalte ein faltbares Spielbrett aus Stoff oder Karton. Plane eine Tasche für die Spielfiguren ein.|Ein tragbares Set|Karton, Papier, Klebeband
`)
section('Abenteuer',8,'oFN',`
15|Kleine Wegvariante|Gehe am Tag auf einem vertrauten öffentlichen Weg eine andere sichere Schleife. Was hast du bisher übersehen?|Ein neuer Blick
30!|Der schönste Sitzplatz|Teste auf einem bekannten Parkweg zwei Sitzgelegenheiten. Welche Aussicht würdest du einer Romanfigur zeigen?|Eine begründete Wahl
60!g|Farbreise|Wählt eine Farbe und geht auf einem bekannten öffentlichen Weg auf Motivsuche. Skizziert eure schönste Entdeckung.|Eine gemeinsame Skizze|Stifte, Papier
180!g|Bibliotheksexpedition|Plant mit Begleitung einen Ausflug zur erreichbaren Bibliothek. Prüft Öffnungszeiten und kostenfreien Zutritt vorab. Zeigt euch dort je ein unerwartetes Buch.|Zwei Fundstücke vorgestellt||Passende Öffnungszeiten und sichere Hin- und Rückfahrt
210!g|Der Tag am Fluss|Plant bei geeignetem Wetter einen begleiteten Ausflug auf einem sicheren öffentlichen Uferweg mit Pausen. Beobachtet vom Weg aus die Strömung und skizziert eine Flussbiegung.|Eine Landschaftsskizze|Notizbuch|Erreichbarer Uferweg mit Abstand zum Wasser
180!gW|Stadtführer für einen Samstag|Entwerft im Voraus eine kostenfreie Route zu zugänglichen Kulturorten. Prüft Erreichbarkeit, Öffnungszeiten und Pausen. Probiert sie am Wochenende mit Begleitung aus.|Eine erprobte Route|Stadtplan|Kostenlose öffentliche Ziele
`)
section('Brettspiele',8,'iFK',`
10|Die kürzeste Erklärung|Erkläre ein bekanntes Brettspiel in drei Sätzen. Was müsste jemand wissen, um sofort mitzumachen?|Eine Kurzregel|Brettspiel
15g|Stumme Runde|Spielt ein vertrautes kooperatives Spiel für eine Runde ohne Worte. Sprecht danach über hilfreiche Gesten.|Eine besprochene Runde|Kooperatives Spiel
25|Neues Spielfeld|Entwirf für ein vorhandenes Spielbrett einen alternativen Weg, der zwei gleich lange Routen bietet.|Eine getestete Alternative|Brettspiel, Papier
30!g|Zwei gegen die Insel|Verwandelt ein einfaches Laufspiel in ein gemeinsames Rettungsabenteuer. Legt fest, wie das ganze Team gewinnt.|Eine gemeinsame Testpartie|Laufspiel
45!|Die Stadt der Gilden|Erfinde ein Legespiel aus selbst gezeichneten Stadtteilen. Wege sollen durchgängig verbunden sein.|Eine spielbare Regel samt Plättchen|Papier, Stifte
90!gW|Spielewerkstatt|Entwickelt zusammen ein kleines Kartenspiel mit Fantasiefiguren. Spielt an zwei Tagen und verbessert eine missverständliche Regel.|Eine zweite Regelversion|Papier, Stifte
`)
section('Entspannung',0,'bFR',`
5|Warmer Lichtfleck|Suche dir einen Platz mit angenehmem Licht und lass den Blick entspannt ruhen.|Ein Moment für dich
10|Ferien im Kopf|Stelle dir einen Ort vor, an dem du gern eine Weile bleiben würdest. Welche Geräusche wären dort zu hören?|Eine kleine Gedankenreise
15|Geruhsame Wiederholung|Lies eine vertraute Lieblingsszene erneut, einfach weil du sie magst.|Eine Lesepause|Buch
20K|Zeichnen ohne Plan|Lass ohne Vorlage und ohne Bewertung ein Muster auf einem Blatt wachsen. Du kannst jederzeit aufhören.|Eine freie Zeichenpause|Papier, Stift
30!g|Stille Gesellschaft|Verbringe mit jemandem, den du kennst, eine ruhige Zeit. Ihr könnt nebeneinander lesen oder einfach aus dem Fenster schauen.|Eine freiwillige gemeinsame Pause
60!W|Eine Insel der Ruhe|Probiere an verschiedenen Tagen zwei Arten der Erholung aus. Behalte die angenehmere in Erinnerung, ohne sie zu bewerten.|Zwei freie Ruhezeiten
`)

addExpeditions()

