// Animated replay of a real agent campaign: terminal + run grid + flagged-run clip.
// Data: static/data/agent_replay.json, written by tools/render_agent_replay.py from events.jsonl.
// Without the JSON (or when served from file://) the static fallback in #agent-replay stays visible.

(function () {
  const root = document.getElementById("agent-replay");
  if (!root) return;
  const term = root.querySelector(".ar-term-body");
  const grid = root.querySelector(".ar-grid");
  const flagTitle = root.querySelector(".ar-flag-title");
  const clip = root.querySelector(".ar-clip");
  const clock = root.querySelector(".ar-clock");
  const btn = root.querySelector(".ar-restart");
  const CPS = 90;
  let timers = [];
  let data = null;

  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const hms = (s) => {
    s = Math.round(s);
    const p = (n) => String(n).padStart(2, "0");
    return "+" + p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
  };

  function allRuns() {
    const seen = new Set(), out = [];
    data.lines.forEach((ln) => (ln.grid_add || []).forEach((g) => {
      if (!seen.has(g.run_id)) { seen.add(g.run_id); out.push(g); }
    }));
    return out;
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    term.innerHTML = "";
    grid.innerHTML = "";
    allRuns().forEach((g) => {
      const c = document.createElement("span");
      c.className = "ar-cell";
      c.dataset.run = g.run_id;
      c.title = "run " + g.run_id;
      grid.appendChild(c);
    });
    flagTitle.textContent = "agent is watching the campaign…";
    flagTitle.classList.remove("is-alert");
    if (clip) { clip.pause(); clip.classList.add("is-hidden"); }
  }

  function typeInto(el, text, done) {
    let i = 0;
    const step = () => {
      i = Math.min(text.length, i + 3);
      el.textContent = text.slice(0, i);
      if (i < text.length) timers.push(setTimeout(step, 3000 / CPS));
      else if (done) done();
    };
    step();
  }

  function show(ln) {
    const row = document.createElement("div");
    row.className = "ar-line ar-" + ln.style;
    term.appendChild(row);
    if (["cmd", "think", "call"].includes(ln.style) && !ln.cont) typeInto(row, ln.text);
    else row.textContent = ln.text;
    term.scrollTop = term.scrollHeight;
    clock.textContent = "real time " + hms(ln.t_real || 0) + " (sped up)";
    (ln.grid_add || []).forEach((g) => {
      const c = grid.querySelector('[data-run="' + g.run_id + '"]');
      if (c) { c.className = "ar-cell o-" + (g.outcome || "none"); c.title = "run " + g.run_id + ": " + g.outcome; }
    });
    if (ln.alert) applyAlert(ln);
  }

  function applyAlert(ln) {
    (ln.flag_runs || []).forEach((r) => {
      const c = grid.querySelector('[data-run="' + r + '"]');
      if (c) c.classList.add("is-flagged");
    });
    flagTitle.textContent = "Flagged: runs " + (ln.flag_runs || []).join(", ");
    flagTitle.classList.add("is-alert");
    if (clip && data.flagged_video) {
      clip.classList.remove("is-hidden");
      clip.currentTime = 0;
      clip.play().catch(() => {});
    }
  }

  function play() {
    reset();
    data.lines.forEach((ln) => timers.push(setTimeout(() => show(ln), ln.t * 1000)));
    timers.push(setTimeout(play, (data.duration + 6) * 1000));   // loop
  }

  function showAll() {   // reduced motion: everything at once
    reset();
    data.lines.forEach((ln) => {
      const row = document.createElement("div");
      row.className = "ar-line ar-" + ln.style;
      row.textContent = ln.text;
      term.appendChild(row);
      (ln.grid_add || []).forEach((g) => {
        const c = grid.querySelector('[data-run="' + g.run_id + '"]');
        if (c) c.className = "ar-cell o-" + (g.outcome || "none");
      });
    });
    term.scrollTop = term.scrollHeight;
    const a = data.lines.find((l) => l.alert);
    if (a) applyAlert(a);
  }

  fetch("./static/data/agent_replay.json")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => {
      data = d;
      root.classList.add("is-live");
      root.querySelector(".ar-model").textContent = d.model + " · " + (d.campaign_id || "");
      if (clip && d.flagged_video) clip.src = d.flagged_video;
      // ?replay=end shows the final state at once (static screenshots, reduced motion)
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        new URLSearchParams(location.search).get("replay") === "end";
      // start when scrolled into view
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); reduce ? showAll() : play(); }
      }, { threshold: 0.3 });
      io.observe(root);
      btn.addEventListener("click", () => (reduce ? showAll() : play()));
    })
    .catch(() => {});
})();
