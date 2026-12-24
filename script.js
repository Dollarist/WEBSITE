let allApps = [];
let currentCategory = "All";
let searchQuery = "";

async function loadApps() {
  const grid = document.getElementById("app-grid");
  try {
    const res = await fetch("apps.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load apps.json");
    allApps = await res.json();

    if (!allApps.length) {
      grid.innerHTML = '<p class="empty">No apps yet — check back soon!</p>';
      return;
    }

    buildCategoryFilters();
    renderApps();
    bindModalEvents();
    bindControls();
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty">Could not load apps. Try refreshing.</p>';
  }
}

function renderApps() {
  const grid = document.getElementById("app-grid");

  const filtered = allApps.filter((app) => {
    const matchesCategory =
      currentCategory === "All" ||
      (app.category && app.category.toLowerCase() === currentCategory.toLowerCase());

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      app.name.toLowerCase().includes(q) ||
      (app.shortDesc && app.shortDesc.toLowerCase().includes(q)) ||
      (app.longDesc && app.longDesc.toLowerCase().includes(q)) ||
      (app.category && app.category.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = '<p class="empty">No apps match your search.</p>';
    return;
  }

  grid.innerHTML = filtered.map(renderCard).join("");
  bindCardButtons();
}

function renderCard(app, index) {
  const playBadge = app.playStore
    ? ""
    : '<span class="badge soon">Play Store coming soon</span>';

  return `
    <article class="card">
      <div class="card-head">
        <img src="${app.icon}" alt="${app.name} icon" loading="lazy" />
        <h2>${app.name}</h2>
      </div>
      <p class="desc">${app.shortDesc}</p>
      <div class="meta">
        <span>v${app.version}</span>
        ${app.size ? `<span>${app.size}</span>` : ""}
        ${app.updated ? `<span>${app.updated}</span>` : ""}
        ${app.category ? `<span>· ${app.category}</span>` : ""}
      </div>
      ${playBadge}
      <div class="card-actions">
        <button class="btn btn-secondary" data-app="${app.slug}">Details</button>
        <a class="btn" href="${app.apkUrl}" download="${app.slug}.apk" data-download="true">⬇ APK</a>
      </div>
    </article>
  `;
}

function buildCategoryFilters() {
  const container = document.getElementById("category-filters");
  const categories = ["All", ...new Set(allApps.map((a) => a.category).filter(Boolean))];

  container.innerHTML = categories
    .map(
      (cat) =>
        `<button class="filter-btn ${cat === currentCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`
    )
    .join("");

  container.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCategory = btn.dataset.category;
      container.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderApps();
    });
  });
}

function bindControls() {
  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderApps();
  });
}

function bindCardButtons() {
  document.querySelectorAll("[data-app]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const app = allApps.find((a) => a.slug === btn.dataset.app);
      if (app) openModal(app);
    });
  });

  document.querySelectorAll("[data-download]").forEach((link) => {
    link.addEventListener("click", () => {
      showToast("Download started — open the file on your Android phone to install.");
    });
  });
}

function bindModalEvents() {
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modal-body");

  modal.addEventListener("click", (e) => {
    if (e.target.dataset.close === "true") closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  modalBody.addEventListener("click", (e) => {
    if (e.target.tagName === "IMG" && e.target.closest(".shots")) {
      const viewer = document.createElement("div");
      viewer.className = "shot-viewer";
      viewer.innerHTML = `<img src="${e.target.src}" alt="" />`;
      viewer.addEventListener("click", () => viewer.remove());
      document.body.appendChild(viewer);
    }

    if (e.target.id === "modal-share-btn") {
      shareApp(window._currentModalApp);
    }

    if (e.target.id === "modal-feedback-btn") {
      const app = window._currentModalApp;
      window.location.href = `mailto:support@dollarist.app?subject=Feedback: ${encodeURIComponent(app.name)}`;
    }
  });
}

function openModal(app) {
  window._currentModalApp = app;
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modal-body");

  const shotsHtml =
    app.screenshots && app.screenshots.length
      ? `
        <h3 class="modal-section-title">Screenshots</h3>
        <div class="shots">
          ${app.screenshots
            .map((src) => `<img src="${src}" alt="${app.name} screenshot" loading="lazy" />`)
            .join("")}
        </div>
      `
      : "";

  const changelogHtml =
    app.changelog && app.changelog.length
      ? `
        <h3 class="modal-section-title">What's New in v${app.version}</h3>
        <ul class="changelog-list">
          ${app.changelog.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      `
      : "";

  modalBody.innerHTML = `
    <div class="modal-head">
      <img src="${app.icon}" alt="${app.name} icon" />
      <div>
        <h2>${app.name}</h2>
        <div class="meta">
          <span>v${app.version}</span>
          ${app.size ? `<span>${app.size}</span>` : ""}
          ${app.updated ? `<span>${app.updated}</span>` : ""}
          ${app.category ? `<span>· ${app.category}</span>` : ""}
        </div>
      </div>
    </div>

    <p class="modal-longdesc">${app.longDesc || app.shortDesc}</p>

    ${changelogHtml}
    ${shotsHtml}

    <div class="modal-actions">
      <a class="btn" href="${app.apkUrl}" download="${app.slug}.apk" data-download="true">⬇ Download APK (Android)</a>
    </div>
    <div class="modal-actions" style="margin-top: 0.75rem;">
      <button class="btn btn-secondary" id="modal-share-btn">Share</button>
      <button class="btn btn-secondary" id="modal-feedback-btn">Feedback</button>
    </div>
  `;

  const dlBtn = modalBody.querySelector("[data-download]");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      showToast("Download started — open the file on your Android phone to install.");
    });
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = document.getElementById("modal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function shareApp(app) {
  const shareData = {
    title: app.name,
    text: `${app.name} — ${app.shortDesc}`,
    url: `https://dollarist.app/?app=${app.slug}`,
  };

  if (navigator.share) {
    navigator.share(shareData).catch(() => {});
  } else {
    navigator.clipboard
      .writeText(`${app.name} — ${app.shortDesc}\n${shareData.url}`)
      .then(() => showToast("Link copied to clipboard!"))
      .catch(() => showToast("Could not copy link."));
  }
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

/* --- Build animated DOLLARIST letters --- */
function initBrandAnimation() {
  const word = document.getElementById("dollarist-word");
  if (!word) return;

  const text = "DOLLARIST";
  word.innerHTML = text
    .split("")
    .map((ch) => `<span class="letter">${ch}</span>`)
    .join("");

  function runWholePulse() {
    setTimeout(() => {
      word.classList.add("whole");
      setTimeout(() => word.classList.remove("whole"), 4500);
    }, 3600);
  }

  runWholePulse();
  setInterval(runWholePulse, 14000);
}

initBrandAnimation();
loadApps();