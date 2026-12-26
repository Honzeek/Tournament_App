# 🏆 TourneyManager (Squash & Padel Tournament Manager)

Eine moderne, intuitive **Progressive Web App (PWA)** zur Erstellung, Verwaltung und Durchführung von Turnieren – speziell optimiert für Schlägersportarten wie **Squash** und **Padel**, flexibel einsetzbar für jegliche Turniertypen.

---

## ✨ Features

- **📊 Turnier-Zentrale & Dashboard:** Alles auf einen Blick – aktiver Turnierstatus, Schnellstart für neue Turniere und Direktzugriff auf Spieler & Archiv.
- **👥 Spielerverwaltung:** Einfaches Hinzufügen, Bearbeiten und Löschen von Spielern inklusive Skill-Level / Einstufung.
- **⚡ Turnier-Modi & Durchführung:** Konfiguration und Durchführung von Turnieren mit automatischer Begegnungs- und Rundenplanung.
- **📱 PWA Ready (Progressive Web App):** 
  - Offline-fähig dank Service Worker (`sw.js`).
  - Installierbar auf Smartphones, Tablets und Desktops wie eine native App.
- **💾 Lokale Datenspeicherung:** Alle Daten (Spieler, Turniere, Historie) werden sicher im Browser (`localStorage`) gespeichert.
- **📚 Turnier-Archiv:** Gespeicherte Ergebnisse und Sieger vergangener Turniere jederzeit einsehbar.
- **🎨 Modernes UI:** Gestaltet mit **Tailwind CSS** und einem dunklen, modernen Design ("Dark Mode" optimiert).

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, Tailwind CSS (via CDN)
- **Logik:** Vanilla JavaScript (ES6 Modules)
- **Architektur:** Modulare Struktur (`app.js`, `ui.js`, `tournament.js`, `store.js`, `sports.js`)
- **Storage:** Browser LocalStorage
- **PWA:** Service Worker (`sw.js`), Web App Manifest (`manifest.json`)

---

## 📁 Projektstruktur

```tree
Tournament_App/
├── index.html          # Hauptanwendung (Single Page App)
├── manifest.json       # PWA Manifest
├── sw.js               # Service Worker für Offline-Funktionalität
├── css/
│   └── style.css       # Benutzerdefinierte CSS-Stile & Anpassungen
├── js/
│   ├── app.js          # Einstiegspunkt & Service Worker Registration
│   ├── ui.js           # UI-Steuerung & Event-Listener
│   ├── tournament.js   # Turnier-Logik & Spielpaarungen
│   ├── store.js        # State Management & LocalStorage
│   └── sports.js       # Sportart-spezifische Konfigurationen
├── icons/
│   ├── icon-192.png    # PWA Icon (192x192)
│   └── icon-512.png    # PWA Icon (512x512)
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
   Du kannst jeden beliebigen lokalen HTTP-Server verwenden (wichtig wegen ES6-Modulen und Service Workern):
   
   - **Mit VS Code:** Verwende die Erweiterung **Live Server**.
   - **Mit Python:**
     ```bash
     python3 -m http.server 8000
     ```
   - **Mit Node.js (npx):**
     ```bash
     npx serve
     ```

3. Öffne im Browser: `http://localhost:8000` (oder den entsprechenden Port).

---

## 📱 PWA Installation

1. Öffne die App im Browser (z.B. Chrome, Safari, Edge).
2. Klicke im Browser-Menü auf **"Zum Startbildschirm hinzufügen"** oder das Installieren-Symbol in der Adressleiste.
3. Die App läuft nun eigenständig in einem eigenen Fenster und funktioniert auch offline.

---

## 📄 Lizenz

Dieses Projekt ist unter der [MIT License](LICENSE) lizenziert.
