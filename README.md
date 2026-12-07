# Wartungsprotokoll

**Live-Version:** <https://fc-planung-sb.github.io/wartungsprotokoll/> (GitHub Pages)

Eine einzelne, vollständig clientseitige HTML-Datei (HTML+CSS+JS inline,
keine externen Abhängigkeiten, kein Backend) für die Erfassung von
Wartungseinsätzen: Formular mit dynamisch ladbaren Definitionen
(Anlagentypen, Antworttypen, Assets), Speicherung als JSON-Download,
CSV-Import/Export für Stammdaten, Druckansicht.

Alle im Formular erfassten Wartungsdaten bleiben im Browser des Nutzers
und werden nirgendwo hochgeladen.

## Projektstruktur

```
index.html                     Das eigentliche Tool (ehemals wartungsprotokoll.html)
impressum.html                 Impressum-Platzhalter, siehe "Rechtliches"
datenschutz.html                Datenschutz-Platzhalter, siehe "Rechtliches"
assets/cookie-consent.js       Cookie-Consent-Banner (vanilla JS, keine Dependencies)
schema/wartungsdatei.schema.json  JSON Schema der Wartungsdatei (.json Speichern/Laden)
schema/beispiel-wartungsdatei.json  Beispieldatei passend zum Schema
CLAUDE.md                      Arbeitsregeln für Claude Code (Git Flow, Datenformat)
.github/workflows/html-lint.yml  HTML-Lint-Check (siehe unten)
.htmlvalidate.json             Konfiguration für html-validate
```

`index.html` ist deploybar per Repo-Root, ohne Build-Schritt.

## Dateiformat: Wartungsdatei (JSON)

Das Format der per „Wartungsdatei speichern (.json)“ erzeugten und per
Laden importierbaren Datei ist in
[`schema/wartungsdatei.schema.json`](schema/wartungsdatei.schema.json)
(JSON Schema Draft 2020-12) beschrieben. Damit können Fremdsysteme
importierbare Dateien erzeugen. Pflicht für den Import: `antwortTypen`,
`typen`, `assets`; `erfassung` ist optional. Beispiel:
[`schema/beispiel-wartungsdatei.json`](schema/beispiel-wartungsdatei.json).

## Git-Flow-Workflow

- **`develop`** ist der Arbeits-/Default-Branch für laufende Entwicklung.
- **`master`** ist ausschließlich für Releases. Jeder Merge nach `master`
  löst automatisch ein Cloudflare-Deployment aus (Production-Branch,
  siehe unten).

Ablauf für eine Änderung:

1. Feature-Branch von `develop` abzweigen: `git checkout -b feature/mein-feature develop`
2. Änderungen committen, Branch pushen, PR gegen `develop` öffnen.
3. Nach Review: PR in `develop` mergen.
4. Für einen Release: PR **`develop` → `master`** öffnen und mergen.
   Dieser Merge geht automatisch live.

### Aktueller Status: `master` zeigt eine Under-Construction-Seite

Bis zum eigentlichen Go-Live (u.a. bis Impressum/Datenschutz mit echten
Angaben befüllt sind) hat `master` ein bewusst abweichendes `index.html`
(einfacher "Seite wird vorbereitet"-Hinweis statt des vollständigen Tools).
`develop` enthält weiterhin das vollständige Tool und ist über den
Cloudflare-Preview-Link testbar.

**Wichtig:** Solange sich `index.html` zwischen `master` und `develop`
unterscheidet, würde ein normaler PR-Merge `develop → master` die
Under-Construction-Seite **nicht** automatisch ersetzen (Git übernimmt bei
einem einseitig geänderten File die Version der Zielseite, hier also die
von `master`). Der eigentliche Go-Live ist daher ein bewusster, expliziter
Schritt statt eines normalen Merges, z.B.:

```
git checkout master
git checkout develop -- .
git add -A
git commit -m "Go live: Wartungsprotokoll freischalten"
git push origin master
```

Ab diesem Zeitpunkt sind `master` und `develop` inhaltlich wieder gleich
und normale `develop → master`-Release-PRs funktionieren wie oben
beschrieben.

## Hosting: Cloudflare (Workers Static Assets)

Cloudflare hat den Git-Connect-Flow im Dashboard inzwischen auf **Workers
mit Static Assets** umgestellt (der klassische "Pages: Framework preset
None"-Weg ist in neuen Projekten nicht mehr die Standardansicht). Für rein
statisches Hosting ohne eigene Worker-Logik ist das funktional gleichwertig
– die Konfiguration liegt jetzt aber in [`wrangler.jsonc`](wrangler.jsonc)
statt in Build-Output-Directory-Feldern im Dashboard.

Das Repo wird selbst über das Cloudflare-Dashboard verbunden. Kurzanleitung:

1. Cloudflare-Dashboard → **Workers & Pages** → **Create application** →
   GitHub-Repo auswählen und autorisieren.
2. Im Setup-Screen ("Set up your application"):
   - **Project name:** z.B. `wartungsprotokoll` (muss zum `name`-Feld in
     `wrangler.jsonc` passen)
   - **Build command:** leer lassen (kein Build nötig)
   - **Deploy command:** Standard `npx wrangler deploy` beibehalten
   - **Path:** `/` (Repo-Root)
   - **Builds for non-production branches:** aktiviert lassen, damit
     `develop`/Feature-Branches automatisch Preview-Deployments bekommen
   - **API token:** auf "Create new token" (automatisch) belassen
3. **Production branch** auf `master` setzen – falls hier nicht direkt
   wählbar, nach dem ersten Deploy unter **Project → Settings → Build** /
   **Branch control** nachtragen. Nur Merges nach `master` sollen live gehen.
4. Deploy starten. Die Seite ist danach unter der von Cloudflare vergebenen
   `*.workers.dev`-URL erreichbar; eine eigene Domain lässt sich später
   unter **Custom domains** ergänzen.

`wrangler.jsonc` verweist mit `"assets": { "directory": "./" }` auf den
Repo-Root. [`​.assetsignore`](.assetsignore) sorgt dafür, dass Dateien wie
`README.md` oder die GitHub-Actions-Config nicht mit ausgeliefert werden.

## GitHub Actions: HTML-Lint

`.github/workflows/html-lint.yml` prüft bei jedem Push nach `develop` und
bei jedem Pull Request (Ziel `develop` oder `master`) automatisch, ob die
drei HTML-Dateien valide sind (z.B. unbalancierte Tags, fehlende
Pflicht-Attribute). Kein Build, keine Deploy-Berührung – rein
informativ, Ergebnis erscheint als Check an der PR.

Lokal testen (Node.js erforderlich):

```
npx html-validate index.html impressum.html datenschutz.html
```

## Rechtliches (Impressum, Datenschutz, Cookie-Consent)

Das Tool ist auf Monetarisierung ausgelegt (Google Ads und/oder ein
Spenden-Link sind perspektivisch geplant), daher wurden bereits jetzt
Platzhalter-Seiten angelegt:

- [`impressum.html`](impressum.html)
- [`datenschutz.html`](datenschutz.html)

Beide enthalten deutlich markierte `[BITTE AUSFÜLLEN: ...]`-Stellen statt
erfundener Fantasiedaten – bitte **vor dem Livegang** mit echten Angaben
befüllen. Für den eigentlichen Rechtstext (Impressum-Pflichtangaben,
DSGVO-konforme Datenschutzerklärung) empfiehlt sich ein Generator wie
[e-recht24.de](https://www.e-recht24.de/) oder
[datenschutz-generator.de](https://datenschutz-generator.de/) – dieses
Projekt und diese Vorlage ersetzen keine Rechtsberatung.

### Cookie-Consent-Banner

`assets/cookie-consent.js` zeigt aktuell nur die Kategorie
**„Technisch notwendig"** (Speicherung der Consent-Entscheidung selbst,
rein lokal im Browser). Es ist bewusst so gebaut, dass eine weitere
Kategorie (z.B. „Marketing" für Google Ads) einfach ergänzt werden kann:

1. In `assets/cookie-consent.js` den auskommentierten Beispiel-Eintrag in
   `CATEGORIES` aktivieren/anpassen.
2. Jeden Code, der ein Tracking-/Werbeskript lädt, hinter eine Prüfung
   stellen: `if (window.CookieConsent.has('marketing')) { ... }`.
3. `datenschutz.html` um einen Abschnitt zum jeweiligen Dienst ergänzen
   (Abschnitt 5 ist dafür bereits vorbereitet/markiert).

Ohne Zustimmung des Nutzers darf kein Tracking-Code ausgeführt werden –
das gilt für jede neu hinzugefügte Kategorie entsprechend.
