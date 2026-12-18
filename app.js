/* ==========================================================================
   SmartLibrary – Campus Library Book Lookup PWA
   Vanilla JavaScript application logic (Beginner-friendly & modular)
   ========================================================================== */

(() => {
  "use strict";

  // Local Storage keys
  const STORAGE_KEYS = {
    BOOKMARKS: "smartlibrary_bookmarks",
    RESERVATIONS: "smartlibrary_reservations",
    THEME: "smartlibrary_theme"
  };

  // Page titles and subtitles per view
  const VIEW_HEADERS = {
    dashboard: {
      title: "Campus Library Dashboard",
      subtitle: "Search academic textbooks, verify live shelf availability, and manage your reading list."
    },
    catalogue: {
      title: "Book Catalogue & Search",
      subtitle: "Filter campus holdings in real time by title, author, ISBN, category, and availability."
    },
    bookmarks: {
      title: "Bookmarked Reading List",
      subtitle: "Your saved textbooks stored locally for instant offline access."
    },
    reservations: {
      title: "Simulated Book Reservations",
      subtitle: "Academic simulation of library copy holds with locally generated Reservation IDs."
    }
  };

  // Application state
  const state = {
    books: [],
    bookmarks: [],
    reservations: [],
    activeView: "dashboard",
    searchQuery: "",
    selectedCategory: "all",
    availabilityFilter: "all",
    deferredInstallPrompt: null,
    activeModalBookId: null
  };

  // DOM Element References
  const el = {
    navItems: document.querySelectorAll(".nav-item"),
    bottomNavItems: document.querySelectorAll(".bottom-nav-item"),
    views: document.querySelectorAll(".view-section"),
    pageTitle: document.getElementById("pageTitle"),
    pageSubtitle: document.getElementById("pageSubtitle"),

    // Counts & Badges
    navTotalCount: document.getElementById("navTotalCount"),
    navBookmarkCount: document.getElementById("navBookmarkCount"),
    navReservationCount: document.getElementById("navReservationCount"),
    mobileBookmarkBadge: document.getElementById("mobileBookmarkBadge"),
    mobileReservationBadge: document.getElementById("mobileReservationBadge"),

    // Dashboard
    dashboardSearchForm: document.getElementById("dashboardSearchForm"),
    dashboardSearchInput: document.getElementById("dashboardSearchInput"),
    dashboardQuickCategories: document.getElementById("dashboardQuickCategories"),
    statTotalBooks: document.getElementById("statTotalBooks"),
    statTotalCopies: document.getElementById("statTotalCopies"),
    statAvailableBooks: document.getElementById("statAvailableBooks"),
    statAvailableCopies: document.getElementById("statAvailableCopies"),
    statBorrowedBooks: document.getElementById("statBorrowedBooks"),
    statBorrowedCopies: document.getElementById("statBorrowedCopies"),
    statBookmarkedBooks: document.getElementById("statBookmarkedBooks"),
    recentBooksGrid: document.getElementById("recentBooksGrid"),
    viewAllCatalogueBtn: document.getElementById("viewAllCatalogueBtn"),

    // Catalogue
    catalogueSearchInput: document.getElementById("catalogueSearchInput"),
    categoryFilter: document.getElementById("categoryFilter"),
    availabilityFilter: document.getElementById("availabilityFilter"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    resultsCountText: document.getElementById("resultsCountText"),
    catalogueGrid: document.getElementById("catalogueGrid"),
    noResultsState: document.getElementById("noResultsState"),

    // Bookmarks & Reservations
    bookmarksGrid: document.getElementById("bookmarksGrid"),
    emptyBookmarksState: document.getElementById("emptyBookmarksState"),
    clearBookmarksBtn: document.getElementById("clearBookmarksBtn"),
    browseFromBookmarksBtn: document.getElementById("browseFromBookmarksBtn"),
    reservationsList: document.getElementById("reservationsList"),
    emptyReservationsState: document.getElementById("emptyReservationsState"),
    browseFromReservationsBtn: document.getElementById("browseFromReservationsBtn"),

    // Modals
    bookModalOverlay: document.getElementById("bookModalOverlay"),
    bookModalBody: document.getElementById("bookModalBody"),
    closeBookModalBtn: document.getElementById("closeBookModalBtn"),
    reservationModalOverlay: document.getElementById("reservationModalOverlay"),
    reservationModalBody: document.getElementById("reservationModalBody"),
    closeResModalBtn: document.getElementById("closeResModalBtn"),

    // Theme, PWA & Network
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    themeIconSun: document.getElementById("themeIconSun"),
    installBtnSidebar: document.getElementById("installBtnSidebar"),
    installBtnTopbar: document.getElementById("installBtnTopbar"),
    networkDot: document.getElementById("networkDot"),
    networkStatusText: document.getElementById("networkStatusText"),
    topbarNetworkBadge: document.getElementById("topbarNetworkBadge"),
    topbarNetworkDot: document.getElementById("topbarNetworkDot"),
    topbarNetworkLabel: document.getElementById("topbarNetworkLabel"),
    offlineBanner: document.getElementById("offlineBanner"),
    swStatusText: document.getElementById("swStatusText"),
    toastContainer: document.getElementById("toastContainer")
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStorageArray(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("Storage limit reached. Could not save locally.");
    }
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function getLiveAvailableCopies(book) {
    const reservedCount = state.reservations.filter((res) => res.bookId === book.id).length;
    return Math.max(0, book.availableCopies - reservedCount);
  }

  function isBookmarked(bookId) {
    return state.bookmarks.includes(bookId);
  }

  function getReservationForBook(bookId) {
    return state.reservations.find((res) => res.bookId === bookId) || null;
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light & Dark Mode)
     ------------------------------------------------------------------------ */

  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    applyTheme(savedTheme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    el.themeIconMoon.classList.toggle("hidden", isDark);
    el.themeIconSun.classList.toggle("hidden", !isDark);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  /* ------------------------------------------------------------------------
     Network Status & Service Worker Registration
     ------------------------------------------------------------------------ */

  function updateNetworkIndicator() {
    const isOnline = navigator.onLine;
    const statusLabel = isOnline ? "Online" : "Offline";

    el.networkDot.className = `status-dot ${isOnline ? "online" : "offline"}`;
    el.networkStatusText.textContent = statusLabel;

    el.topbarNetworkBadge.className = `network-badge ${isOnline ? "online" : "offline"}`;
    el.topbarNetworkDot.className = `status-dot ${isOnline ? "online" : "offline"}`;
    el.topbarNetworkLabel.textContent = statusLabel;

    el.offlineBanner.classList.toggle("hidden", isOnline);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      el.swStatusText.textContent = "Service Worker: Not supported";
      return;
    }

    navigator.serviceWorker
      .register("./sw.js")
      .then((registration) => {
        if (registration.active) {
          el.swStatusText.textContent = "Service Worker: Active (Offline Ready)";
        } else if (registration.installing) {
          el.swStatusText.textContent = "Service Worker: Installing...";
          registration.installing.addEventListener("statechange", (evt) => {
            if (evt.target.state === "activated") {
              el.swStatusText.textContent = "Service Worker: Active (Offline Ready)";
            }
          });
        } else if (registration.waiting) {
          el.swStatusText.textContent = "Service Worker: Waiting";
        }

        navigator.serviceWorker.ready.then(() => {
          el.swStatusText.textContent = "Service Worker: Active (Offline Ready)";
        });
      })
      .catch(() => {
        el.swStatusText.textContent = "Service Worker: Registration failed";
      });
  }

  function setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.deferredInstallPrompt = event;
      el.installBtnSidebar.classList.remove("hidden");
      el.installBtnTopbar.classList.remove("hidden");
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      el.installBtnSidebar.classList.add("hidden");
      el.installBtnTopbar.classList.add("hidden");
      showToast("SmartLibrary installed successfully!");
    });

    const handleInstallClick = async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const choice = await state.deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        showToast("Installing SmartLibrary...");
      }
      state.deferredInstallPrompt = null;
      el.installBtnSidebar.classList.add("hidden");
      el.installBtnTopbar.classList.add("hidden");
    };

    el.installBtnSidebar.addEventListener("click", handleInstallClick);
    el.installBtnTopbar.addEventListener("click", handleInstallClick);
  }

  /* ------------------------------------------------------------------------
     Data Loading
     ------------------------------------------------------------------------ */

  async function loadCatalogue() {
    try {
      const response = await fetch("./books.json");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      state.books = Array.isArray(data) ? data : [];
    } catch (err) {
      state.books = [];
      showToast("Unable to load catalogue data. Check connection or cache.");
    }
  }

  /* ------------------------------------------------------------------------
     View Navigation
     ------------------------------------------------------------------------ */

  function switchView(viewName) {
    state.activeView = viewName;

    el.views.forEach((section) => {
      section.classList.toggle("active", section.id === `view-${viewName}`);
    });

    el.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    el.bottomNavItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    const headerInfo = VIEW_HEADERS[viewName] || VIEW_HEADERS.dashboard;
    el.pageTitle.textContent = headerInfo.title;
    el.pageSubtitle.textContent = headerInfo.subtitle;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------------------
     Rendering Functions
     ------------------------------------------------------------------------ */

  function populateCategories() {
    const categories = Array.from(new Set(state.books.map((b) => b.category))).sort();

    // Populate dropdown filter
    el.categoryFilter.innerHTML = '<option value="all">All Categories</option>';
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      el.categoryFilter.appendChild(opt);
    });

    // Populate quick filter chips on dashboard
    el.dashboardQuickCategories.innerHTML = "";
    categories.forEach((cat) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "quick-chip";
      chip.textContent = cat;
      chip.addEventListener("click", () => {
        state.selectedCategory = cat;
        el.categoryFilter.value = cat;
        switchView("catalogue");
        renderCatalogue();
      });
      el.dashboardQuickCategories.appendChild(chip);
    });
  }

  function createBookCardElement(book) {
    const liveAvailable = getLiveAvailableCopies(book);
    const saved = isBookmarked(book.id);
    const existingRes = getReservationForBook(book.id);
    const isAvailable = liveAvailable > 0;

    const card = document.createElement("article");
    card.className = "book-card";
    card.dataset.bookId = book.id;

    card.innerHTML = `
      <div class="book-cover-wrap" data-action="details">
        <img
          src="./${escapeHtml(book.cover)}"
          alt="Cover of ${escapeHtml(book.title)}"
          class="book-cover-img"
          loading="lazy"
        />
        <button
          type="button"
          class="bookmark-fab ${saved ? "saved" : ""}"
          data-action="bookmark"
          aria-label="${saved ? "Remove bookmark" : "Bookmark book"}"
          title="${saved ? "Remove from reading list" : "Add to reading list"}"
        >
          <svg viewBox="0 0 24 24" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      <div class="book-card-body">
        <div class="book-meta-top">
          <span class="category-tag">${escapeHtml(book.category)}</span>
          <span class="book-id-tag">${escapeHtml(book.id)}</span>
        </div>

        <h4 class="book-title" data-action="details">${escapeHtml(book.title)}</h4>
        <p class="book-author">${escapeHtml(book.author)} · ${escapeHtml(book.year)}</p>

        <div class="book-card-footer">
          <div class="status-shelf-row">
            <span class="availability-badge ${isAvailable ? "available" : "unavailable"}">
              ${isAvailable ? `Available (${liveAvailable}/${book.totalCopies})` : "All Copies Borrowed"}
            </span>
            <span class="shelf-code">Shelf: ${escapeHtml(book.shelf.split(" ")[0])}</span>
          </div>

          <div class="card-actions-row">
            <button type="button" class="btn btn-outline btn-sm" data-action="details">Details</button>
            ${
              existingRes
                ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel-res">Reserved</button>`
                : `<button type="button" class="btn btn-indigo btn-sm" data-action="reserve" ${!isAvailable ? "disabled" : ""}>${isAvailable ? "Reserve" : "Unavailable"}</button>`
            }
          </div>
        </div>
      </div>
    `;

    card.addEventListener("click", (event) => {
      const actionTarget = event.target.closest("[data-action]");
      if (!actionTarget) return;

      const action = actionTarget.dataset.action;
      if (action === "bookmark") {
        event.stopPropagation();
        toggleBookmark(book.id);
      } else if (action === "details") {
        openBookDetailsModal(book.id);
      } else if (action === "reserve") {
        reserveBook(book.id);
      } else if (action === "cancel-res") {
        cancelReservationByBookId(book.id);
      }
    });

    return card;
  }

  function renderStats() {
    const totalTitles = state.books.length;
    const totalCopies = state.books.reduce((sum, b) => sum + b.totalCopies, 0);
    const availableCopies = state.books.reduce((sum, b) => sum + getLiveAvailableCopies(b), 0);
    const borrowedCopies = Math.max(0, totalCopies - availableCopies);

    const availableTitles = state.books.filter((b) => getLiveAvailableCopies(b) > 0).length;
    const borrowedTitles = state.books.filter((b) => getLiveAvailableCopies(b) < b.totalCopies).length;

    el.statTotalBooks.textContent = totalTitles;
    el.statTotalCopies.textContent = `${totalCopies} total copies`;
    el.statAvailableBooks.textContent = availableTitles;
    el.statAvailableCopies.textContent = `${availableCopies} copies on shelf`;
    el.statBorrowedBooks.textContent = borrowedTitles;
    el.statBorrowedCopies.textContent = `${borrowedCopies} copies checked out`;
    el.statBookmarkedBooks.textContent = state.bookmarks.length;

    el.navTotalCount.textContent = totalTitles;
    el.navBookmarkCount.textContent = state.bookmarks.length;
    el.navReservationCount.textContent = state.reservations.length;

    el.mobileBookmarkBadge.textContent = state.bookmarks.length;
    el.mobileBookmarkBadge.classList.toggle("hidden", state.bookmarks.length === 0);

    el.mobileReservationBadge.textContent = state.reservations.length;
    el.mobileReservationBadge.classList.toggle("hidden", state.reservations.length === 0);
  }

  function renderRecentBooks() {
    // Recently added: prioritize newest publication years (2024–2025)
    const recentBooks = [...state.books]
      .sort((a, b) => b.year - a.year || b.id.localeCompare(a.id))
      .slice(0, 8);

    el.recentBooksGrid.innerHTML = "";
    recentBooks.forEach((book) => {
      el.recentBooksGrid.appendChild(createBookCardElement(book));
    });
  }

  function getFilteredBooks() {
    const query = state.searchQuery.trim().toLowerCase();

    return state.books.filter((book) => {
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.isbn.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query) ||
        book.id.toLowerCase().includes(query);

      const matchesCategory =
        state.selectedCategory === "all" || book.category === state.selectedCategory;

      const liveAvailable = getLiveAvailableCopies(book);
      const matchesAvailability =
        state.availabilityFilter === "all" ||
        (state.availabilityFilter === "available" && liveAvailable > 0) ||
        (state.availabilityFilter === "unavailable" && liveAvailable === 0);

      return matchesQuery && matchesCategory && matchesAvailability;
    });
  }

  function renderCatalogue() {
    const filtered = getFilteredBooks();
    el.catalogueGrid.innerHTML = "";

    el.resultsCountText.textContent = `Showing ${filtered.length} of ${state.books.length} books`;

    if (filtered.length === 0) {
      el.noResultsState.classList.remove("hidden");
    } else {
      el.noResultsState.classList.add("hidden");
      filtered.forEach((book) => {
        el.catalogueGrid.appendChild(createBookCardElement(book));
      });
    }
  }

  function renderBookmarks() {
    const bookmarkedBooks = state.books.filter((b) => state.bookmarks.includes(b.id));
    el.bookmarksGrid.innerHTML = "";

    const hasBookmarks = bookmarkedBooks.length > 0;
    el.emptyBookmarksState.classList.toggle("hidden", hasBookmarks);
    el.clearBookmarksBtn.classList.toggle("hidden", !hasBookmarks);

    bookmarkedBooks.forEach((book) => {
      el.bookmarksGrid.appendChild(createBookCardElement(book));
    });
  }

  function renderReservations() {
    el.reservationsList.innerHTML = "";
    const hasReservations = state.reservations.length > 0;
    el.emptyReservationsState.classList.toggle("hidden", hasReservations);

    state.reservations.forEach((res) => {
      const book = state.books.find((b) => b.id === res.bookId);
      if (!book) return;

      const item = document.createElement("article");
      item.className = "reservation-card";
      item.innerHTML = `
        <div class="reservation-main">
          <img src="./${escapeHtml(book.cover)}" alt="Cover of ${escapeHtml(book.title)}" class="reservation-thumb" />
          <div class="reservation-info">
            <span class="res-id-badge">${escapeHtml(res.reservationId)}</span>
            <h4>${escapeHtml(book.title)}</h4>
            <div class="reservation-meta">
              <span><strong>Author:</strong> ${escapeHtml(book.author)}</span>
              <span><strong>Shelf Location:</strong> ${escapeHtml(book.shelf)}</span>
              <span><strong>Reserved On:</strong> ${escapeHtml(res.reservedAt)}</span>
              <span><strong>Status:</strong> Simulated Hold Active</span>
            </div>
          </div>
        </div>
        <div class="reservation-actions">
          <button type="button" class="btn btn-outline btn-sm" data-res-details="${escapeHtml(book.id)}">View Book</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-res-cancel="${escapeHtml(res.reservationId)}">Cancel Reservation</button>
        </div>
      `;

      item.querySelector("[data-res-details]").addEventListener("click", () => {
        openBookDetailsModal(book.id);
      });

      item.querySelector("[data-res-cancel]").addEventListener("click", () => {
        cancelReservationById(res.reservationId);
      });

      el.reservationsList.appendChild(item);
    });
  }

  function renderAll() {
    renderStats();
    renderRecentBooks();
    renderCatalogue();
    renderBookmarks();
    renderReservations();

    // If details modal is open, keep it synced
    if (state.activeModalBookId && !el.bookModalOverlay.classList.contains("hidden")) {
      openBookDetailsModal(state.activeModalBookId);
    }
  }

  /* ------------------------------------------------------------------------
     Bookmarks & Simulated Reservations Actions
     ------------------------------------------------------------------------ */

  function toggleBookmark(bookId) {
    const index = state.bookmarks.indexOf(bookId);
    const book = state.books.find((b) => b.id === bookId);

    if (index === -1) {
      state.bookmarks.push(bookId);
      showToast(`Bookmarked "${book ? book.title : bookId}"`);
    } else {
      state.bookmarks.splice(index, 1);
      showToast(`Removed "${book ? book.title : bookId}" from bookmarks`);
    }

    saveStorage(STORAGE_KEYS.BOOKMARKS, state.bookmarks);
    renderAll();
  }

  function clearAllBookmarks() {
    state.bookmarks = [];
    saveStorage(STORAGE_KEYS.BOOKMARKS, state.bookmarks);
    showToast("Cleared all saved bookmarks.");
    renderAll();
  }

  function generateReservationId() {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `RES-${year}-${randomDigits}`;
  }

  function reserveBook(bookId) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;

    if (getReservationForBook(bookId)) {
      showToast("You already have an active reservation for this book.");
      return;
    }

    const liveAvailable = getLiveAvailableCopies(book);
    if (liveAvailable <= 0) {
      showToast("Reservation unavailable: no copies left on shelf.");
      return;
    }

    const newReservation = {
      reservationId: generateReservationId(),
      bookId: book.id,
      bookTitle: book.title,
      shelf: book.shelf,
      reservedAt: new Date().toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    state.reservations.unshift(newReservation);
    saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);
    renderAll();
    openReservationConfirmationModal(newReservation, book);
  }

  function cancelReservationById(reservationId) {
    const existing = state.reservations.find((r) => r.reservationId === reservationId);
    if (!existing) return;

    state.reservations = state.reservations.filter((r) => r.reservationId !== reservationId);
    saveStorage(STORAGE_KEYS.RESERVATIONS, state.reservations);
    showToast(`Cancelled reservation ${reservationId}. Copy restored to shelf.`);
    renderAll();
  }

  function cancelReservationByBookId(bookId) {
    const existing = getReservationForBook(bookId);
    if (existing) {
      cancelReservationById(existing.reservationId);
    }
  }

  /* ------------------------------------------------------------------------
     Modals
     ------------------------------------------------------------------------ */

  function openBookDetailsModal(bookId) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;

    state.activeModalBookId = bookId;
    const liveAvailable = getLiveAvailableCopies(book);
    const isAvailable = liveAvailable > 0;
    const saved = isBookmarked(book.id);
    const existingRes = getReservationForBook(book.id);

    el.bookModalBody.innerHTML = `
      <div class="detail-layout">
        <img src="./${escapeHtml(book.cover)}" alt="Cover of ${escapeHtml(book.title)}" class="detail-cover" />
        <div>
          <div class="detail-header">
            <span class="category-tag">${escapeHtml(book.category)}</span>
            <h2 id="modalBookTitle">${escapeHtml(book.title)}</h2>
            <p class="detail-author">by ${escapeHtml(book.author)}</p>
          </div>

          <div class="detail-shelf-box">
            <div>
              <span class="shelf-box-label">Physical Shelf Location</span>
              <span class="shelf-box-value">${escapeHtml(book.shelf)}</span>
            </div>
            <span class="availability-badge ${isAvailable ? "available" : "unavailable"}">
              ${isAvailable ? `${liveAvailable} of ${book.totalCopies} Copies Available` : "0 Copies Available (Borrowed)"}
            </span>
          </div>

          <div class="detail-specs">
            <div class="spec-item">
              <span class="spec-label">Book ID</span>
              <span class="spec-val">${escapeHtml(book.id)}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">ISBN-13</span>
              <span class="spec-val">${escapeHtml(book.isbn)}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Publication Year</span>
              <span class="spec-val">${escapeHtml(book.year)}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Total Holding</span>
              <span class="spec-val">${escapeHtml(book.totalCopies)} copies</span>
            </div>
          </div>

          <p class="detail-desc">${escapeHtml(book.description)}</p>

          <div class="detail-actions">
            <button type="button" class="btn ${saved ? "btn-emerald" : "btn-outline"}" id="modalBookmarkBtn">
              ${saved ? "Bookmarked ✓" : "Add to Bookmarks"}
            </button>
            ${
              existingRes
                ? `<button type="button" class="btn btn-danger-outline" id="modalCancelResBtn">Cancel Reservation (${escapeHtml(existingRes.reservationId)})</button>`
                : `<button type="button" class="btn btn-indigo" id="modalReserveBtn" ${!isAvailable ? "disabled" : ""}>
                    ${isAvailable ? "Reserve Book (Simulated)" : "Unavailable for Reservation"}
                  </button>`
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById("modalBookmarkBtn").addEventListener("click", () => {
      toggleBookmark(book.id);
    });

    const reserveBtn = document.getElementById("modalReserveBtn");
    if (reserveBtn) {
      reserveBtn.addEventListener("click", () => {
        closeBookDetailsModal();
        reserveBook(book.id);
      });
    }

    const cancelResBtn = document.getElementById("modalCancelResBtn");
    if (cancelResBtn) {
      cancelResBtn.addEventListener("click", () => {
        cancelReservationById(existingRes.reservationId);
      });
    }

    el.bookModalOverlay.classList.remove("hidden");
  }

  function closeBookDetailsModal() {
    el.bookModalOverlay.classList.add("hidden");
    state.activeModalBookId = null;
  }

  function openReservationConfirmationModal(reservation, book) {
    el.reservationModalBody.innerHTML = `
      <div class="confirm-check">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h2 id="resModalHeading">Reservation Confirmed</h2>
      <p>Your simulated hold request for <strong>${escapeHtml(book.title)}</strong> has been recorded locally.</p>

      <div class="confirm-id-box">
        <span class="spec-label">Generated Reservation ID</span>
        <strong>${escapeHtml(reservation.reservationId)}</strong>
        <span class="spec-label">Shelf Pickup: ${escapeHtml(book.shelf)}</span>
      </div>

      <p class="section-sub">Note: This is a simulated academic reservation saved in browser Local Storage.</p>

      <div class="detail-actions" style="justify-content: center; margin-top: 1.25rem;">
        <button type="button" class="btn btn-outline" id="viewReservationsModalBtn">View My Reservations</button>
        <button type="button" class="btn btn-indigo" id="doneResModalBtn">Done</button>
      </div>
    `;

    document.getElementById("doneResModalBtn").addEventListener("click", closeReservationModal);
    document.getElementById("viewReservationsModalBtn").addEventListener("click", () => {
      closeReservationModal();
      switchView("reservations");
    });

    el.reservationModalOverlay.classList.remove("hidden");
  }

  function closeReservationModal() {
    el.reservationModalOverlay.classList.add("hidden");
  }

  /* ------------------------------------------------------------------------
     Event Listeners & Initialization
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Navigation buttons (sidebar + mobile bottom nav)
    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    el.bottomNavItems.forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // Dashboard search & shortcuts
    el.dashboardSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      state.searchQuery = el.dashboardSearchInput.value;
      el.catalogueSearchInput.value = state.searchQuery;
      switchView("catalogue");
      renderCatalogue();
    });

    el.viewAllCatalogueBtn.addEventListener("click", () => {
      switchView("catalogue");
    });

    // Catalogue live search & filters
    el.catalogueSearchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      el.dashboardSearchInput.value = state.searchQuery;
      renderCatalogue();
    });

    el.categoryFilter.addEventListener("change", (event) => {
      state.selectedCategory = event.target.value;
      renderCatalogue();
    });

    el.availabilityFilter.addEventListener("change", (event) => {
      state.availabilityFilter = event.target.value;
      renderCatalogue();
    });

    const resetAllFilters = () => {
      state.searchQuery = "";
      state.selectedCategory = "all";
      state.availabilityFilter = "all";
      el.dashboardSearchInput.value = "";
      el.catalogueSearchInput.value = "";
      el.categoryFilter.value = "all";
      el.availabilityFilter.value = "all";
      renderCatalogue();
    };

    el.clearFiltersBtn.addEventListener("click", resetAllFilters);
    el.emptyResetBtn.addEventListener("click", resetAllFilters);

    // Bookmarks & Reservations navigation helpers
    el.clearBookmarksBtn.addEventListener("click", clearAllBookmarks);
    el.browseFromBookmarksBtn.addEventListener("click", () => switchView("catalogue"));
    el.browseFromReservationsBtn.addEventListener("click", () => switchView("catalogue"));

    // Theme toggle
    el.themeToggleBtn.addEventListener("click", toggleTheme);

    // Modal closing
    el.closeBookModalBtn.addEventListener("click", closeBookDetailsModal);
    el.bookModalOverlay.addEventListener("click", (event) => {
      if (event.target === el.bookModalOverlay) closeBookDetailsModal();
    });

    el.closeResModalBtn.addEventListener("click", closeReservationModal);
    el.reservationModalOverlay.addEventListener("click", (event) => {
      if (event.target === el.reservationModalOverlay) closeReservationModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeBookDetailsModal();
        closeReservationModal();
      }
    });

    // Online / Offline listeners
    window.addEventListener("online", () => {
      updateNetworkIndicator();
      showToast("Back online. All library features synchronized.");
    });

    window.addEventListener("offline", () => {
      updateNetworkIndicator();
      showToast("You are offline. Cached books & bookmarks remain available.");
    });
  }

  async function initApp() {
    initTheme();
    state.bookmarks = loadStorageArray(STORAGE_KEYS.BOOKMARKS);
    state.reservations = loadStorageArray(STORAGE_KEYS.RESERVATIONS);

    updateNetworkIndicator();
    setupInstallPrompt();
    bindEvents();
    registerServiceWorker();

    await loadCatalogue();
    populateCategories();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", initApp);
})();
