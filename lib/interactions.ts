/* Daybreak Hack — interaction layer (L2), ported from the static main.js.
   One rAF-throttled scroll loop drives: nav state, nav zone, event clock,
   hero parallax, sunrise, schedule progress. Everything else is IntersectionObserver.
   Word splitting (data-rise) and the screen-reader copy of scramble labels are
   rendered by React now; this only animates. Returns a cleanup function. */

type Line = [string, string?];

export function initInteractions(): () => void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

  const ac = new AbortController();
  const signal = ac.signal;
  let alive = true;
  const raf = (fn: FrameRequestCallback) => requestAnimationFrame((t) => { if (alive) fn(t); });

  /* ---------- Scramble labels ---------- */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/";
  function scramble(el: HTMLElement) {
    const final = el.dataset.final ?? "";
    const len = final.length;
    const start = performance.now();
    const dur = Math.min(900, 280 + len * 22);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const settled = Math.floor(p * len);
      let out = "";
      for (let i = 0; i < len; i++) {
        const c = final[i];
        out += i < settled || c === " " || c === "·" ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) raf(tick);
    };
    raf(tick);
  }
  $$("[data-scramble]").forEach((el) => { el.dataset.final = el.textContent ?? ""; });

  /* ---------- Count-up ---------- */
  function countUp(el: HTMLElement) {
    const target = Number(el.dataset.count);
    const pre = el.dataset.prefix || "";
    const suf = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1400;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + Math.round(target * eased).toLocaleString("en") + suf;
      if (p < 1) raf(tick);
    };
    raf(tick);
  }

  /* ---------- Typewriter terminal ---------- */
  const typer = $("#typer");
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  let typerTimer = 0;
  function renderTyper(el: HTMLElement, full: boolean) {
    const lines = JSON.parse(el.dataset.lines ?? "[]") as Line[];
    const html = (n: number) => {
      let left = n;
      let out = "";
      for (const [cls, txt = ""] of lines) {
        if (cls === "br") { out += "<br>"; continue; }
        const take = full ? txt : txt.slice(0, Math.max(0, left));
        left -= txt.length;
        if (take) out += cls ? `<span class="${cls}">${esc(take)}</span>` : esc(take);
        if (!full && left <= 0) break;
      }
      return out + '<span class="caret"></span>';
    };
    if (full) { el.innerHTML = html(Infinity); return; }
    const total = lines.reduce((s, [c, t = ""]) => s + (c === "br" ? 0 : t.length), 0);
    let n = 0;
    const step = () => {
      if (!alive) return;
      n += 1;
      el.innerHTML = html(n);
      if (n < total) typerTimer = window.setTimeout(step, 28 + Math.random() * 40);
    };
    step();
  }

  /* ---------- Reveal observer ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add("in");
      if (el.dataset.count && !reduced) countUp(el);
      if (el.dataset.final && !reduced) scramble(el);
      if (el === typer) renderTyper(el, reduced);
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });

  $$(".reveal, [data-rise], [data-count], [data-scramble]").forEach((el) => io.observe(el));
  if (typer) io.observe(typer);

  /* ---------- Spotlight cards (rAF-throttled) ---------- */
  if (canHover) {
    $$(".spot").forEach((card) => {
      let frame = 0, x = 0, y = 0;
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        x = ev.clientX - r.left; y = ev.clientY - r.top;
        if (frame) return;
        frame = raf(() => {
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);
          frame = 0;
        });
      }, { signal });
    });
  }

  /* ---------- Magnetic CTAs ---------- */
  if (canHover && !reduced) {
    $$(".magnet").forEach((btn) => {
      let frame = 0, dx = 0, dy = 0;
      btn.addEventListener("pointermove", (ev) => {
        const r = btn.getBoundingClientRect();
        dx = (ev.clientX - (r.left + r.width / 2)) * 0.22;
        dy = (ev.clientY - (r.top + r.height / 2)) * 0.32;
        if (frame) return;
        frame = raf(() => {
          btn.style.setProperty("--mx", `${dx}px`);
          btn.style.setProperty("--my", `${dy}px`);
          frame = 0;
        });
      }, { signal });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      }, { signal });
    });
  }

  /* ---------- Mobile menu ---------- */
  const toggle = $("#nav-toggle")!;
  const panel = $("#nav-panel")!;
  const setMenu = (open: boolean) => {
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setMenu(!panel.classList.contains("is-open")), { signal });
  $$("a", panel).forEach((a) => a.addEventListener("click", () => setMenu(false), { signal }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); }, { signal });

  /* ---------- Scroll loop ---------- */
  const nav = $("#nav")!;
  const clock = $("#clock")!;
  const clockTime = $("#clock-time")!;
  const clockBody = $<SVGCircleElement>("#clock-body")!;
  const aurora = $("#aurora")!;
  const heroInner = $("#hero-inner")!;
  const sunrise = $("#sunrise")!;
  const timeline = $("#timeline")!;
  const stops = $$("li", timeline);
  const madeIt = $("#made-it")!;
  const zoned = $$("main > section[data-zone], footer[data-zone], #sunrise");

  const START_MIN = 18 * 60; // 18:00
  const SPAN_MIN = 12 * 60;  // → 06:00
  const fmt = (m: number) => {
    const t = Math.round(m) % (24 * 60);
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  };

  function zoneAt(y: number) {
    for (const s of zoned) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        // The sunrise section turns to day once its lighter lower half is under the nav.
        if (s === sunrise) return (y - r.top) / r.height > 0.55 ? "day" : "night";
        return s.dataset.zone ?? "night";
      }
    }
    return "night";
  }

  let ticking = false;
  function update() {
    ticking = false;
    const y = scrollY;
    const vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = Math.min(1, Math.max(0, y / max));

    // Nav
    nav.classList.toggle("is-scrolled", y > 24);
    const zone = zoneAt(40);
    if (nav.dataset.zone !== zone) { nav.dataset.zone = zone; panel.dataset.zone = zone; }

    // Event clock: 18:00 → 06:00 across the page
    const done = p > 0.985;
    clockTime.textContent = done ? "06:00 ✓" : fmt(START_MIN + p * SPAN_MIN);
    const a = Math.PI * p;
    clockBody.setAttribute("cx", (20 - 16 * Math.cos(a)).toFixed(2));
    clockBody.setAttribute("cy", (20 - 16 * Math.sin(a)).toFixed(2));
    clock.classList.toggle("is-dawn", p > 0.6);
    clock.classList.toggle("is-done", done);
    madeIt.classList.toggle("in", done);

    if (reduced) return;

    // Hero parallax (only while visible)
    if (y < vh * 1.2) {
      aurora.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
      heroInner.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
    }

    // Sunrise: --rise 0 → 1 as the section crosses the viewport
    const sr = sunrise.getBoundingClientRect();
    if (sr.top < vh && sr.bottom > 0) {
      const rise = Math.min(1, Math.max(0, (vh - sr.top) / (sr.height * 0.9)));
      sunrise.style.setProperty("--rise", rise.toFixed(3));
    }

    // Schedule progress line
    const tr = timeline.getBoundingClientRect();
    const fill = Math.min(1, Math.max(0, (vh * 0.6 - tr.top) / tr.height));
    timeline.style.setProperty("--fill", fill.toFixed(3));
    const lineY = tr.top + fill * tr.height;
    stops.forEach((li) => li.classList.toggle("passed", li.getBoundingClientRect().top + 26 <= lineY));
  }

  const onScroll = () => { if (!ticking) { ticking = true; raf(update); } };
  addEventListener("scroll", onScroll, { passive: true, signal });
  addEventListener("resize", onScroll, { passive: true, signal });

  if (reduced) {
    sunrise.style.setProperty("--rise", "1");
    timeline.style.setProperty("--fill", "1");
    stops.forEach((li) => li.classList.add("passed"));
  }
  update();

  return () => {
    alive = false;
    ac.abort();
    io.disconnect();
    clearTimeout(typerTimer);
  };
}
