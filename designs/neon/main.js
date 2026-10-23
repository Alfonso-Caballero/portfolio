(() => {
  const P = PORTFOLIO;
  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Este diseño vive en designs/neon/: las rutas de data.js son relativas a la raíz
  const CV = /^(https?:)?\/\//.test(P.links.cv) ? P.links.cv : `../../${P.links.cv}`;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const slug = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const AREA = {
    dev: { label: "Desarrollo", color: "#4fb3ff" },
    devops: { label: "DevOps", color: "#ff4fa6" },
    data: { label: "Datos", color: "#5cffc1" },
  };
  const areaOf = (k) => AREA[k] || { label: k, color: "#ff4fa6" };

  // Lugares del edificio que llevan a cada sección
  const SECTIONS = [
    { id: "sobre-mi", label: "Sobre mí", type: "crown", side: "left", place: "Ático", accent: "#8f7bff" },
    { id: "formacion", label: "Formación", type: "floors", floors: [41, 42], side: "right", accent: "#46d9ff" },
    { id: "habilidades", label: "Habilidades", type: "floors", floors: [28, 29], side: "left", accent: "#46d9ff" },
    { id: "proyectos", label: "Proyectos", type: "floors", floors: [9, 10], side: "right", accent: "#ff4fa6" },
    { id: "contacto", label: "Contacto", type: "door", side: "left", place: "Vestíbulo", accent: "#9fe9ff" },
  ];
  const codeOf = (s) => (s.type === "crown" ? "PH" : s.type === "door" ? "L" : String(s.floors[0]));
  const placeOf = (s) => s.place || `Planta ${s.floors[0]}`;

  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/></svg>',
    external: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
    locate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V4l6-2 6 2v18M10 7h1M13 7h1M10 11h1M13 11h1M10 15h1M13 15h1M4 22h16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  };

  // ── Textos ────────────────────────────────────────────────
  document.title = `${P.name} · ${P.role}`;
  $("#brand-initials").textContent = P.initials;
  $("#name").textContent = P.name;
  $("#role").textContent = P.role;
  $("#tagline").textContent = P.tagline;
  $("#location").textContent = P.location;
  $("#cv-link").href = CV;
  $("#year").textContent = new Date().getFullYear();
  $("#foot-name").textContent = P.name;

  const navItems = $("#nav-items");
  navItems.innerHTML = SECTIONS.map((s) => `<button type="button" data-go="${s.id}">${s.label}</button>`).join("");

  // ── Edificio ──────────────────────────────────────────────
  const world = $("#world");
  const tower = $("#tower");
  const towerLayer = $("#tower-layer");
  const labelsEl = $("#labels");
  const tip = $("#tip");
  const labelFor = {};

  const placeTip = (e) => {
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let x = e.clientX + 20;
    let y = e.clientY + 20;
    if (x + w > innerWidth - 12) x = e.clientX - w - 20;
    if (y + h > innerHeight - 12) y = e.clientY - h - 20;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  };

  const B = Building.build(
    tower,
    { name: P.name, projects: P.projects, zones: SECTIONS },
    {
      hover(target, e, on) {
        if (target.kind === "zone") {
          labelFor[target.id]?.classList.toggle("hot", on);
          return;
        }
        if (!on || e.pointerType !== "mouse") {
          tip.hidden = true;
          return;
        }
        const it = target.item;
        const a = areaOf(it.p.area);
        tip.style.setProperty("--c", a.color);
        tip.innerHTML = `
          <span class="tip-floor">Planta ${it.floor} · Proyecto</span>
          <strong>${esc(it.p.title)}</strong>
          <span class="tip-area"><i></i>${a.label} · clic para entrar</span>`;
        tip.hidden = false;
        placeTip(e);
      },
      move(e) {
        if (!tip.hidden) placeTip(e);
      },
      open: (target, e, el) => enter(target, e, el),
    },
    { animate: !reduceMotion }
  );

  // Etiquetas holográficas de cada zona
  for (const s of SECTIONS) {
    const zone = B.zones[s.id];
    if (!zone) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = `zl ${s.side}`;
    b.innerHTML = `<span class="zl-code">${codeOf(s)}</span><span class="zl-name">${s.label}</span>`;
    b.addEventListener("mouseenter", () => zone.hot(true));
    b.addEventListener("mouseleave", () => zone.hot(false));
    b.addEventListener("click", () => enter({ kind: "zone", id: s.id }, null, b));
    labelsEl.appendChild(b);
    labelFor[s.id] = b;
  }

  // ── Cámara: el scroll baja por el edificio ────────────────
  const layers = { stars: $("#sky-stars"), far: $("#sky-far"), mid: $("#sky-mid") };
  const PARALLAX = { stars: 0.08, far: 0.3, mid: 0.6 };
  const street = $("#street");
  const space = $("#scroll-space");
  const intro = $("#intro");
  const G = {};
  let lastW = 0;
  let lastH = 0;

  const focusOf = (t) => (t.kind === "zone" ? B.zones[t.id].focus : t.item.focus);
  const scrollFor = (focus) => clamp(G.topPad + focus.y * G.s - G.Hv / 2, 0, G.D);
  const toScreen = (pt) => {
    const r = tower.getBoundingClientRect();
    const k = r.width / 600;
    return { x: r.left + pt.x * k, y: r.top + pt.y * k };
  };

  function layout(force) {
    const Wv = innerWidth;
    const Hv = innerHeight;
    // En móvil la barra del navegador cambia la altura: ignoramos saltos pequeños
    if (!force && Wv === lastW && Math.abs(Hv - lastH) < 120) return;
    lastW = Wv;
    lastH = Hv;

    const mobile = Wv < 760;
    const s = mobile
      ? Math.min((Wv * 0.94) / 600, (Hv * 1.5) / 1500)
      : Math.min((Hv * 2.05) / 1500, (Wv * 0.5) / 600);
    const topPad = mobile ? Math.max(Hv * 0.56, 420) : Hv * 0.13;
    const streetH = Building.REFLECT * s;
    const groundY = topPad + Building.GROUND * s;
    const sceneH = groundY + streetH;
    const D = Math.max(0, sceneH - Hv);
    const cx = Wv >= 1100 ? Wv * 0.62 : Wv / 2;
    Object.assign(G, { Wv, Hv, s, topPad, D, mobile, left: cx - 300 * s });

    space.style.height = `${Hv + D}px`;
    towerLayer.style.height = `${sceneH}px`;
    tower.style.left = `${G.left}px`;
    tower.style.top = `${topPad}px`;
    tower.style.width = `${600 * s}px`;
    street.style.top = `${groundY}px`;
    street.style.height = `${streetH + 60}px`;

    for (const k in layers) {
      const h = Hv + D * PARALLAX[k];
      Building.skyline(layers[k], k, Wv, h, h - streetH, Hv);
    }

    placeLabels();
    buildAltimeter();
    render();
  }

  function placeLabels() {
    for (const s of SECTIONS) {
      const z = B.zones[s.id];
      const b = labelFor[s.id];
      if (!z) continue;
      const y = G.topPad + ((z.box.y0 + z.box.y1) / 2) * G.s;
      const x = G.mobile ? z.focus.x : s.side === "left" ? z.box.x0 : z.box.x1;
      b.classList.toggle("center", G.mobile);
      b.style.left = `${G.left + x * G.s}px`;
      b.style.top = `${y}px`;
    }
  }

  // ── Altímetro ─────────────────────────────────────────────
  const track = $("#alt-track");
  const cursor = $("#alt-cursor");
  const altFloor = $("#alt-floor");
  const floorPill = $("#floor-pill");

  function buildAltimeter() {
    track.querySelectorAll(".alt-mark").forEach((n) => n.remove());
    for (const s of SECTIONS) {
      const z = B.zones[s.id];
      if (!z) continue;
      const m = document.createElement("button");
      m.type = "button";
      m.className = "alt-mark";
      m.dataset.go = s.id;
      m.style.top = `${G.D ? (scrollFor(z.focus) / G.D) * 100 : 0}%`;
      m.innerHTML = `<span>${s.label}</span><b></b>`;
      m.setAttribute("aria-label", `${s.label} (${placeOf(s)})`);
      track.appendChild(m);
    }
  }

  function render() {
    const y = clamp(scrollY, 0, G.D);
    towerLayer.style.transform = `translate3d(0, ${-y}px, 0)`;
    for (const k in layers) layers[k].style.transform = `translate3d(0, ${-y * PARALLAX[k]}px, 0)`;

    const fade = Math.max(0, 1 - y / (G.Hv * 0.3));
    intro.style.opacity = fade;
    intro.style.translate = `0 ${-y * 0.25}px`;
    intro.style.visibility = fade ? "visible" : "hidden";

    cursor.style.top = `${G.D ? (y / G.D) * 100 : 0}%`;
    const floor = Building.floorAt((y + G.Hv / 2 - G.topPad) / G.s);
    altFloor.textContent = floor;
    floorPill.textContent = `Planta ${floor}`;
  }

  let ticking = false;
  addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        render();
      });
    },
    { passive: true }
  );

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => layout(false), 150);
  });

  function scrollToY(y) {
    return new Promise((resolve) => {
      if (Math.abs(scrollY - y) < 2) return resolve();
      scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
      const t0 = performance.now();
      const check = () => {
        if (Math.abs(scrollY - y) < 2 || performance.now() - t0 > 2000) return resolve();
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  }

  // ── Salas ─────────────────────────────────────────────────
  const room = $("#room");
  const roomBody = $("#room-body");
  const crumb = $("#room-crumb");
  const flash = $("#flash");
  const state = { open: false, busy: false, key: null, pushed: false, returnEl: null, locate: null };

  const keyOf = (t) => (t.kind === "zone" ? t.id : `proyecto-${slug(t.item.p.title)}`);
  function targetFromKey(key) {
    if (SECTIONS.some((s) => s.id === key && B.zones[s.id])) return { kind: "zone", id: key };
    const item = B.projects.find((it) => `proyecto-${slug(it.p.title)}` === key);
    return item ? { kind: "project", item } : null;
  }

  function pointFor(target, e) {
    if (e && e.clientX && tower.contains(e.target)) return { x: e.clientX, y: e.clientY };
    return toScreen(focusOf(target));
  }

  // Entrar: zoom hacia el punto + destello + sala
  async function enter(target, e, returnEl) {
    if (state.open) return show(target, true);
    if (state.busy) return;
    state.busy = true;
    state.returnEl = returnEl || null;
    tip.hidden = true;
    setMenu(false);

    const pt = pointFor(target, e);
    const accent = accentOf(target);
    root.classList.add("locked", "room-open");
    world.style.transformOrigin = `${pt.x}px ${pt.y}px`;
    flash.style.setProperty("--fx", `${pt.x}px`);
    flash.style.setProperty("--fy", `${pt.y}px`);
    flash.style.setProperty("--accent", accent);
    room.style.setProperty("--ox", `${pt.x}px`);
    room.style.setProperty("--oy", `${pt.y}px`);
    if (!reduceMotion) {
      flash.classList.remove("go", "out");
      void flash.offsetWidth;
      flash.classList.add("go");
    }
    world.classList.add("zoomed");
    await wait(reduceMotion ? 0 : 640);
    show(target, false);
    state.busy = false;
  }

  function show(target, switching) {
    const v = view(target);
    state.key = keyOf(target);
    const fill = () => {
      room.style.setProperty("--accent", v.accent);
      crumb.textContent = v.crumb;
      roomBody.innerHTML = v.html;
      room.scrollTop = 0;
    };
    if (location.hash !== `#${state.key}`) {
      if (switching || state.pushed) history.replaceState({ room: state.key }, "", `#${state.key}`);
      else {
        history.pushState({ room: state.key }, "", `#${state.key}`);
        state.pushed = true;
      }
    }
    markNav();

    if (switching) {
      roomBody.classList.remove("in");
      setTimeout(() => {
        fill();
        roomBody.classList.add("in");
      }, reduceMotion ? 0 : 240);
      return;
    }
    fill();
    state.open = true;
    world.inert = true;
    room.classList.add("open");
    room.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => roomBody.classList.add("in"));
    room.focus({ preventScroll: true });
  }

  function leave() {
    if (!state.open || state.busy) return;
    if (state.pushed) history.back(); // popstate cierra la sala
    else {
      history.replaceState(null, "", location.pathname + location.search);
      close();
    }
  }

  async function close() {
    state.busy = true;
    state.open = false;
    state.pushed = false;
    state.key = null;
    markNav();
    roomBody.classList.remove("in");
    room.classList.remove("open");
    room.setAttribute("aria-hidden", "true");
    world.inert = false;
    filterProjects("all");
    await wait(reduceMotion ? 0 : 260);
    flash.classList.remove("go");
    flash.classList.add("out");
    world.classList.remove("zoomed");
    await wait(reduceMotion ? 0 : 1100);
    root.classList.remove("locked", "room-open");
    state.busy = false;

    if (state.locate) {
      const it = state.locate;
      state.locate = null;
      await scrollToY(scrollFor(it.focus));
      it.g.classList.add("ping");
      it.g.focus({ preventScroll: true });
      setTimeout(() => it.g.classList.remove("ping"), 3600);
    } else {
      state.returnEl?.focus?.({ preventScroll: true });
    }
  }

  addEventListener("popstate", () => {
    const t = targetFromKey(location.hash.slice(1));
    if (state.open) {
      state.pushed = false;
      if (t) show(t, true);
      else close();
    } else if (t) {
      go(t);
    }
  });

  // Viajar en "ascensor" hasta el lugar y entrar
  async function go(target, returnEl) {
    if (!target) return;
    if (state.open) {
      if (keyOf(target) !== state.key) show(target, true);
      return;
    }
    if (state.busy) return;
    setMenu(false);
    await scrollToY(scrollFor(focusOf(target)));
    await wait(reduceMotion ? 0 : 120);
    enter(target, null, returnEl);
  }

  function accentOf(t) {
    if (t.kind === "project") return areaOf(t.item.p.area).color;
    return SECTIONS.find((s) => s.id === t.id).accent;
  }

  // ── Contenido de cada sala ────────────────────────────────
  const head = (eyebrow, title, lead) =>
    `<p class="r-eyebrow">${eyebrow}</p>
     <h1 class="r-title" id="room-title">${title}</h1>
     ${lead ? `<p class="r-lead">${lead}</p>` : ""}`;

  function view(t) {
    if (t.kind === "project") return projectView(t.item);
    const s = SECTIONS.find((x) => x.id === t.id);
    const where = `${placeOf(s)} · ${s.label}`;
    const base = { accent: s.accent, crumb: where };

    switch (t.id) {
      case "sobre-mi":
        return {
          ...base,
          html:
            head(placeOf(s), "Sobre mí", esc(P.about[0])) +
            `<div class="r-prose">${P.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
             <div class="cards three">${P.focus
               .map(
                 (f) => `
               <article class="card" style="--c:${areaOf(f.area).color}">
                 <i class="dot"></i>
                 <h3>${esc(f.title)}</h3>
                 <p>${esc(f.text)}</p>
               </article>`
               )
               .join("")}</div>`,
        };

      case "formacion":
        return {
          ...base,
          html:
            head(where, "Formación", "De programar aplicaciones a desplegarlas y analizar sus datos, y ahora la base de ingeniería.") +
            `<ol class="timeline">${P.education
              .map(
                (e) => `
              <li class="tl-item${e.current ? " now" : ""}">
                <p class="tl-meta"><span>${esc(e.period)}</span>${e.current ? '<span class="live"><i></i>En curso</span>' : ""}</p>
                <h3>${esc(e.title)}</h3>
                <p class="tl-center">${esc(e.center)}</p>
                <p class="tl-text">${esc(e.text)}</p>
              </li>`
              )
              .join("")}</ol>`,
        };

      case "habilidades":
        return {
          ...base,
          html:
            head(where, "Habilidades", "Tres áreas que se complementan: construir, desplegar y entender los datos.") +
            `<div class="cards three">${P.skills
              .map(
                (g) => `
              <article class="card" style="--c:${areaOf(g.area).color}">
                <i class="dot"></i>
                <h3>${esc(g.title)}</h3>
                <ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
              </article>`
              )
              .join("")}</div>`,
        };

      case "proyectos": {
        const sorted = [...B.projects].sort((a, b) => b.floor - a.floor);
        return {
          ...base,
          html:
            head(where, "Proyectos", `${sorted.length} proyectos repartidos por el edificio. Cada uno es una ventana magenta.`) +
            `<div class="seg" role="group" aria-label="Filtrar por área">
               ${[["all", "Todos"], ...Object.entries(AREA).map(([k, a]) => [k, a.label])]
                 .map(([k, l]) => `<button type="button" data-filter="${k}" class="${k === "all" ? "on" : ""}">${l}</button>`)
                 .join("")}
             </div>
             <ul class="plist">${sorted
               .map((it) => {
                 const a = areaOf(it.p.area);
                 return `
               <li data-area="${it.p.area}">
                 <button type="button" class="prow" data-project="${it.index}" style="--c:${a.color}">
                   <span class="prow-floor">${String(it.floor).padStart(2, "0")}</span>
                   <span class="prow-main"><strong>${esc(it.p.title)}</strong><span>${esc(it.p.text)}</span></span>
                   <span class="pill"><i></i>${a.label}</span>
                   ${ICONS.arrow}
                 </button>
               </li>`;
               })
               .join("")}</ul>`,
        };
      }

      case "contacto":
        return {
          ...base,
          html: `
            <div class="contact">
              ${head("Vestíbulo · Recepción", "¿Hablamos?", "Estoy buscando nuevas oportunidades. Si crees que puedo encajar en tu equipo, escríbeme.")}
              <a class="btn primary xl" href="mailto:${esc(P.email)}">${ICONS.mail}${esc(P.email)}</a>
              <div class="contact-row">
                <a class="btn glass" href="${esc(CV)}" download>${ICONS.download}Descargar CV</a>
                ${P.links.github ? `<a class="btn glass icon-btn" href="${esc(P.links.github)}" target="_blank" rel="noopener" aria-label="GitHub">${ICONS.github}</a>` : ""}
                ${P.links.linkedin ? `<a class="btn glass icon-btn" href="${esc(P.links.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.linkedin}</a>` : ""}
              </div>
            </div>`,
        };
    }
    return { ...base, html: "" };
  }

  function projectView(it) {
    const a = areaOf(it.p.area);
    return {
      accent: a.color,
      crumb: `Planta ${it.floor} · Proyecto`,
      html: `
        ${head(`Planta ${it.floor} · Proyecto`, esc(it.p.title), "")}
        <div class="r-meta"><span class="pill" style="--c:${a.color}"><i></i>${a.label}</span></div>
        <p class="r-lead">${esc(it.p.text)}</p>
        <ul class="chips">${(it.p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="r-actions">
          ${it.p.repo ? `<a class="btn primary" href="${esc(it.p.repo)}" target="_blank" rel="noopener">${ICONS.github}Ver código</a>` : ""}
          ${it.p.demo ? `<a class="btn glass" href="${esc(it.p.demo)}" target="_blank" rel="noopener">${ICONS.external}Ver demo</a>` : ""}
          <button type="button" class="btn ghost" data-locate="${it.index}">${ICONS.locate}Ver en el edificio</button>
        </div>
        <button type="button" class="link-back" data-go="proyectos">← Todos los proyectos</button>`,
    };
  }

  function filterProjects(f) {
    room.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("on", b.dataset.filter === f));
    room.querySelectorAll(".plist li").forEach((li) => (li.hidden = f !== "all" && li.dataset.area !== f));
    B.projects.forEach((it) => it.g.classList.toggle("muted", f !== "all" && it.p.area !== f));
  }

  room.addEventListener("click", (e) => {
    const goBtn = e.target.closest("[data-go]");
    if (goBtn) return show(targetFromKey(goBtn.dataset.go), true);
    const proj = e.target.closest("[data-project]");
    if (proj) return show({ kind: "project", item: B.projects.find((i) => i.index === +proj.dataset.project) }, true);
    const loc = e.target.closest("[data-locate]");
    if (loc) {
      state.locate = B.projects.find((i) => i.index === +loc.dataset.locate);
      return leave();
    }
    const f = e.target.closest("[data-filter]");
    if (f) filterProjects(f.dataset.filter);
  });
  $("#room-back").addEventListener("click", leave);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.open) leave();
      else setMenu(false);
    }
  });

  // ── Navegación ────────────────────────────────────────────
  const menuBtn = $("#menu-btn");
  function setMenu(open) {
    navItems.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", () => setMenu(!navItems.classList.contains("is-open")));

  function markNav() {
    navItems.querySelectorAll("button").forEach((b) => b.classList.toggle("is-active", b.dataset.go === state.key));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".hud-nav [data-go], .altimeter [data-go]");
    if (b) go(targetFromKey(b.dataset.go), b);
  });
  $("#brand").addEventListener("click", () => (state.open ? leave() : scrollToY(0)));

  // ── Lluvia ────────────────────────────────────────────────
  function startRain() {
    if (reduceMotion) return;
    const c = $("#rain");
    const ctx = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let drops = [];
    const drop = (init) => ({
      x: Math.random() * W * 1.15,
      y: init ? Math.random() * H : -40 - Math.random() * 200,
      l: (12 + Math.random() * 22) * dpr,
      v: (10 + Math.random() * 9) * dpr,
      o: 0.04 + Math.random() * 0.1,
    });
    const size = () => {
      W = c.width = innerWidth * dpr;
      H = c.height = innerHeight * dpr;
      drops = Array.from({ length: Math.round(innerWidth / 9) }, () => drop(true));
    };
    size();
    addEventListener("resize", size);
    const frame = () => {
      requestAnimationFrame(frame);
      if (state.open) return;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = dpr;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(185, 220, 255, ${d.o})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * 0.12, d.y + d.l);
        ctx.stroke();
        d.y += d.v;
        d.x -= d.v * 0.12;
        if (d.y > H) Object.assign(d, drop(false));
      }
    };
    frame();
  }

  // ── Arranque ──────────────────────────────────────────────
  layout(true);
  startRain();

  // Enlace directo a una sala (p. ej. index.html#contacto)
  const initial = targetFromKey(location.hash.slice(1));
  if (initial) {
    scrollTo(0, scrollFor(focusOf(initial)));
    render();
    enter(initial, null, null);
  }
})();
