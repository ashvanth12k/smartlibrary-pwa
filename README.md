# SmartLibrary – Campus Library Book Lookup System (PWA)

## 1. Aim
To design, develop, and validate an offline-capable, installable Progressive Web Application (**SmartLibrary**) using core web standards (HTML5, CSS3, Vanilla JavaScript, JSON, Local Storage, Web App Manifest, and Service Workers) that enables college students to search campus books, check copy availability, locate physical library shelves, bookmark reading lists, and simulate book reservations across desktop and mobile devices.

---

## 2. Problem Statement
College students frequently visit campus libraries without knowing whether a required textbook is currently in stock or which floor and rack hold it. Existing campus portals are often desktop-centric, slow to load on congested campus Wi-Fi, inaccessible when offline inside library basements/stacks, and require separate native mobile apps for Android and iOS. Students need a fast, lightweight, cross-platform tool that works both online and offline without installing heavy native software.

---

## 3. Proposed Solution
**SmartLibrary** addresses these challenges through a zero-dependency Progressive Web Application:
- Pre-caches the entire application shell, JSON catalogue (`26` books across `8` academic categories), icons, and local book cover images using a **Service Worker** and the **Cache API**.
- Provides real-time search and filtering by title, author, ISBN, category, and availability completely on the client side, even with zero network connectivity.
- Persists student bookmarks, theme preferences, and simulated book reservations in browser **Local Storage**.
- Ships a valid **Web App Manifest** (`manifest.json`) with relative paths and `192x192` / `512x512` PNG icons so students can install it onto Android, iOS, or desktop home screens in standalone mode.

---

## 4. Application Features
- **Dashboard Overview**: Live KPI counters for Total Books (`26` titles / `127` copies), Available Books, Borrowed Books, and Bookmarked Books, plus a prominent search bar, quick category chips, and a Recently Added Books (`2024–2025`) showcase.
- **Real-Time Book Search & Multi-Facet Filtering**: Instant search across title, author, ISBN-13, category, and Book ID, paired with Category and Availability (`All`, `Available Only`, `Checked Out`) dropdowns and an informative empty-state view when no books match.
- **Comprehensive Book Catalogue (`26` Books)**: Covers *Computer Science*, *Artificial Intelligence*, *Data Structures*, *Programming*, *Mathematics*, *Engineering*, *Literature*, and *Business and Management* with locally stored cover art.
- **Detailed Book & Shelf Locator Modal**: Displays full metadata (Book ID, ISBN-13, publication year, total/available copies, short description) and highlights the exact physical shelf location (e.g., `CS-A01 (Floor 2, Rack 1)`).
- **Persistent Bookmarks**: One-click bookmarking on cards or inside the details modal, stored in `localStorage` (`smartlibrary_bookmarks`) and retained across page reloads and offline sessions.
- **Simulated Book Reservation Workflow**: Generates a unique Reservation ID (e.g., `RES-2026-9283`), shows a confirmation dialog with shelf pickup instructions, decrements live available copies, prevents reservation when `0` copies are available, supports cancellation (restoring the copy), and clearly labels the feature as simulated academic functionality.
- **Responsive Navigation & Dark Mode**: Desktop sidebar navigation, mobile bottom navigation bar, accessible contrast, and light/dark theme toggle persisted in `localStorage`.
- **Full PWA & Offline Support**: Online/offline indicator badge and alert banner, install prompt support (`beforeinstallprompt`), Service Worker status readout, Cache version management (`smartlibrary-cache-v1`), and graceful `503` offline JSON fallback for uncached requests.

---

## 5. Technologies Used
| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Semantic page structure, accessible dialogs, navigation landmarks, and PWA meta tags |
| **CSS3** | Responsive layout with CSS Grid & Flexbox, CSS custom properties, light/dark themes, and transitions |
| **Vanilla JavaScript (ES6+)** | State management, real-time filtering, DOM rendering, Local Storage, and Service Worker registration |
| **JSON (`books.json`)** | Structured academic dataset containing 26 books with metadata and shelf locations |
| **Local Storage API** | Client-side persistence for bookmarks, simulated reservations, and theme preference |
| **Web App Manifest (`manifest.json`)** | Installability metadata (`standalone` display mode, theme colors, relative `start_url`, PNG icons) |
| **Service Worker & Cache API (`sw.js`)** | Pre-caching essential assets, cache-first offline serving, version cleanup, and offline fallbacks |
| **Python HTTP Server** | Zero-dependency local static web server (`python -m http.server 8000`) for development and testing |

---

## 6. System Architecture
```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Student Browser / PWA                        │
│                                                                      │
│  ┌────────────────┐     ┌──────────────────┐     ┌────────────────┐  │
│  │   index.html   │────▶│      app.js      │────▶│  Local Storage │  │
│  │   style.css    │     │  (UI & Search)   │     │ (Bookmarks,    │  │
│  └────────────────┘     └────────┬─────────┘     │  Reservations, │  │
│                                  │ fetch()       │  Theme)        │  │
│                                  ▼               └────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                   Service Worker (sw.js)                       │  │
│  │  • Intercepts same-origin GET requests                         │  │
│  │  • Cache-First lookup in Cache Storage (smartlibrary-cache-v1) │  │
│  │  • Falls back to index.html for offline navigations            │  │
│  └───────────────────────────────┬────────────────────────────────┘  │
└──────────────────────────────────┼───────────────────────────────────┘
                                   │ Network (when online & uncached)
                                   ▼
                     ┌───────────────────────────┐
                     │ Static Host / Python HTTP │
                     │  books.json, assets/,     │
                     │  manifest.json, icons     │
                     └───────────────────────────┘
```

---

## 7. Project File Structure
```text
SmartLibrary/
├── index.html          # Semantic HTML5 application shell & modals
├── style.css           # Responsive light/dark CSS3 design system
├── app.js              # Vanilla JS logic, search, bookmarks, reservations, SW registration
├── books.json          # Sample dataset of 26 academic books across 8 categories
├── manifest.json       # Web App Manifest for PWA installation
├── sw.js               # Service Worker for offline caching & cache version cleanup
├── icon192.png         # 192x192 PNG application icon
├── icon512.png         # 512x512 PNG application icon (any & maskable)
├── assets/
│   └── covers/         # 26 locally generated PNG textbook covers (book-01.png .. book-26.png)
├── screenshots/        # Application execution and verification screenshots
└── README.md           # Project documentation and viva reference
```

---

## 8. Execution Procedure
1. Ensure **Python 3** is installed on your system (no virtual environment or external packages required).
2. Open a terminal in the project root directory (where `index.html` resides).
3. Start the built-in Python HTTP server:
   ```bash
   python -m http.server 8000
   ```
4. Open Google Chrome or Microsoft Edge and visit:
   ```text
   http://localhost:8000/
   ```
   *(Note: `localhost` and `127.0.0.1` are treated as secure contexts by browsers, enabling full Service Worker registration and PWA testing locally.)*

---

## 9. Explanation of PWA Functionality
1. **Web App Manifest (`manifest.json`)**: Tells the browser the app's name (`SmartLibrary`), `start_url` (`./index.html`), `scope` (`./`), `display` (`standalone`), `theme_color` (`#0F172A`), `background_color` (`#F8FAFC`), and PNG icons (`icon192.png`, `icon512.png`).
2. **Service Worker Lifecycle (`sw.js`)**:
   - **Registration**: `app.js` calls `navigator.serviceWorker.register('./sw.js')` on load and displays live registration status in the sidebar.
   - **Installation**: During the `install` event, `cache.addAll(STATIC_ASSETS)` downloads and stores the HTML, CSS, JS, `books.json`, `manifest.json`, icons, and all 26 cover images inside `smartlibrary-cache-v1`. `self.skipWaiting()` promotes the worker immediately.
   - **Activation**: During `activate`, any older cache keys not matching `CACHE_VERSION` are deleted, and `self.clients.claim()` binds open tabs immediately.
   - **Fetch Interception**: Same-origin `GET` requests check `caches.match(request)` first. If cached, assets load instantaneously with zero network traffic; offline navigation falls back to `./index.html`, and uncached offline requests return a clean `503` JSON response instead of failing abruptly.
3. **Installability (`beforeinstallprompt`)**: When opened in a standard (non-incognito) supported browser over HTTPS or `localhost`, `app.js` captures `beforeinstallprompt` and reveals the **Install App** buttons in the sidebar and top bar.

---

## 10. Justification of Selected Technologies
- **HTML5 / CSS3 / Vanilla JS**: Eliminates build pipelines, bundler overhead, and framework lock-in, making the codebase transparent, fast to load, and easy to explain line-by-line during an academic viva.
- **JSON (`books.json`)**: Human-readable, lightweight static dataset that can be cached natively by the Service Worker without requiring a backend database server.
- **Local Storage**: Synchronous, zero-setup browser key-value storage ideal for persisting small user datasets (bookmarks, simulated reservation records, and UI theme).
- **Service Worker + Cache API**: Provides true offline resilience and instant repeat loads, elevating the project from a static responsive site to a genuine installable PWA.

---

## 11. Comparison: Adaptive vs. Dedicated vs. Progressive Web Applications
| Criteria | Adaptive Web Application | Dedicated Native App | Progressive Web Application (PWA) |
| :--- | :--- | :--- | :--- |
| **Codebase** | Single web codebase with device-specific layouts/templates | Separate codebases per OS (Kotlin/Java for Android, Swift for iOS) | Single cross-platform web codebase (HTML/CSS/JS) |
| **Installation** | Not installable; runs only inside browser tab | Downloaded via App Store / Play Store | Installed directly from browser or `Install App` prompt |
| **Offline Access** | Very limited or unavailable | Full offline capability | Full offline capability via Service Worker & Cache API |
| **Distribution & Updates** | Instant via web URL | Requires store review & user updates | Instant deployment via HTTPS URL; SW handles cache updates |
| **Development Cost** | Low–Moderate | High (multiple teams/SDKs) | Low (single team, standard web stack) |
| **Storage Footprint** | Minimal | Large (tens to hundreds of MB) | Very small (cached assets only) |

---

## 12. Testing Results
Automated browser testing was executed using **Python Playwright** against **Google Chrome** serving the application from `python -m http.server 8000` (`http://127.0.0.1:8000/`).

| # | Test Requirement | Result | Verified Evidence / Notes |
| :-: | :--- | :---: | :--- |
| 1 | Successful application loading | **PASS** | Loaded `26` books (`127` total copies) cleanly |
| 2 | Book search functionality | **PASS** | Real-time search for `"Algorithms"` returned matching titles; unmatched query displayed empty-state message |
| 3 | Category filtering | **PASS** | Selecting `"Artificial Intelligence"` displayed `4` matching books |
| 4 | Availability filtering | **PASS** | `"Checked Out"` showed `3` books with disabled Reserve button; `"Available Only"` showed `23` books |
| 5 | Book details display | **PASS** | Modal displayed cover, ISBN-13, year, shelf location, description, and live copy count |
| 6 | Bookmark functionality | **PASS** | Bookmarked `3` books and verified them in the Bookmarks view |
| 7 | Local Storage persistence | **PASS** | Full page reload retained all `3` bookmarks and active reservation count |
| 8 | Simulated book reservation | **PASS** | Generated ID `RES-2026-9283`, showed confirmation modal, and decremented live availability |
| 9 | Reservation cancellation | **PASS** | Cancelled reservation removed record and restored shelf availability |
| 10 | Responsive desktop layout | **PASS** | Verified at `1440x900` with sticky sidebar and multi-column book grid |
| 11 | Responsive mobile layout | **PASS** | Verified at `390x844` (`is_mobile=True`); sidebar hidden, bottom nav visible, zero horizontal overflow |
| 12 | Web App Manifest validity | **PASS** | `manifest.json` returned HTTP `200`, `display: "standalone"`, and valid `192x192` & `512x512` icons |
| 13 | Service Worker registration & activation | **PASS** | Registered `./sw.js`, activated (`smartlibrary-cache-v1` cached `34` assets) |
| 14 | Offline application loading | **PASS** | Reloaded page with `offline=True`; app loaded from Service Worker and displayed Offline banner |
| 15 | Offline book search | **PASS** | Searched `"Python"` while offline and rendered matching cached book & cover |
| 16 | PWA installation eligibility | **PARTIAL / VERIFIED VIA CDP** | CDP `Page.getInstallabilityErrors` reported only `['in-incognito']` (expected in Playwright's ephemeral context); no manifest/SW errors. Interactive `beforeinstallprompt` install flow requires a standard non-incognito desktop/mobile browser session. |
| 17 | Standalone application functionality | **NOT TESTED IN HEADLESS** | Playwright headless mode does not render native OS standalone PWA window frames (`matchMedia('(display-mode: standalone)')` returns `false` headless). Must be verified manually after installing via Chrome/Edge (instructions below). |
| 18 | Absence of JavaScript console errors | **PASS** | `0` console errors and `0` uncaught page errors recorded |
| 19 | Absence of missing resource errors | **PASS** | `0` failed requests or HTTP `>= 400` responses recorded |

---

## 13. Screenshot References
Genuine automated browser screenshots are stored in `screenshots/`:

- `02_Desktop_Dashboard.png` – Desktop dashboard showing KPI cards, search bar, category chips, and recently added books.
- `03_Book_Search.png` – Live search results for `"Algorithms"`.
- `04_Category_Filter.png` – Catalogue filtered by `"Artificial Intelligence"`.
- `05_Book_Details.png` – Book details modal displaying physical shelf location and ISBN metadata.
- `06_Bookmarks.png` – Bookmarks reading list view with 3 saved books.
- `07_Reservation_Confirmation.png` – Simulated reservation confirmation modal with generated `RES-2026-...` ID.
- `08_Web_App_Manifest.png` – Live `manifest.json` served by the local HTTP server.
- `09_Service_Worker_Activation.png` – Chrome `chrome://serviceworker-internals/` showing `sw.js` `ACTIVATED` and `RUNNING`.
- `10_Offline_Functionality.png` – Application reloaded offline serving cached catalogue and search results.
- `11_Mobile_Responsive_View.png` – Mobile `390x844` responsive view with bottom navigation bar.

### Manual Capture Instructions for OS / Interactive Screenshots
The remaining 3 screenshots involve OS desktop UI or non-incognito browser installation prompts that cannot be triggered inside a headless test context:

1. **`01_Project_File_Structure.png`**:
   - Open the `SmartLibrary` project folder in **VS Code** (expand `assets/covers/` and `screenshots/` in the Explorer sidebar) or **Windows File Explorer**, then press `Win + Shift + S` to capture the folder tree and save it as `screenshots/01_Project_File_Structure.png`.
2. **`12_PWA_Installation.png`**:
   - Start `python -m http.server 8000` and open `http://localhost:8000/` in a **regular (non-incognito) Chrome or Edge window**.
   - Click the **Install App** button in SmartLibrary's sidebar/top bar (or the install icon in the browser address bar) so the native **"Install SmartLibrary?"** prompt dialog appears, then capture the window and save as `screenshots/12_PWA_Installation.png`.
3. **`13_Standalone_Application.png`**:
   - Click **Install** in the prompt above. SmartLibrary will launch in its own chromeless standalone desktop window without browser tabs or an address bar.
   - Capture the standalone window and save as `screenshots/13_Standalone_Application.png`.

---

## 14. Limitations
- Book availability counts and reservations are client-side academic simulations backed by `books.json` and `localStorage`; they do not synchronize across multiple students or connect to a central university ILS database.
- Because `sw.js` uses a cache-first strategy for static assets, updates to `books.json` or UI files require incrementing `CACHE_VERSION` (e.g., `smartlibrary-cache-v2`) to refresh cached clients.
- On iOS Safari, `beforeinstallprompt` is not supported by Apple WebKit; users install PWAs manually via **Share → Add to Home Screen**.

---

## 15. Future Enhancements
- Connect to a campus REST/GraphQL API for real-time circulation sync and student authentication (SSO).
- Add barcode/ISBN camera scanning via the Web `BarcodeDetector` API.
- Include interactive library floor maps highlighting the exact shelf aisle and rack.
- Add Push Notifications for due-date reminders and hold-pickup alerts.

---

## 16. Deployment (Static Hosting & Mobile Installation)
All resource paths in `index.html`, `manifest.json`, `app.js`, and `sw.js` use relative `./` references, so SmartLibrary works both at a root domain (`https://smartlibrary.vercel.app/`) and under a subdirectory (`https://username.github.io/SmartLibrary/`).

### Deploying to Free HTTPS Static Hosts
- **GitHub Pages**: Push the project folder to a GitHub repository, open **Settings → Pages**, select the `main` branch and `/ (root)` folder, and save. Your HTTPS URL will be `https://<username>.github.io/<repo-name>/`.
- **Vercel**: Run `vercel` in the project directory (or import the GitHub repo at `vercel.com` with no build command and output directory `.`).
- **Netlify**: Drag and drop the project folder onto `app.netlify.com/drop` or connect the repository with publish directory `.`.

### Installing on Android or iOS (HTTPS Required)
1. **Android (Google Chrome / Edge)**:
   - Open your deployed HTTPS URL in Chrome.
   - Tap the **Install App** button inside SmartLibrary (or open Chrome's `⋮` menu → **Install app** / **Add to Home screen**).
   - Confirm installation; SmartLibrary appears on your home screen and launches in standalone full-screen mode.
2. **iOS (Safari)**:
   - Open your deployed HTTPS URL in **Safari**.
   - Tap the **Share** button (square with upward arrow) at the bottom/top bar.
   - Scroll down and tap **Add to Home Screen**, then tap **Add**.
   - Launch **SmartLibrary** from your iPhone/iPad home screen for standalone offline access.

---

## 17. Conclusion
SmartLibrary demonstrates how modern web platform APIs—HTML5, CSS3, Vanilla JavaScript, Local Storage, Web App Manifests, and Service Workers—can deliver a polished, responsive, offline-capable campus library application without heavy frameworks or backend infrastructure. Students can search textbooks, inspect shelf locations, manage personal reading lists, and simulate reservations reliably online or offline across desktop and mobile devices.
