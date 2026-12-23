let currentApps = [];

async function loadApps() {
  const grid = document.getElementById("app-grid");
  try {
    const res = await fetch("apps.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load apps.json");
    const apps = await res.json();
    currentApps = apps;

    if (!apps.length) {
      grid.innerHTML = '<p class="empty">No apps yet — check back soon!</p>';
      return;
    }

    grid.innerHTML = apps.map(renderCard).join("");
    bindModalEvents();
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty">Could not load apps. Try refreshing.</p>';
  }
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
      </div>
      ${playBadge}
      <div class="card-actions">
        <button class="btn btn-secondary" data-index="${index}">Details</button>
        <a class="btn" href="${app.apkUrl}" download="${app.slug}.apk">⬇ APK</a>
      </div>
    </article>
  `;
}

function bindModalEvents() {
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modal-body");

  document.querySelectorAll('[data-index]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const app = currentApps[Number(btn.dataset.index)];
      openModal(app);
    });
  });

  modal.addEventListener("click", (e) => {
    if (e.target.dataset.close === "true") {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

    // Fullscreen screenshot click
  modalBody.addEventListener("click", (e) => {
    if (e.target.tagName === "IMG" && e.target.closest(".shots")) {
      const viewer = document.createElement("div");
      viewer.className = "shot-viewer";
      viewer.innerHTML = `<img src="${e.target.src}" alt="" />`;
      viewer.addEventListener("click", () => viewer.remove());
      document.body.appendChild(viewer);
    }
  });
}

function openModal(app) {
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

  modalBody.innerHTML = `
    <div class="modal-head">
      <img src="${app.icon}" alt="${app.name} icon" />
      <div>
        <h2>${app.name}</h2>
        <div class="meta">
          <span>v${app.version}</span>
          ${app.size ? `<span>${app.size}</span>` : ""}
          ${app.updated ? `<span>${app.updated}</span>` : ""}
        </div>
      </div>
    </div>

    <p class="modal-longdesc">${app.longDesc || app.shortDesc}</p>

    ${shotsHtml}

    <div class="modal-actions">
      <a class="btn" href="${app.apkUrl}" download="${app.slug}.apk">⬇ Download APK (Android)</a>
    </div>
  `;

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

loadApps();

/* --- Build animated DOLLARIST letters --- */
function initBrandAnimation() {
  const word = document.getElementById("dollarist-word");
  if (!word) return;

  const text = "DOLLARIST";
  word.innerHTML = text
    .split("")
    .map((ch) => `<span class="letter">${ch}</span>`)
    .join("");

  // Wait for letters to finish appearing (3.2s + fade), then hold whole word clearly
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