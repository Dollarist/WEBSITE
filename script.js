async function loadApps() {
  const grid = document.getElementById("app-grid");
  try {
    const res = await fetch("apps.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load apps.json");
    const apps = await res.json();

    if (!apps.length) {
      grid.innerHTML = '<p class="empty">No apps yet — check back soon!</p>';
      return;
    }

    grid.innerHTML = apps.map(renderCard).join("");
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty">Could not load apps. Try refreshing.</p>';
  }
}

function renderCard(app) {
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
<a class="btn" href="${app.apkUrl}" download="${app.slug}.apk">⬇ Download APK (Android)</a>
    </article>
  `;
}

loadApps();