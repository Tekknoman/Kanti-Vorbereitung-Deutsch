# Deutsch Training – Kanti-Aufnahmeprüfung

Vollständiger Quellcode der Übungsplattform für die Oberstufe (7.–9. Klasse) mit 68 Aufgabenblöcken und 568 digitalen Antwortfeldern.

## Lokal starten

Voraussetzung: Python 3. Keine Paketinstallation und kein Build nötig.

1. Repository klonen und den Projektordner öffnen.
2. Im Projektordner ausführen:

   ```bash
   python -m http.server 8000 --directory dist
   ```

   Unter Windows gegebenenfalls `py -m http.server 8000 --directory dist` verwenden.

3. Im Browser http://localhost:8000 öffnen.

Der Webserver ist nötig, da die Anwendung den Aufgabenkatalog per fetch lädt.

## Orientierung

- [AGENTS.md](AGENTS.md) – verbindliche Arbeitsanweisungen für Codex.
- [PROJEKTBESCHREIBUNG.md](PROJEKTBESCHREIBUNG.md) – fachliche Anforderungen, Ist-Zustand, Datenvertrag, Erweiterungsablauf und Abnahmecheckliste.
- `dist/` – direkt lauffähige Web-App.
- `quellen/` – die zehn ausschliesslich lokal aufbewahrten Dossiers zur fachlichen Kontrolle; ausserhalb des veröffentlichten Webverzeichnisses.
- `.openai/hosting.json` – ursprüngliche Site-Zuordnung.

Die bestehende Site ist unter https://deutsch-training-kanti.sazael000.chatgpt.site veröffentlicht (ursprünglich privat). Der ZIP-Export ist eine eigenständige Arbeitskopie von Version 1. Änderungen daran werden lokal vorgenommen. Eine Veröffentlichung auf der bestehenden Site erfordert später eine autorisierte Verbindung zum ursprünglichen Site-Repository. Weder Zugangsdaten noch persönliche Lernfortschritte befinden sich im ZIP.

## GitHub Pages und Lernstand

Ein Push auf `prod` prüft den Katalog und die JavaScript-Syntax und veröffentlicht nur `dist/` auf [GitHub Pages](https://tekknoman.github.io/Kanti-Vorbereitung-Deutsch/). Die Word-Dossiers bleiben lokal. Die Projektbeschreibung dokumentiert den ursprünglichen ZIP-Bestand.

Vor dem Wechsel auf der bisherigen Website unter «Fortschritt» die «Sicherung herunterladen». Auf GitHub Pages unter «Fortschritt» mit «Sicherung laden» importieren. Der Import ersetzt nach Bestätigung den dortigen Stand. Diesen bei Bedarf vorher separat sichern. Weitere Deployments am selben Ursprung verwenden weiterhin `deutsch-training-v1`.

## Weitere Prüfungen

Abschnitte 6 und 7 der Projektbeschreibung beachten. Nach fachlicher Prüfung neue IDs mit `python3 tests/catalog.py --extend` ergänzen und die Änderungen an `tests/fields-v1.json` kontrollieren. `python3 tests/catalog.py` prüft unter anderem die bisherigen IDs und die Reihenfolge der Feldbeschriftungen. Bei geänderter Bedeutung trotz gleicher Beschriftung ist weiterhin eine neue ID oder eine getestete Migration nötig.
