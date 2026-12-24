/* ==========================================================
   IPP PROTECCIÓN IPPKMG · «EL PERÍMETRO»
   - Todo el contenido es visible por defecto; el JS solo lo mejora.
   - Revelados: IntersectionObserver + respaldo por geometría.
   - Scrub de scroll: --p (0..1) suavizado con lerp 0.08.
   ========================================================== */

// Única fuente del número de WhatsApp (formato internacional sin "+")
const WHATSAPP_NUMBER = "528686016572";

(function () {
  "use strict";

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = () => window.matchMedia("(min-width:1024px)").matches;
  const safe = (fn) => { try { fn(); } catch (e) { /* un módulo roto no debe tumbar al resto */ } };

  /* ---------- WhatsApp ---------- */
  const waLink = (text) =>
    "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);

  safe(function initWA() {
    const els = $$("[data-wa]");
    if (!WHATSAPP_NUMBER) {
      els.forEach((el) => { el.hidden = true; });
      const send = $("#f-send"); if (send) send.hidden = true;
      return;
    }
    els.forEach((el) => {
      el.href = waLink(el.dataset.wa);
      el.target = "_blank";
      el.rel = "noopener";
    });
  });

  /* ---------- Cargador ---------- */
  const loaderEl = $("#loader");
  let heroStarted = false;
  let loaderDone = false;

  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    const hero = $(".hero");
    if (hero) hero.classList.add("go");
    const h1 = $("#h1");
    if (!h1) return;
    if (!h1.classList.contains("is-split") || reduced) { h1.classList.add("is-in"); return; }
    if (window.anime) {
      window.anime({
        targets: "#h1 .ch",
        translateY: ["112%", "0%"],
        delay: window.anime.stagger(28),
        duration: 900,
        easing: "easeOutExpo",
        complete: () => h1.classList.add("is-in")
      });
    } else {
      h1.classList.add("css-t");
      requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add("is-in")));
    }
    setTimeout(() => {
      if (!h1.classList.contains("is-in")) {
        $$("#h1 .ch").forEach((c) => { c.style.transform = "none"; });
        h1.classList.add("is-in");
      }
    }, 4500);
  }

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loaderEl) {
      loaderEl.classList.add("open");
      setTimeout(() => { loaderEl.classList.add("gone"); }, 600);
    }
    html.classList.remove("loading");
    startHero();
  }

  safe(function initLoader() {
    if (!loaderEl || reduced) { loaderDone = true; html.classList.remove("loading"); return; }
    html.classList.add("loading");
    const ticks = $(".ld-ticks");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l.setAttribute("x1", (100 + Math.cos(a) * 78).toFixed(2));
      l.setAttribute("y1", (100 + Math.sin(a) * 78).toFixed(2));
      l.setAttribute("x2", (100 + Math.cos(a) * 86).toFixed(2));
      l.setAttribute("y2", (100 + Math.sin(a) * 86).toFixed(2));
      ticks.appendChild(l);
    }
    const tickEls = $$(".ld-ticks line");
    const logs = $$(".ld-log li");
    const num = $("#ldNum");
    const draw = $(".ld-draw");
    const bar = $(".ld-bar");
    const dur = 1350;
    const t0 = performance.now();
    function step(now) {
      if (loaderDone) return;
      const p = clamp((now - t0) / dur);
      const v = Math.round(p * 100);
      num.textContent = String(v).padStart(3, "0");
      draw.style.strokeDashoffset = (1 - p).toFixed(4);
      bar.style.setProperty("--ld", p.toFixed(4));
      const n = Math.floor(p * 12);
      tickEls.forEach((t, i) => t.classList.toggle("on", i < n));
      logs.forEach((li, i) => li.classList.toggle("on", p > [0.08, 0.42, 0.88][i]));
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(finishLoader, 80);
    }
    requestAnimationFrame(step);
    setTimeout(finishLoader, 2300); // respaldo duro
  });

  /* ---------- Cabecera y menú ---------- */
  safe(function initHeader() {
    const burger = $("#burger"), menu = $("#menu");
    if (!burger || !menu) return;
    const set = (open) => {
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", !open);
      html.classList.toggle("menu-open", open);
    };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", () => { if (isDesktop()) set(false); });
  });

  /* ---------- Marquesinas: clonar contenido ---------- */
  safe(function initMarquee() {
    $$(".mq-track").forEach((tr) => {
      const kids = Array.from(tr.children);
      for (let c = 0; c < 3; c++) {
        kids.forEach((k) => {
          const cl = k.cloneNode(true);
          cl.setAttribute("aria-hidden", "true");
          cl.removeAttribute("role");
          cl.classList.add("clone");
          tr.appendChild(cl);
        });
      }
      if (tr.classList.contains("mq-c2")) tr.classList.add("rev");
    });
  });

  /* ---------- Separar palabras / letras ---------- */
  safe(function splitH1() {
    const h1 = $("#h1");
    if (!h1) return;
    let k = 0;
    $$(".ln", h1).forEach((ln) => {
      const text = ln.textContent;
      ln.textContent = "";
      text.split(" ").forEach((word, wi, arr) => {
        const wd = document.createElement("span");
        wd.className = "wd";
        Array.from(word).forEach((chr) => {
          const s = document.createElement("span");
          s.className = "ch";
          s.style.setProperty("--k", k++);
          s.textContent = chr;
          wd.appendChild(s);
        });
        ln.appendChild(wd);
        if (wi < arr.length - 1) ln.appendChild(document.createTextNode(" "));
      });
    });
    h1.classList.add("is-split");
  });

  safe(function splitWords() {
    $$("[data-words]").forEach((root) => {
      const spans = [];
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const parts = n.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
              const s = document.createElement("span");
              s.className = "w";
              s.textContent = part;
              spans.push(s);
              frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(root);
      spans.forEach((s, i) => s.style.setProperty("--k", (i / Math.max(1, spans.length - 1)).toFixed(4)));
    });
  });

  /* ---------- Revelados con respaldo por geometría ---------- */
  const rvEls = $$(".rv,.rv-l,.rv-r");

  function countUp(num) {
    if (num.dataset.done) return;
    num.dataset.done = "1";
    const to = parseFloat(num.dataset.to), pre = num.dataset.pre || "", suf = num.dataset.suf || "";
    if (reduced || isNaN(to)) return;
    const t0 = performance.now(), dur = 1500;
    (function tick(now) {
      const p = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      num.textContent = pre + Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
      else num.textContent = pre + to + suf;
    })(t0);
  }

  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    $$(".num", el).forEach(countUp);
  }

  function revealByGeometry() {
    const vh = window.innerHeight;
    rvEls.forEach((el) => {
      if (el.classList.contains("is-in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.97) reveal(el); // en pantalla o ya superado
    });
  }

  safe(function initReveal() {
    if (!("IntersectionObserver" in window)) { rvEls.forEach(reveal); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });
    rvEls.forEach((el) => io.observe(el));
  });

  /* ---------- Scrub de scroll ---------- */
  const scrubs = $$(".scrub").map((el) => ({
    el,
    mode: el.id === "wordmark" ? "enter" : (el.dataset.mode || "flow"),
    t: 1, c: 1, first: true
  }));
  const progs = $("#programas");
  const tabs = $$(".tab");
  const tabsBar = $(".tabs-bar");
  const panels = $$(".panel");
  const scope = $("#scope");
  const flash = $(".tiro-flash");
  let looping = false;

  function targetOf(s) {
    const r = s.el.getBoundingClientRect(), vh = window.innerHeight;
    let p;
    if (s.mode === "sticky") { const den = r.height - vh; p = den > 0 ? -r.top / den : 1; }
    else if (s.mode === "enter") p = (vh - r.top) / (vh * 0.7);
    else p = (vh * 0.85 - r.top) / (r.height * 0.9);
    return clamp(p);
  }

  function apply(s) {
    s.el.style.setProperty("--p", s.c.toFixed(4));
    if (s.el === progs) {
      const idx = Math.round(s.c * 3);
      tabs.forEach((t, i) => {
        t.classList.toggle("on", i === idx);
        t.setAttribute("aria-selected", i === idx);
      });
      const v2 = $(".vis-2"), tg = $(".target");
      if (v2) v2.style.setProperty("--gx", ((s.c * 3 - 1) * 36).toFixed(1) + "px");
      if (tg) tg.style.setProperty("--ty", ((2 - s.c * 3) * 26).toFixed(1) + "px");
    }
    if (s.el.id === "tiro" && scope) {
      const lock = s.c > 0.62;
      if (lock && !scope.classList.contains("locked")) {
        scope.classList.add("locked");
        if (flash) { flash.classList.remove("fire"); void flash.offsetWidth; flash.classList.add("fire"); }
      } else if (!lock) scope.classList.remove("locked");
    }
  }

  function loop() {
    let moving = false;
    scrubs.forEach((s) => {
      const d = s.t - s.c;
      if (Math.abs(d) > 0.0006) { s.c += d * (reduced ? 1 : 0.08); moving = true; }
      else s.c = s.t;
      apply(s);
    });
    if (moving) requestAnimationFrame(loop); else looping = false;
  }

  function updateScrub(instant) {
    scrubs.forEach((s) => {
      s.t = targetOf(s);
      if (s.first || instant) { s.c = s.t; s.first = false; apply(s); }
    });
    if (!looping) { looping = true; requestAnimationFrame(loop); }
  }

  function updateStack() {
    if (isDesktop()) { panels.forEach((p) => p.style.setProperty("--q", 0)); return; }
    const vh = window.innerHeight;
    panels.forEach((p, i) => {
      const next = panels[i + 1];
      let q = 0;
      if (next) {
        const stickyTop = 64 + 12 + i * 14;
        const d = next.getBoundingClientRect().top - (stickyTop + 14);
        q = clamp(1 - d / (vh * 0.6));
      }
      p.style.setProperty("--q", q.toFixed(3));
    });
  }

  safe(function initTabs() {
    tabs.forEach((t) => t.addEventListener("click", () => {
      if (!progs) return;
      const i = parseInt(t.dataset.i, 10);
      const top = progs.getBoundingClientRect().top + window.scrollY;
      const den = progs.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + den * (i / 3) + 2, behavior: reduced ? "auto" : "smooth" });
    }));
  });

  /* ---------- Scroll general ---------- */
  const header = $("#hdr");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      html.style.setProperty("--sp", (max > 0 ? clamp(y / max) : 0).toFixed(4));
      if (header) header.classList.toggle("scrolled", y > 24);
      safe(() => updateScrub(false));
      safe(updateStack);
      safe(revealByGeometry);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { safe(() => updateScrub(true)); onScroll(); }, { passive: true });
  window.addEventListener("load", () => { safe(() => updateScrub(true)); onScroll(); });
  safe(() => updateScrub(true));
  safe(updateStack);
  onScroll();
  setTimeout(revealByGeometry, 2000);
  setTimeout(revealByGeometry, 4500);

  /* ---------- Hero: lienzo de partículas ---------- */
  const heroEl = $(".hero");
  let px = 0, py = 0;
  safe(function initCanvas() {
    const c = $("#heroCanvas");
    if (!c || !c.getContext) return;
    const ctx = c.getContext("2d");
    let w = 0, h = 0, dpr = 1, parts = [], inView = true;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 700 ? 45 : 80;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.2, vy: -(0.15 + Math.random() * 0.4),
        r: 0.6 + Math.random() * 1.2, a: 0.25 + Math.random() * 0.6, z: 0.3 + Math.random() * 0.9
      }));
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!reduced) { p.x += p.vx; p.y += p.vy; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        p._x = p.x + px * 18 * p.z; p._y = p.y + py * 12 * p.z;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i];
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j], dx = a._x - b._x, dy = a._y - b._y, d = dx * dx + dy * dy;
          if (d < 12100) {
            ctx.strokeStyle = "rgba(209,166,75," + (0.1 * (1 - Math.sqrt(d) / 110)).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a._x, a._y); ctx.lineTo(b._x, b._y); ctx.stroke();
          }
        }
      }
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        ctx.fillStyle = "rgba(240,213,140," + p.a + ")";
        ctx.beginPath(); ctx.arc(p._x, p._y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function run() {
      if (inView && !document.hidden) frame();
      if (!reduced) requestAnimationFrame(run);
    }
    size();
    window.addEventListener("resize", size, { passive: true });
    if ("IntersectionObserver" in window && heroEl) {
      new IntersectionObserver((e) => { inView = e[0].isIntersecting; }).observe(heroEl);
    }
    if (reduced) { frame(); } else requestAnimationFrame(run);
  });

  /* ---------- Hero: puntero (inclinación del escudo) ---------- */
  safe(function initPointer() {
    const tilt = $("#shieldTilt");
    window.addEventListener("pointermove", (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (tilt && !reduced) { tilt.style.setProperty("--mx", px.toFixed(3)); tilt.style.setProperty("--my", py.toFixed(3)); }
    }, { passive: true });
  });

  /* ---------- Hero: etiqueta que se decodifica ---------- */
  safe(function initScramble() {
    const el = $("#scr");
    if (!el || reduced) return;
    const words = ["KRAV MAGA", "PROTECCIÓN EJECUTIVA", "MANEJO DE ARMAS", "MEDICINA TÁCTICA"];
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%/<>";
    let i = 0, busy = false;
    function to(text) {
      if (busy) return; busy = true;
      const t0 = performance.now(), dur = 750;
      (function tick(now) {
        const p = clamp((now - t0) / dur), n = Math.floor(p * text.length);
        let out = "";
        for (let k = 0; k < text.length; k++) {
          if (text[k] === " ") out += " ";
          else out += k < n ? text[k] : chars[(Math.random() * chars.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(tick); else { el.textContent = text; busy = false; }
      })(t0);
    }
    setInterval(() => { if (!document.hidden) { i = (i + 1) % words.length; to(words[i]); } }, 3200);
  });

  /* ---------- Reloj en vivo ---------- */
  safe(function initClock() {
    const el = $("#clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("es-MX", { timeZone: "America/Mexico_City", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  });

  /* ---------- Inclinación 3D en tarjetas ---------- */
  safe(function initTilt() {
    if (!window.matchMedia("(pointer:fine)").matches || reduced) return;
    $$("[data-tilt]").forEach((el) => {
      const max = el.classList.contains("soc") ? 7 : 16;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 2 * max).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 2 * max).toFixed(2) + "deg");
        el.style.setProperty("--gx", (x * r.width).toFixed(0) + "px");
        el.style.setProperty("--gy", (y * r.height).toFixed(0) + "px");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
      });
    });
  });

  /* ---------- Cursor retícula ---------- */
  safe(function initCursor() {
    if (!window.matchMedia("(pointer:fine)").matches || reduced) return;
    const ret = $(".reticle");
    if (!ret) return;
    html.classList.add("cur");
    let tx = -100, ty = -100, cx = -100, cy = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      const t = e.target;
      html.classList.toggle("cur-big", !!(t.closest && t.closest("a,button,summary,select,.tab,[data-tilt]")));
      html.classList.toggle("cur-red", !!(t.closest && t.closest("#tiro")));
    }, { passive: true });
    (function move() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      ret.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
      requestAnimationFrame(move);
    })();
  });

  /* ---------- FAQ con altura animada ---------- */
  safe(function initFaq() {
    $$(".faq details").forEach((d) => {
      const s = $("summary", d), a = $(".ans", d);
      s.addEventListener("click", (e) => {
        e.preventDefault();
        if (reduced || !a.animate) { d.open = !d.open; return; }
        if (d._anim) d._anim.cancel();
        const opts = { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" };
        if (!d.open) {
          d.open = true;
          const h = a.offsetHeight;
          d._anim = a.animate({ height: ["0px", h + "px"] }, opts);
          d._anim.onfinish = () => { d._anim = null; };
        } else {
          const h = a.offsetHeight;
          d._anim = a.animate({ height: [h + "px", "0px"] }, opts);
          d._anim.onfinish = () => { d.open = false; d._anim = null; };
        }
      });
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  safe(function initForm() {
    const form = $("#form");
    if (!form) return;
    const nom = $("#f-nom"), prog = $("#f-prog"), msg = $("#f-msg");
    nom.addEventListener("input", () => {
      nom.closest(".fld").classList.remove("bad");
      $(".err", nom.closest(".fld")).textContent = "";
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = nom.value.trim();
      const fld = nom.closest(".fld");
      if (nombre.length < 2) {
        fld.classList.add("bad");
        $(".err", fld).textContent = "Escribe tu nombre para poder responderte.";
        nom.focus();
        return;
      }
      if (!WHATSAPP_NUMBER) return;
      const interes = prog.value === "Aún no lo sé" ? "recibir orientación sobre sus programas" : prog.value;
      let extra = msg.value.trim();
      if (extra && !/[.!?]$/.test(extra)) extra += ".";
      const texto = "Hola, soy " + nombre + ". Me interesa " + interes + ". " + (extra ? extra + " " : "") +
        "Los contacto desde su página IPP Protección IPPKMG.";
      window.open(waLink(texto), "_blank", "noopener");
    });
  });

  /* ---------- Botón flotante de WhatsApp ---------- */
  safe(function initFloat() {
    const f = $("#waFloat");
    if (!f) return;
    if (!WHATSAPP_NUMBER) { f.hidden = true; return; }
    setTimeout(() => f.classList.add("show-lbl"), 4000);
    setTimeout(() => f.classList.remove("show-lbl"), 9000);
  });

  /* ---------- Volver arriba ---------- */
  safe(function initTop() {
    const b = $("#toTop");
    if (b) b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  });
})();
