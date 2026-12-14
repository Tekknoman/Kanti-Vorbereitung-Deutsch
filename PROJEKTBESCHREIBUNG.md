# Deutsch Training – Projektbeschreibung und Erweiterungsvertrag

**Stand:** Export der veröffentlichten Version 1 vom 9. Dezember 2026, dokumentiert am 14. Dezember 2026.
**Zielgruppe:** Schülerinnen und Schüler der Oberstufe, Sekundarstufe I (7.–9. Klasse), insbesondere Kanti-Aufnahmeprüfung in der Schweiz.
**Ziel:** Selbstständige, gezielte Vorbereitung mit Original-Prüfungsaufgaben, unmittelbarer Rückmeldung und langfristig nachvollziehbarem Übungsfortschritt.

## 1. Fachliche Anforderungen

Die Lernenden sollen alle vorhandenen Aufgaben interaktiv bearbeiten können. Sie wählen gezielt einen Themenbereich, ein Unterthema, einen Übungstyp und/oder ihren Bearbeitungsstand. Sie können eine einzelne Aufgabe öffnen oder eine gefilterte Übungsrunde starten. Die Originalaufgabe bleibt neben den Antwortfeldern sichtbar und kann vergrössert werden. Die Antwortfelder folgen der Reihenfolge des Originals. Für Tabellen, Lücken, Auswahlaufgaben und Zuordnungen müssen Zeilen und Spalten eindeutig zugeordnet sein.

Bei objektiv überprüfbaren Aufgaben erhalten die Lernenden pro Teilantwort Rückmeldung und bei Fehlern die hinterlegte Lösung. Freie Formulierungen, komplexe Umformungen und andere offene Aufgaben dürfen als Musterlösungsvergleich behandelt werden, wenn eine faire automatische Bewertung nicht zuverlässig möglich ist. Eine solche Teilantwort zählt als bearbeitet, aber trägt keine Punkte zur automatischen Trefferquote bei.

Der Fortschritt soll auf Ebene der Gesamtplattform, des Themas und des Unterthemas erkennbar sein. Die Lernenden sollen erledigte Aufgaben, die Trefferquote und Aufgaben mit Fehlern unterscheiden können. Sie können gezielt Aufgaben mit Fehlern erneut bearbeiten. Beim Schliessen und erneuten Öffnen derselben Website im selben Browser bleiben Eingaben und letzte Ergebnisse erhalten. Ein Export/Import ermöglicht den freiwilligen Transfer zwischen Geräten.

Die App soll ohne technische Vorkenntnisse bedienbar sein. Einheitliches Layout, übersichtliche Navigation, mobile Nutzbarkeit, gut lesbare Originalausschnitte, verständliche Rückmeldung und Schweizer Rechtschreibung sind wesentliche Anforderungen.

## 2. Aktueller Bestand

Alle zehn Originaldossiers befinden sich unter `quellen/`. Sie bestehen überwiegend aus eingebetteten Bildausschnitten. Die 68 Originalausschnitte wurden in die App aufgenommen.

| Themenbereich | Aufgabenblöcke |
|---|---:|
| Vier Fälle | 5 |
| Fremdwörter und Wortschatz | 11 |
| Komma | 5 |
| Konjunktionen/Präpositionen | 9 |
| Morpheme | 6 |
| Rechtschreibung | 6 |
| Redewendungen und Sprichwörter | 6 |
| Satzglieder | 6 |
| Verben | 10 |
| Wortarten | 4 |
| Gesamt | 68 |

Der Katalog beinhaltet 568 Antwortfelder. Ein Aufgabenblock kann mehrere Teilantworten enthalten. Die Aufgabe 09-10 entspricht einer im Verbdossier erneut vorkommenden Aufgabe; sie wurde übernommen, um den Quellbestand vollständig abzubilden. Das Dossierjahr ist in der Quellenbezeichnung 2021–2026 enthalten. Ein konkretes Prüfungsjahr pro Aufgabe ist derzeit nicht zuverlässig erfasst.

## 3. Architektur

| Pfad | Verantwortung |
|---|---|
| dist/index.html | Seitengerüst, Hauptnavigation, Dialog für Bildvergrösserung |
| dist/style.css | Gemeinsames Erscheinungsbild, responsive Darstellung und Feedbackzustände |
| dist/app.js | Laden des Katalogs, Routing, Filter, Übungsansicht, Bewertung, Statistik, Speicherung, Backup |
| dist/aufgaben.json | Zentraler Aufgabenkatalog mit Aufgaben- und Antwortdefinitionen |
| dist/bilder/*.png | Originalausschnitte, über relative Pfade referenziert |
| quellen/*.docx | Originaldossiers für Erfassung und fachliche Kontrolle |
| .openai/hosting.json | Konfiguration des ursprünglichen ChatGPT-Sites-Projekts |

Der aktuelle Stand benötigt keinen Backenddienst, keine Datenbank, keine Node-Pakete und keinen Build-Schritt. Die Web-App läuft direkt aus `dist/` auf einem statischen HTTP-Server. Die Navigation nutzt Hash-Routen: `#lernen`, `#fortschritt`, `#aufgabe/<id>` und `#themen`. Die Themen und Filter entstehen aus den Daten, nicht aus je einer hart codierten Seite pro Prüfungsjahr. Die Farbe der aktuell zehn Themen wird in der App anhand der Reihenfolge der Themen festgelegt. Bei einer späteren Änderung der Katalogreihenfolge oder zusätzlichen Themen ist eine stabile Farbzuordnung sinnvoll.

## 4. Datenvertrag für Aufgaben

Die JSON-Datei besteht aus einem Array von Aufgabenobjekten. UTF-8 verwenden. Beispiel (nur Illustration, keine zusätzliche Aufgabe):

```json
{
  "id": "01-01",
  "topic": "Vier Fälle",
  "sub": "Fälle bestimmen",
  "kind": "Auswahl",
  "source": "4 Fälle Kanti 21 - 26.docx",
  "page": 1,
  "image": "bilder/01-01.png",
  "instruction": "Bestimme den Fall.",
  "fields": [
    {
      "label": "ein Gespräch",
      "answers": ["Akkusativ"],
      "options": ["Nominativ", "Genitiv", "Dativ", "Akkusativ"]
    }
  ]
}
```

### Aufgabe

| Feld | Bedeutung |
|---|---|
| id | Eindeutige, dauerhaft stabile Zeichenkette; Grundlage der Navigation und Lernstandzuordnung |
| topic | Bestehendes kanonisches Hauptthema |
| sub | Fachliches Unterthema innerhalb des Hauptthemas |
| kind | Übungstyp als wiederverwendbare Bezeichnung |
| source | Exakter Name des Quelldossiers; später bei Bedarf zusätzliche strukturierte Quellenmetadaten |
| page | Im Ist-Bestand laufende Nummer des Aufgabenblocks im Dossier, nicht physische Word-Seitennummer |
| image | Optionaler relativer Bildpfad innerhalb dist/ |
| prompt | Optionaler Aufgabentext für textbasierte Aufgaben |
| instruction | Optionaler Zusatzhinweis oberhalb der Antwortfelder |
| fields | Geordnete, nicht leere Liste der interaktiven Teilantworten |

### Antwortfeld

| Feld | Bedeutung |
|---|---|
| label | Eindeutige Beschriftung im Kontext, entsprechend der Teilaufgabe |
| answers | Nicht leeres Array mit erlaubten Lösungszeichenketten; bei review ist Eintrag 1 die Musterlösung |
| options | Optionales Array eindeutiger Auswahlwerte; alle zulässigen Lösungen müssen darin vorkommen |
| strict | Optional true; Gross-/Kleinschreibung sowie Satzzeichen werden berücksichtigt |
| review | Optional true; offenes Textfeld mit Musterlösungsvergleich, keine automatische Punktevergabe |

Die bestehenden Übungstypen sind Auswahl, Zuordnung, Lücken ergänzen, Gruppen bestimmen, Fehler korrigieren, Verbformen bilden, Sätze formulieren, Sätze umformen und Zeichensetzung. Diese Werte nach Möglichkeit beibehalten und nicht für jede neue Prüfung umbenennen.

**Besonderheit des Ist-Bestands:** Einige Thema-Strings enthalten Leerzeichen am Ende oder beim Schrägstrich (z.B. `Komma `, `Verben `, `Konjunktionen/ Präpositionen`). Die aktuelle App filtert anhand exakter String-Gleichheit. Für neue Aufgaben bestehende Werte exakt wiederverwenden oder eine bewusste, katalogweite Normalisierung aller betroffenen Einträge mit Funktionstest durchführen. Keinesfalls parallele Varianten derselben Kategorie einführen. Die bestehenden Aufgaben-IDs bleiben auch bei Kategorienormalisierung erhalten.

## 5. Bewertung und Fortschrittslogik

Die einfache aktuelle Bewertungsfunktion normalisiert Unicode (NFC), trimmt Rand-Leerzeichen und vereinheitlicht zusammenhängenden Whitespace. Sofern strict nicht aktiv ist, wird zusätzlich die Gross-/Kleinschreibung ignoriert und Satzschlusszeichen (. ! ?) am Ende entfernt. Weitere Varianten müssen in answers explizit hinterlegt werden. Bei Auswahlfeldern werden Lösung und Auswahlwerte direkt nach derselben Normalisierung verglichen. Ein komplett leeres Feld verhindert die Abgabe; bei Wortartaufgaben mit leerer Originalzeile wird die explizite Auswahl «–» genutzt.

Der lokale Speicher hat den Schlüssel `deutsch-training-v1` und folgendes Format:

```json
{
  "version": 1,
  "last": "01-01",
  "drafts": {"01-01": ["Akkusativ", "Dativ"]},
  "results": {"01-01": [true, false]}
}
```

Das Beispiel ist schematisch. Ein gespeichertes Ergebnis muss immer genau so viele Einträge enthalten wie die zugehörige Aufgabe Antwortfelder hat.

- drafts: letzte Eingaben pro Aufgabe, nach Feldindex.
- results: letzte ausgewertete Antworten pro Aufgabe, nach Feldindex; true = richtig, false = falsch, null = offene Antwort zum Selbstvergleich.
- last: zuletzt geöffnete Aufgabe, für «Weiterüben».
- Aufgabenstatus: «Zum Wiederholen» hat Priorität, wenn die letzte Auswertung mindestens einen Fehler enthält; andernfalls «Bearbeitet» bei vorhandener Auswertung; «In Arbeit» bei Entwurf; sonst «Offen».
- Trefferquote: Anzahl true / Anzahl true + false über die letzte Auswertung aller zugehörigen Aufgaben, auf ganze Prozent gerundet. Null-Werte und nicht bearbeitete Aufgaben werden nicht eingerechnet.
- Bearbeitungsquote: Anzahl Aufgaben mit einem Ergebnis / Anzahl verfügbarer Aufgaben. Offene Vergleichsaufgaben zählen nach Abgabe zur Bearbeitungsquote.
- Eine erneute Abgabe ersetzt das letzte Ergebnis. Es existiert derzeit keine Historie der vorherigen Versuche.
- Backup-Import validiert Version, bekannte Aufgaben-IDs, Feldanzahl der Ergebnisse und erlaubte Datentypen; er ersetzt nach Bestätigung den lokalen Lernstand.

Der Speicher ist pro Browserprofil und Website-Origin getrennt. Ein anderer Browser, Gerätewechsel oder Löschen der Website-Daten kann einen anderen bzw. leeren Stand ergeben. Der JSON-Export ist die vorgesehene Sicherung. Eine automatische geräteübergreifende Synchronisation, Konten, Klassenverwaltung, Lehrpersonen-Dashboard oder zentrale Benotung sind derzeit nicht implementiert.

## 6. Erweiterung mit weiteren Prüfungen und Jahrgängen

### 6.1 Importprozess

1. Neues Quelldokument unter quellen/ ablegen, mit eindeutiger Herkunftsbezeichnung. Originale unverändert sichern.
2. Alle Aufgabenblöcke inventarisieren. Prüfen, ob Word-Absätze, Tabellen, PDF-Text oder Bilder vorliegen. Bei Bildern die Originalreihenfolge beim Export erhalten. OCR dient zur Orientierung und muss mit der Originaldarstellung abgeglichen werden.
3. Pro Aufgabenblock Thema, Unterthema und Übungstyp zuordnen. Vorhandene Kategorien bevorzugen. Nur fachlich neue Inhalte rechtfertigen eine neue Kategorie.
4. Jede Teilaufgabe mit Label, passenden Antwortfeldern, Lösungen und zulässigen Varianten erfassen. Bei Zuordnungen und Tabellen Reihenfolge und Bezugsgrössen eindeutig halten.
5. Einen neuen Originalausschnitt mit eindeutigem Dateinamen unter dist/bilder/ ablegen oder bei textbasierten Aufgaben prompt verwenden. Quelle vollständig referenzieren.
6. Gegen vorhandene Aufgaben auf Duplikate prüfen. Exakte Wiederholungen kenntlich machen und bei Bedarf eine spätere Duplikatstrategie definieren, damit der Lernstand nicht künstlich verzerrt wird.
7. Neue Aufgabe mit neuer stabiler ID am Katalog ergänzen. Bestehende IDs, Daten und Antwortreihenfolgen nicht verändern.
8. Inhalt und Technik validieren und eine Liste mit Anzahl der hinzugekommenen Aufgabenblöcke, Teilaufgaben, neuen Kategorien, Dubletten und ungeklärten Stellen liefern.

### 6.2 Identität bei wachsenden Beständen

Die ersten 68 IDs sind zweistellig nach ursprünglicher Themennummer und Aufgabennummer strukturiert. Sie sind unveränderliche Schlüssel. Neue IDs müssen kollisionsfrei sein. Für künftige Importe empfiehlt sich ein eindeutiger, quellenbezogener Schlüssel wie `kanti-2027-verben-01`, vorausgesetzt das Jahr ist in der Quelle garantiert und der Schlüssel wird nie mehr umbenannt.

Ein Prüfungsjahr, Prüfungsname oder Prüfungsteil kann künftig als optionales strukturiertes Feld (z.B. examYear, examId) ergänzt werden. Falls mehrere Prüfungen oder Klassenstufen hinzukommen, kann die bestehende Filteransicht um eine entsprechende Auswahl erweitert werden. Der derzeitige Katalog enthält diese optionalen Felder noch nicht. Alte Aufgaben dürfen nicht mit geratenen Jahreszahlen etikettiert werden. Das fachliche Thema ist unabhängig vom Prüfungsjahr.

### 6.3 Änderungen und Migration

Bei einer reinen stilistischen Korrektur, Quellenpräzisierung oder weiteren gleichwertigen Lösungsvariante bleibt die ID erhalten. Bei fachlich geänderten Aufgaben oder Umordnung von Antwortfeldern unter einer bestehenden ID sind bisherige Antworten nicht mehr eindeutig zuordenbar. Verwende eine neue ID oder implementiere eine explizite Migration alter Antworten und Ergebnisse. Das gleiche gilt bei geänderter Feldanzahl. Entferne bestehende Aufgaben nur auf ausdrücklichen Wunsch und dokumentiere die Auswirkung auf Fortschritt und Backups.

Bei einer Lösungskorrektur mit geänderter Bewertung prüfe, ob vorher gespeicherte Ergebnisse aus vorhandenen Entwürfen neu berechnet oder als veraltet markiert werden sollen. Der aktuelle Code übernimmt letzte Ergebnisse bei gleichbleibender Feldanzahl, ohne die gespeicherten Antworten erneut zu bewerten. Deshalb ist bei fachlichen Korrekturen eine bewusste Migrationsentscheidung notwendig. Eine zukünftige Version kann das Datenmodell um stabile Feld-IDs, Inhaltsversion, Versuchsverlauf und Bewertungszeitpunkt erweitern. Migrationen müssen mit alten Daten und Backups getestet werden.

## 7. Qualität und Abnahmecheckliste

- Vollständigkeit: Originaldossier und digitaler Katalog stimmen in allen relevanten Aufgaben und Teilaufgaben überein. Bildausschnitte sind vollständig und auch mobil lesbar.
- Fachlichkeit: Lösungen wurden anhand des Originaltexts geprüft. Schweizer Grammatik, Rechtschreibung und zulässige Antwortvarianten stimmen.
- Konsistenz: Keine doppelten IDs, keine ungültigen Bildpfade, keine leeren Pflichtwerte, keine Antwort ausserhalb vorhandener Auswahlwerte, keine versehentlich neuen Themen durch unterschiedliche Leerzeichen.
- Bedienung: alle Filter einzeln und kombiniert testen. Übungsrunde, vorherige/nächste Aufgabe, Direkteinstieg und Zurücknavigation testen.
- Bewertung: richtige und falsche Antworten, Varianten, strict-Felder, offene Musterlösungen und leere Eingaben testen. Fehlerfeedback und Statistik vergleichen.
- Speicherung: Teilantwort eingeben, Seite neu laden, Eingabe überprüfen, Aufgabe auswerten, neu laden, Fortschritt prüfen und Wiederholung lösen. Alte Sicherung mit ergänztem Katalog importieren, Export und erneuten Import prüfen.
- Responsive Layout: schmaler Bildschirm, Tastaturnavigation, Fokus, lesbare Kontraste und Bildvergrösserung kontrollieren.
- Sicherheit und Datenschutz: Nutzereingaben beim Rendern maskieren, keine Lernstände als öffentliche Daten ablegen. Bei einer zukünftigen Serveranwendung müssen Authentifizierung, Rollen, Datenisolierung, Datenschutz und sichere Speicherung neu entworfen werden.

## 8. Bekannte Grenzen des ersten Standes

Die vorliegenden Word-Dateien enthielten keine separat verifizierten Lösungsdossiers. Die digitalen Lösungen wurden für die erste Plattformversion aus den Aufgaben abgeleitet. Eine unabhängige fachliche Kontrolle sämtlicher 568 Antwortfelder ist noch ausstehend. Vor einer verbindlichen Leistungsmessung müssen die Antworten, Labels, mehrdeutige Varianten und die aus Bildtabellen übernommenen Lösungen geprüft werden. Für Übungszwecke sollten Lernende bei möglicherweise gleichwertigen freien Antworten die Musterlösung vergleichen können.

Das Originalmaterial wird als Bild dargestellt. Offene Aufgaben wie Kommasetzung werden derzeit über Textfelder und Musterlösungen bearbeitet; die Lernenden klicken nicht direkt in den Originaltext. Eine textbasierte und besser zugängliche Darstellung für solche Übungstypen ist eine mögliche spätere Erweiterung. Bei Wortartaufgaben und anderen Tabellen wäre eine stärker auf die jeweilige Zeile bezogene Eingabe sinnvoll. Eine zukünftige Verbesserung darf die Originalquellen und die vorhandenen Fortschrittszuordnungen nicht verlieren.

Die Plattform ist zur persönlichen Übung konstruiert. Der Code und Aufgabenkatalog enthalten die Lösungen auf der Clientseite; für einen überwachten Prüfungsmodus mit geheimen Lösungsdaten wäre eine getrennte serverseitige Bewertung erforderlich. Ein öffentlicher Zugang zur bestehenden Site wurde im ursprünglichen Auftrag nicht freigegeben.

## 9. Veröffentlichung und Projektübergabe

Die rekonstruierte Arbeitskopie stammt aus dem damals veröffentlichten Deployment-Archiv der Site Deutsch Training. ID: appgprj_6b19c45ddb5c8191a852c7a2b0a80939. Ursprünglicher Git-Commit: 300221a03efc3550e236d30a1ac4700ec0c04fe0. Der ZIP-Export enthält den lauffähigen Stand sowie diese ergänzte Dokumentation und die Quelldossiers. Der Ordner dist entspricht dem veröffentlichten Archiv. Die rootseitige Hosting-Konfiguration ist aus dem Archiv wiederhergestellt.

Für die Weiterarbeit lokal ein eigenes Git-Repository anlegen oder die bestehende Site mit autorisiertem Zugriff verbinden. Lokale Änderungen zunächst testen. Zugangsdaten und persönliche Fortschrittsdateien gehören nicht in die Versionsverwaltung. Vor einem Wechsel der Hosting-Adresse Lernende darauf hinweisen, ihren Fortschritt zu exportieren und auf der neuen Adresse zu importieren, da sich der Browser-Origin ändert.
