# Arbeitsanweisungen für Deutsch Training

Lies vor Änderungen die gesamte PROJEKTBESCHREIBUNG.md. Sie beschreibt den Ist-Zustand, den Datenvertrag und die Qualitätsanforderungen.

## Fachlichkeit und Konsistenz

- Zielgruppe: Deutschlernende der Oberstufe (7.–9. Klasse), insbesondere Vorbereitung auf die Kanti-Aufnahmeprüfung in der Schweiz.
- Oberfläche, Aufgabenlabels, Hinweise und Dokumentation auf Deutsch mit Schweizer Rechtschreibung (ss statt Eszett).
- Bei neuen Dossiers alle enthaltenen prüfungsrelevanten Aufgaben und Teilaufgaben vollständig erfassen. Originale und deren Reihenfolge, Hervorhebungen, Nummerierungen und Quellenangaben respektieren.
- Bestehende Themen, Unterthemen und Übungstypen wiederverwenden. Ein neuer Prüfungsjahrgang ist keine neue fachliche Kategorie.
- Keine Aufgabe oder Lösung erfinden, um eine Lücke in der Quelle zu kaschieren. Unleserliche oder unklare Stellen explizit markieren und durch die Lehrperson klären lassen.
- Jede automatisch bewertete Teilantwort fachlich prüfen. Zulässige Varianten aufnehmen und Gross-/Kleinschreibung dort strikt prüfen, wo sie Lernziel ist. Offene Aufgaben mit Musterlösung und Vergleich bewerten; keine willkürliche automatische Fehlerwertung.
- Der aktuelle Katalog enthält keine offiziell geprüften Lösungsschlüssel. Die aus den Aufgaben abgeleiteten Lösungen müssen vor einem benotungsrelevanten Einsatz fachlich kontrolliert werden.

## Technik

- Die App ist statisch und ohne Framework. Halte Inhalte und UI-Logik getrennt. Erweiterungen am Datenmodell müssen einen konkreten Bedarf erfüllen.
- `dist/aufgaben.json` ist die aktuelle Quelle der Wahrheit. `dist/bilder/` enthält die zugehörigen Originalausschnitte. Dossiers gehören in `quellen/`, ausserhalb von `dist/`.
- Jede Aufgaben-ID ist dauerhaft und eindeutig. IDs nie neu nummerieren, recyceln oder aus einer veränderlichen Listenposition ableiten. Ebenso ist die Reihenfolge der Antwortfelder unter einer bestehenden ID stabil.
- Das Fortschrittsformat v1 verwendet Arrays pro ID. Bei geänderter Feldanzahl, Feldreihenfolge oder geänderter fachlicher Bedeutung braucht es eine neue Aufgaben-ID oder eine explizite getestete Datenmigration.
- Erhalte die bestehenden Lernstände, Sicherungsdateien und normalen Bedienabläufe. Erweitere ein Datenformat abwärtskompatibel oder migriere Altbestände.
- Keine personenbezogenen Lernstände in Quellen, Code oder Repository ablegen.
- Prüfe vor Abschluss den Aufgabenkatalog, die Antworten, vorhandene Bilder, die Routen, Filter, Bewertung, Fortschritt nach Reload und Backup-Import/Export. Vergleiche die Anzahl der Quellblöcke und Teilantworten.
- Änderungen in kleinen, überprüfbaren Schritten durchführen. Bestehende fachliche Fehler bei Bedarf gezielt beheben, ohne fremde Aufgaben zu verändern.
- Beim Export vorhandene Site-Zuordnung dokumentieren. Eine lokal geänderte Kopie erst nach entsprechender Anweisung veröffentlichen.
