# 🏆 TourneyManager (Squash & Padel Tournament Manager)

Eine moderne, intuitive **Progressive Web App (PWA)** zur Erstellung, Verwaltung und Durchführung von Turnieren – speziell optimiert für Schlägersportarten wie **Squash** und **Padel**, flexibel einsetzbar für jegliche Turniertypen und Spielmodi.

---

## ✨ Features

- **📊 Turnier-Zentrale & Dashboard:** Alles auf einen Blick – aktiver Turnierstatus, Schnellstart für neue Turniere und Direktzugriff auf Spieler & Archiv.
- **🎾 Sportarten & Spezifische Regelwerke:**
  - **Squash:** Rally-Point-System bis 11 Punkte (min. 2 Punkte Vorsprung, automatisches Tie-Break ab 10:10).
  - **Padel:** Sätze bis 6 oder 7 Spiele (Tie-Break bei 6:6, 7:5 / 7:6 Validierung).
- **👥 Erweiterte Spielerverwaltung:** Hinzufügen, Bearbeiten und Löschen von Spielern inklusive Skill-Level / Einstufung sowie komfortabler Spielerauswahl per Pop-up.
- **⚡ Flexible Turnier-Modi & Durchführung:**
  - Konfiguration von Turnieren mit Team-Gruppen und Begegnungsplanung.
  - Live-Eingabe von Sätzen mit automatischer Validierung und Fortschrittsanzeige.
- **📱 PWA Ready (Progressive Web App):** 
  - Vollständig offline-fähig dank Service Worker (`sw.js`).
  - Installierbar auf Smartphones, Tablets und Desktops wie eine native App (Stand-alone-Fenster).
- **💾 Lokale Datenspeicherung:** Alle Daten (Spieler, Turniere, Historie) werden sicher im Browser (`localStorage`) gespeichert – kein Account erforderlich.
- **📚 Turnier-Archiv:** Gespeicherte Ergebnisse, Tabellen und Sieger vergangener Turniere jederzeit einsehbar.
- **🎨 Modernes UI:** Gestaltet mit **Tailwind CSS** und einem dunklen, modernen Design ("Dark Mode" optimiert mit flüssigen Animationen).

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, Tailwind CSS (via CDN), Custom CSS (`css/style.css`)
- **Logik:** Vanilla JavaScript (ES6 Modules)
- **Architektur:** Modulare Struktur (`app.js`, `ui.js`, `tournament.js`, `store.js`, `sports.js`)
- **Storage:** Browser LocalStorage
- **PWA:** Service Worker (`sw.js`), Web App Manifest (`manifest.json`)

---

## 📁 Projektstruktur

```tree
Tournament_App/
├── index.html          # Hauptanwendung (Single Page App / Dashboard)
├── manifest.json       # PWA Web App Manifest
├── sw.js               # Service Worker für Offline-Funktionalität
├── icon.svg            # App-Icon
├── css/
│   └── style.css       # Benutzerdefinierte CSS-Stile & Custom Scrollbars
├── js/
│   ├── app.js          # Einstiegspunkt & Service Worker Registration
│   ├── ui.js           # UI-Steuerung, Dialoge & Event-Listener
│   ├── tournament.js   # Turnier-Logik, Spielpaarungen & Gruppenphase
│   ├── store.js        # State Management & LocalStorage
│   └── sports.js       # Sportart-spezifische Konfigurationen & Satzvalidierung
├── icons/              # PWA Icons (192x192, 512x512)
└── favicon.ico         # Favicon
```

---

## 🚀 Lokale Installation & Entwicklung

Da es sich um eine reine Client-Side-Anwendung (HTML/JS) handelt, ist kein komplexer Build-Prozess oder Backend erforderlich.

1. **Repository klonen:**
   ```bash
   git clone https://github.com/dein-benutzername/Tournament_App.git
   cd Tournament_App
   ```

2. **Lokal starten:**
   Verwende einen lokalen HTTP-Server (empfohlen wegen ES6-Modulen und Service Workern):
   
   - **Mit VS Code:** Verwende die Erweiterung **Live Server**.
   - **Mit Python:**
     ```bash
     python3 -m http.server 8000
     ```
   - **Mit Node.js (npx):**
     ```bash
     npx serve
     ```

3. Öffne im Browser: `http://localhost:8000`

---

## 📱 PWA Installation

1. Öffne die App im Browser (z. B. Chrome, Safari, Edge).
2. Klicke im Browser-Menü auf **"Zum Startbildschirm hinzufügen"** oder das Installieren-Symbol in der Adressleiste.
3. Die App läuft nun eigenständig in einem eigenen Fenster und funktioniert auch ohne Internetverbindung.

---

## 📄 Lizenz

Dieses Projekt ist unter der [MIT License](LICENSE) lizenziert.

