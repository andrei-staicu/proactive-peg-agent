// Project page helpers.
// 1. Any <video> or <img> with data-ph="ID | what goes here" that fails to load is replaced by a
//    dashed placeholder box showing the ID, the expected file and the description. Drop the file
//    at the path in src and the placeholder disappears on reload.
// 2. Elements with data-shot="<shot id>" get a caption from static/data/media_manifest.json
//    (written by tools/render_media.py). Needs a local server: python -m http.server -d docs
// 3. #notification-card is filled from static/data/notification_example.json.

function makePlaceholder(el) {
  const [id, ...rest] = (el.dataset.ph || "MEDIA | missing").split("|");
  const box = document.createElement("div");
  box.className = "ph-box" + (el.dataset.phRatio ? " ph-" + el.dataset.phRatio : "");
  box.innerHTML =
    '<div class="ph-id">' + id.trim() + "</div>" +
    '<div class="ph-file">' + (el.getAttribute("src") || "") + "</div>" +
    '<div class="ph-desc">' + rest.join("|").trim() + "</div>";
  el.replaceWith(box);
}

function wirePlaceholders() {
  document.querySelectorAll("video[data-ph], img[data-ph]").forEach((el) => {
    el.addEventListener("error", () => makePlaceholder(el), { once: true });
    // the error may have fired before this script ran
    if (el.tagName === "IMG" && el.complete && el.naturalWidth === 0) makePlaceholder(el);
    if (el.tagName === "VIDEO" && (el.error || el.networkState === 3)) makePlaceholder(el);
  });
}

function fmt(x, digits) { return Number(x).toFixed(digits); }

function captionFor(e) {
  const p = e.params || {};
  const parts = [];
  if (p.clearance !== undefined) parts.push("clearance " + fmt(p.clearance * 1e6, 0) + " µm (c = " + fmt(e.c * 100, 2) + "%)");
  if (p.friction !== undefined) parts.push("μ = " + p.friction);
  if (p.tilt_deg) parts.push("tilt " + p.tilt_deg + "°");
  if (p.offset_x) parts.push("offset " + fmt(p.offset_x * 1e3, 2) + " mm");
  if (p.robot === "none") parts.push("no arm");
  const out = '<span class="outcome outcome-' + e.outcome + '">' + e.outcome + "</span>";
  return out + " · " + parts.join(", ") + " · depth " + e.depth_mm + " mm";
}

async function fillCaptions() {
  let m;
  try {
    const r = await fetch("./static/data/media_manifest.json");
    if (!r.ok) return;
    m = await r.json();
  } catch (_) { return; }
  document.querySelectorAll("[data-shot]").forEach((el) => {
    const e = m[el.dataset.shot];
    if (e) el.innerHTML = captionFor(e);
  });
  document.querySelectorAll("[data-whitney]").forEach((el) => {
    const e = m[el.dataset.whitney];
    if (e && e.whitney_outcome) {
      el.innerHTML = 'Whitney predicts <span class="outcome outcome-' + e.whitney_outcome + '">' +
        e.whitney_outcome + "</span> for the same parameters (lateral scale exaggerated)";
    }
  });
}

async function fillNotification() {
  const card = document.getElementById("notification-card");
  if (!card) return;
  let n;
  try {
    const r = await fetch("./static/data/notification_example.json");
    if (!r.ok) return;
    n = await r.json();
  } catch (_) { return; }
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  card.querySelector(".n-sev").textContent = n.severity;
  card.querySelector(".n-sev").className = "n-sev sev-" + n.severity;
  card.querySelector(".n-type").textContent = n.type;
  card.querySelector(".n-runs").textContent = (n.run_ids || []).join(", ");
  card.querySelector(".n-evidence").innerHTML = esc(n.evidence);
  card.querySelector(".n-action").textContent = n.suggested_action;
  card.querySelector(".n-conf").textContent = Number(n.confidence).toFixed(2);
  card.classList.remove("is-placeholder");
}

function wireHero() {
  const v = document.querySelector(".hero-video video");
  if (!v) return;
  const hide = () => document.querySelector(".hero-video").classList.add("is-missing");
  v.addEventListener("error", hide, { once: true });
  if (v.error || v.networkState === 3) hide();
}

document.addEventListener("DOMContentLoaded", () => {
  wireHero();
  wirePlaceholders();
  fillCaptions();
  fillNotification();
});
