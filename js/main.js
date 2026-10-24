(() => {
  const P = PORTFOLIO;
  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Variante del edificio: torre negra por defecto; ?tema=blanco (torre blanca)
  // o ?tema=negro-blanco (torre negra con las ventanas apagadas en blanco)
  const THEME = { blanco: "light", "negro-blanco": "darkWhite" }[new URLSearchParams(location.search).get("tema")] || "dark";

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const slug = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Paleta neón: el color solo aparece donde se puede hacer clic
  const C = { cyan: "#00c8ff", pink: "#ff2e97", lime: "#a8ff00", orange: "#ff6a00", violet: "#7b2dff" };
  const AREA = {
    dev: { label: "Desarrollo", color: C.cyan },
    devops: { label: "DevOps", color: C.pink },
    data: { label: "Datos", color: C.lime },
  };
  const areaOf = (k) => AREA[k] || { label: k, color: C.pink };

  // Lugares del edificio que llevan a cada sección
  const SECTIONS = [
    { id: "sobre-mi", n: "01", label: "Sobre mí", type: "crown", side: "left", place: "Ático", color: C.violet },
    { id: "formacion", n: "02", label: "Formación", type: "floors", floors: [30], side: "right", color: C.cyan },
    { id: "habilidades", n: "03", label: "Habilidades", type: "floors", floors: [20], side: "left", color: C.orange },
    { id: "proyectos", n: "04", label: "Proyectos", type: "floors", floors: [8], side: "right", color: C.pink },
    { id: "contacto", n: "05", label: "Contacto", type: "door", side: "left", place: "Vestíbulo", color: C.pink },
  ];
  const placeOf = (s) => s.place || `Planta ${s.floors[0]}`;

  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  };

  // ── Textos ────────────────────────────────────────────────
  document.title = `${P.name} · ${P.role}`;
  $("#brand-name").textContent = P.name;
  $("#brand-role").textContent = P.role;
  $("#name").textContent = P.name;
  $("#role").textContent = P.role;
  $("#tagline").textContent = P.tagline;
  $("#location").textContent = P.location;
  $("#cv-link").href = P.links.cv;
  $("#year").textContent = new Date().getFullYear();

  const navItems = $("#nav-items");
  navItems.innerHTML = SECTIONS.map(
    (s) => `<button type="button" data-go="${s.id}" style="--c:${s.color}"><span>${s.n}</span>${s.label}</button>`
  ).join("");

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
    let x = e.clientX + 18;
    let y = e.clientY + 18;
    if (x + w > innerWidth - 12) x = e.clientX - w - 18;
    if (y + h > innerHeight - 12) y = e.clientY - h - 18;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  };

  const B = Building.build(
    tower,
    { name: P.name, theme: THEME, projects: P.projects, zones: SECTIONS, colorOf: (p) => areaOf(p.area).color },
    {
      hover(target, e, on) {
        lightRain(target, on);
        Sound.hover(on, levelOf(target));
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
          <span class="tip-meta"><i></i>Planta ${it.floor} — ${a.label}</span>
          <strong>${esc(it.p.title)}</strong>`;
        tip.hidden = false;
        placeTip(e);
      },
      move(e) {
        if (!tip.hidden) placeTip(e);
      },
      open: (target, e, el) => enter(target, e, el),
    }
  );

  for (const s of SECTIONS) {
    const zone = B.zones[s.id];
    if (!zone) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = `zl ${s.side}`;
    b.style.setProperty("--c", s.color);
    b.innerHTML = `<span class="zl-n">${s.n}</span><span class="zl-name">${s.label}</span>`;
    b.addEventListener("mouseenter", () => zone.hot(true));
    b.addEventListener("mouseleave", () => zone.hot(false));
    b.addEventListener("click", () => enter({ kind: "zone", id: s.id }, null, b));
    labelsEl.appendChild(b);
    labelFor[s.id] = b;
  }

  // ── Cámara: el scroll baja por el edificio ────────────────
  const groundSvg = $("#ground");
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

  // ── Fondo falso: rasgadura con el código fuente detrás ────
  const ripEl = $("#rip");
  const ripCode = $("#rip-code");
  const ripText = $("#rip-text");
  const ripEdge = $("#rip-edge");

  // El código que se ve es el real: las funciones que dibujan el edificio y mueven la cámara
  function ripSource() {
    const parts = [layout, render, enter, show, close, Building.build, Building.ground, Building.floorAt];
    // Resaltado por tipo de elemento: comentario, texto, palabra clave, número, llave/paréntesis,
    // operador y nombre (variables, funciones, propiedades)
    const TOKENS = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|function|return|for|if|else|new|of|in|await|async|true|false|null|this|typeof)\b|\b(\d+(?:\.\d+)?)\b|([{}()[\]])|(=>|===|!==|&&|\|\||[=+\-*/<>!?:%])|([A-Za-z_$][\w$]*)/g;
    const CLASSES = ["c", "s", "k", "n", "b", "o", "w"];
    // Cada nombre toma siempre el mismo color de una paleta amplia de neones
    const tone = (word) => `p${[...word].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 8, 7)}`;
    return parts
      .map((f) => f.toString())
      .join("\n\n")
      .split("\n")
      .map((raw) => {
        const line = raw.trimStart(); // sin sangría: cada línea empieza en el borde de la rasgadura
        let out = "";
        let last = 0;
        for (const m of line.matchAll(TOKENS)) {
          let kind = CLASSES[m.slice(1).findIndex((g) => g !== undefined)];
          if (kind === "w") kind = tone(m[0]);
          out += `${esc(line.slice(last, m.index))}<span class="${kind}">${esc(m[0])}</span>`;
          last = m.index + m[0].length;
        }
        // Cada línea en su bloque: así la entrada puede "ejecutarlas" una a una
        return `<span class="ln">${out + esc(line.slice(last)) || " "}</span>`;
      })
      .join("");
  }

  // Rasgadura pequeña en la parte superior izquierda: nace en el borde de arriba de la
  // pantalla y baja estrechándose hasta cerrarse en punta, con las dos orillas de papel roto
  function layoutRip() {
    const W = 40; // ancho de la abertura arriba
    const L = 160; // largo de la rasgadura
    const PAD = 15;
    const cx = W / 2 + PAD;
    ripEl.style.left = `${Math.max(20, innerWidth * 0.03) - cx}px`;
    ripEl.style.width = `${W + PAD * 2}px`;
    ripEl.style.height = `${L + PAD}px`;
    ripCode.style.paddingLeft = `${PAD - 1}px`; // el código empieza en el borde de la rasgadura

    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const left = [];
    const right = [];
    // Rotura asimétrica: cada orilla con su propio perfil, el eje se tuerce y la irregularidad
    // combina ondulaciones amplias (deriva) con dientes pequeños del papel
    let driftL = 0;
    let driftR = 0;
    for (let y = 0; y < L; y += 3 + rnd() * 6) {
      const t = y / L;
      const axis = cx + 6 * t + 4 * Math.sin(t * Math.PI * 1.6); // eje torcido, punta descentrada
      // Izquierda: baja casi recta y da un escalón hacia dentro hacia un tercio del recorrido
      const hl = W * 0.4 * Math.pow(1 - t, 0.55) - (t > 0.34 ? 4 : 0);
      // Derecha: más ancha arriba, en diagonal, con una panza hacia fuera a media altura
      const hr = W * 0.6 * Math.pow(1 - t, 1.35) + 5 * Math.sin(Math.min(1, t * 1.4) * Math.PI);
      driftL = (driftL + (rnd() - 0.5) * 2.4) * 0.8;
      driftR = (driftR + (rnd() - 0.5) * 3.2) * 0.8;
      const teeth = 2.2 * (1 - t * 0.6);
      left.push([axis - Math.max(0.5, hl + driftL + (rnd() - 0.5) * teeth * 0.7), y]);
      right.push([axis + Math.max(0.5, hr + driftR + (rnd() - 0.5) * teeth * 1.3), y]);
    }
    const tip = [cx + 8 + (rnd() - 0.5) * 3, L];
    const all = [...left, tip, ...[...right].reverse()];
    ripCode.style.clipPath = `polygon(${all.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;

    // Cada orilla: sombra, borde de papel y fibras que apuntan hacia la abertura
    const shore = (pts, dir) => {
      const d = [...pts, tip].map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
      let fibers = "";
      pts.forEach(([x, y], i) => {
        if (i && rnd() < 0.45) fibers += `M${x.toFixed(1)},${y.toFixed(1)} l${(dir * (1.5 + rnd() * 2.5)).toFixed(1)},${((rnd() - 0.5) * 2.5).toFixed(1)} `;
      });
      return `<path d="${d}" class="rip-shadow"/><path d="${d}" class="rip-paper"/><path d="${fibers}" class="rip-fibers"/>`;
    };
    ripEdge.setAttribute("viewBox", `0 0 ${W + PAD * 2} ${L + PAD}`);
    ripEdge.style.width = `${W + PAD * 2}px`;
    ripEdge.style.height = `${L + PAD}px`;
    ripEdge.innerHTML = shore(left, 1) + shore(right, -1);
  }

  function layout(force) {
    const Wv = innerWidth;
    const Hv = innerHeight;
    // En móvil la barra del navegador cambia la altura: ignoramos saltos pequeños
    if (!force && Wv === lastW && Math.abs(Hv - lastH) < 120) return;
    lastW = Wv;
    lastH = Hv;

    const mobile = Wv < 760;
    const s = mobile
      ? Math.min((Wv * 0.9) / 600, (Hv * 1.5) / 1500)
      : Math.min((Hv * 2.0) / 1500, (Wv * 0.5) / 600);
    const topPad = mobile ? Math.max(Hv * 0.56, 420) : Hv * 0.12;
    const sceneH = topPad + (Building.GROUND + Building.BELOW) * s;
    const D = Math.max(0, sceneH - Hv);
    const cx = Wv >= 1100 ? Wv * 0.6 : Wv / 2;
    const left = cx - 300 * s;
    Object.assign(G, { Wv, Hv, s, topPad, D, mobile, left });

    space.style.height = `${Hv + D}px`;
    towerLayer.style.height = `${sceneH}px`;
    tower.style.left = `${left}px`;
    tower.style.top = `${topPad}px`;
    tower.style.width = `${600 * s}px`;

    const horizonY = topPad + Building.HORIZON * s;
    const groundH = sceneH - horizonY;
    groundSvg.style.top = `${horizonY}px`;
    Building.ground(groundSvg, Wv, groundH, {
      base: (Building.GROUND - Building.HORIZON) * s,
      avoid: [left + 80 * s, left + 600 * s],
    });

    layoutRip();
    layoutClouds();
    placeLabels();
    buildRuler();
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

  // ── Nubes: capas de bruma que la cámara atraviesa al bajar ─
  // Están más cerca que el edificio, así que suben más deprisa que él (f) al hacer scroll.
  // La portada queda limpia: la primera capa entra por abajo al empezar a bajar y se cruza
  // enseguida (pass: scroll, en alturas de pantalla, en el que pasa por el centro)
  const cloudsEl = $("#clouds");
  const CLOUDS = [
    { pass: 0.5, h: 210, f: 1.6, o: 0.9, n: 28 },
    { y: Building.GROUND * 0.56, h: 150, f: 1.35, o: 0.75, n: 16 },
  ];
  let cloudSeed = 11;
  const cloudRnd = () => (cloudSeed = (cloudSeed * 16807) % 2147483647) / 2147483647;
  for (const c of CLOUDS) {
    c.el = document.createElement("div");
    c.el.className = "cloud";
    c.el.style.opacity = c.o;
    const drift = document.createElement("div");
    drift.className = "cloud-drift";
    drift.style.animationDelay = `${(-cloudRnd() * 60).toFixed(1)}s`;
    for (let i = 0; i < c.n; i++) {
      // Bocanadas concentradas hacia el centro (donde está la torre), con alguna sombra debajo
      const u = (cloudRnd() + cloudRnd() + cloudRnd()) / 3;
      const w = 10 + cloudRnd() * 22;
      const top = 4 + cloudRnd() * 60;
      const h = 22 + cloudRnd() * 34;
      const place = (cls, dy) => {
        const p = document.createElement("i");
        p.className = cls;
        p.style.cssText = `left:${(u * 100 - w / 2).toFixed(1)}%;top:${(top + dy).toFixed(1)}%;width:${w.toFixed(1)}%;height:${h.toFixed(1)}%`;
        drift.append(p);
      };
      if (i % 3 === 0) place("puff shade", 14);
      place("puff", 0);
    }
    c.el.append(drift);
    cloudsEl.append(c.el);
  }

  function layoutClouds() {
    for (const c of CLOUDS) {
      const w = 600 * G.s * 2.6;
      const h = c.h * G.s;
      // s0: scroll en el que la capa pasa por el centro de la pantalla
      let top;
      if (c.pass != null) {
        c.s0 = c.pass * G.Hv;
        top = c.s0 + G.Hv / 2 - h / 2;
      } else {
        top = G.topPad + c.y * G.s - h / 2;
        c.s0 = clamp(top + h / 2 - G.Hv / 2, 0, G.D);
      }
      Object.assign(c.el.style, { left: `${G.left + 300 * G.s - w / 2}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
    }
  }

  // ── Regla de plantas ──────────────────────────────────────
  const track = $("#ruler-track");
  const cursor = $("#ruler-cursor");
  const floorOut = $("#floor");

  function buildRuler() {
    track.querySelectorAll(".mark").forEach((n) => n.remove());
    for (const s of SECTIONS) {
      const z = B.zones[s.id];
      if (!z) continue;
      const m = document.createElement("button");
      m.type = "button";
      m.className = "mark";
      m.dataset.go = s.id;
      m.style.setProperty("--c", s.color);
      m.style.top = `${G.D ? (scrollFor(z.focus) / G.D) * 100 : 0}%`;
      m.innerHTML = `<span>${s.label}</span><b></b>`;
      m.setAttribute("aria-label", `${s.label} (${placeOf(s)})`);
      track.appendChild(m);
    }
  }

  function render() {
    const y = clamp(scrollY, 0, G.D);
    towerLayer.style.transform = `translate3d(0, ${-y}px, 0)`;
    ripText.style.transform = `translate3d(0, ${(-y * 0.35).toFixed(1)}px, 0)`;

    const fade = Math.max(0, 1 - y / (G.Hv * 0.3));
    intro.style.opacity = fade;
    intro.style.translate = `0 ${-y * 0.2}px`;
    intro.style.visibility = fade ? "visible" : "hidden";

    for (const c of CLOUDS) c.el.style.transform = `translate3d(0, ${(-(c.f - 1) * (y - c.s0)).toFixed(1)}px, 0)`;

    cursor.style.top = `${G.D ? (y / G.D) * 100 : 0}%`;
    const floor = Building.floorAt((y + G.Hv / 2 - G.topPad) / G.s);
    floorOut.textContent = typeof floor === "number" ? String(floor).padStart(2, "0") : floor;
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
  const accentOf = (t) => (t.kind === "project" ? areaOf(t.item.p.area).color : SECTIONS.find((s) => s.id === t.id).color);

  function pointFor(target, e) {
    if (e && e.clientX && tower.contains(e.target)) return { x: e.clientX, y: e.clientY };
    return toScreen(focusOf(target));
  }

  // Entrar: zoom hacia la ventana, su color llena la pantalla y aparece la sala
  async function enter(target, e, returnEl) {
    if (state.open) return show(target, true);
    if (state.busy) return;
    state.busy = true;
    state.returnEl = returnEl || null;
    tip.hidden = true;
    setMenu(false);

    const pt = pointFor(target, e);
    root.classList.add("locked", "room-open");
    world.style.transformOrigin = `${pt.x}px ${pt.y}px`;
    flash.style.setProperty("--fx", `${pt.x}px`);
    flash.style.setProperty("--fy", `${pt.y}px`);
    flash.style.setProperty("--accent", accentOf(target));
    world.classList.add("zoomed");
    await wait(reduceMotion ? 0 : 280);
    flash.classList.add("full");
    await wait(reduceMotion ? 0 : 760);
    show(target, false);
    state.busy = false;
  }

  function show(target, switching) {
    const v = view(target);
    state.key = keyOf(target);
    const fill = () => {
      room.style.setProperty("--accent", v.accent);
      flash.style.setProperty("--accent", v.accent);
      crumb.innerHTML = `<i></i>${v.crumb}`;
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
      }, reduceMotion ? 0 : 220);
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

  // Salir: la sala se desvanece, el color se recoge en la ventana y la cámara se aleja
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
    await wait(reduceMotion ? 0 : 320);
    flash.classList.remove("full");
    await wait(reduceMotion ? 0 : 260);
    world.classList.remove("zoomed");
    await wait(reduceMotion ? 0 : 1050);
    root.classList.remove("locked", "room-open");
    state.busy = false;

    if (state.locate) {
      const it = state.locate;
      state.locate = null;
      await scrollToY(scrollFor(it.focus));
      it.g.classList.add("ping");
      it.g.focus({ preventScroll: true });
      setTimeout(() => it.g.classList.remove("ping"), 3200);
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

  // Viajar hasta el lugar y entrar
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

  // ── Contenido de cada sala ────────────────────────────────
  const head = (title, lead, cls = "") =>
    `<h1 class="r-title ${cls}" id="room-title">${title}</h1>${lead ? `<p class="r-lead">${lead}</p>` : ""}`;

  function view(t) {
    if (t.kind === "project") return projectView(t.item);
    const s = SECTIONS.find((x) => x.id === t.id);
    const base = { accent: s.color, crumb: `${s.n} — ${placeOf(s)}` };

    switch (t.id) {
      case "sobre-mi":
        return {
          ...base,
          html:
            head("Sobre mí", esc(P.about[0])) +
            `<div class="r-prose">${P.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
             <div class="cols">${P.focus
               .map(
                 (f, i) => `
               <article class="col" style="--c:${areaOf(f.area).color}">
                 <p class="col-n"><i></i>${String(i + 1).padStart(2, "0")}</p>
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
            head("Formación", "De programar aplicaciones a desplegarlas y analizar sus datos, y ahora la base de ingeniería.") +
            `<ol class="rows">${P.education
              .map(
                (e) => `
              <li class="row${e.current ? " now" : ""}">
                <span class="row-when">${esc(e.period)}</span>
                <div class="row-main">
                  <h3>${esc(e.title)}</h3>
                  <p class="row-sub">${esc(e.center)}</p>
                  <p>${esc(e.text)}</p>
                </div>
                <span class="row-tag">${e.current ? "<i></i>En curso" : ""}</span>
              </li>`
              )
              .join("")}</ol>`,
        };

      case "habilidades":
        return {
          ...base,
          html:
            head("Habilidades", "Tres áreas que se complementan: construir, desplegar y entender los datos.") +
            `<div class="cols">${P.skills
              .map(
                (g) => `
              <article class="col" style="--c:${areaOf(g.area).color}">
                <p class="col-n"><i></i>${esc(areaOf(g.area).label)}</p>
                <h3>${esc(g.title)}</h3>
                <ul class="list">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
              </article>`
              )
              .join("")}</div>`,
        };

      case "proyectos": {
        const sorted = [...B.projects].sort((a, b) => b.floor - a.floor);
        return {
          ...base,
          html:
            head("Proyectos", `${sorted.length} proyectos repartidos por el edificio. Cada uno es una ventana de color.`) +
            `<div class="filters" role="group" aria-label="Filtrar por área">
               ${[["all", "Todos", "#121212"], ...Object.entries(AREA).map(([k, a]) => [k, a.label, a.color])]
                 .map(([k, l, c]) => `<button type="button" data-filter="${k}" class="${k === "all" ? "on" : ""}" style="--c:${c}"><i></i>${l}</button>`)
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
                   <span class="prow-area"><i></i>${a.label}</span>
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
            ${head("¿Hablamos?", "Estoy buscando nuevas oportunidades. Si crees que puedo encajar en tu equipo, escríbeme.", "no-dot")}
            <a class="mail" href="mailto:${esc(P.email)}">${esc(P.email)}${ICONS.arrow}</a>
            <ul class="links">
              <li><a href="${esc(P.links.cv)}" download>Descargar CV${ICONS.out}</a></li>
              ${P.links.github ? `<li><a href="${esc(P.links.github)}" target="_blank" rel="noopener">GitHub${ICONS.out}</a></li>` : ""}
              ${P.links.linkedin ? `<li><a href="${esc(P.links.linkedin)}" target="_blank" rel="noopener">LinkedIn${ICONS.out}</a></li>` : ""}
            </ul>`,
        };
    }
    return { ...base, html: "" };
  }

  function projectView(it) {
    const a = areaOf(it.p.area);
    return {
      accent: a.color,
      crumb: `Planta ${it.floor} — ${a.label}`,
      html: `
        ${head(esc(it.p.title), esc(it.p.text))}
        <ul class="tags">${(it.p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="actions">
          ${it.p.repo ? `<a class="btn solid" href="${esc(it.p.repo)}" target="_blank" rel="noopener">${ICONS.github}Ver código</a>` : ""}
          ${it.p.demo ? `<a class="btn line" href="${esc(it.p.demo)}" target="_blank" rel="noopener">Ver demo${ICONS.out}</a>` : ""}
          <button type="button" class="btn text" data-locate="${it.index}">Ver en el edificio</button>
        </div>
        <button type="button" class="link-back" data-go="proyectos">← Todos los proyectos</button>`,
    };
  }

  function filterProjects(f) {
    room.querySelectorAll(".filters button").forEach((b) => b.classList.toggle("on", b.dataset.filter === f));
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
    menuBtn.textContent = open ? "Cerrar" : "Menú";
  }
  menuBtn.addEventListener("click", () => setMenu(!navItems.classList.contains("is-open")));

  function markNav() {
    navItems.querySelectorAll("button").forEach((b) => b.classList.toggle("is-active", b.dataset.go === state.key));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".nav [data-go], .ruler [data-go]");
    if (b) go(targetFromKey(b.dataset.go), b);
  });
  $("#brand").addEventListener("click", () => (state.open ? leave() : scrollToY(0)));

  // Sonido: apagado por defecto (los navegadores solo dejan sonar tras un clic)
  const soundBtn = $("#sound-btn");
  soundBtn.addEventListener("click", () => {
    const on = Sound.toggle();
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.classList.toggle("on", on);
  });

  // ── Lluvia fina ───────────────────────────────────────────
  // La luz que se está mirando tiñe las gotas que caen cerca, como una farola bajo la lluvia
  const glow = { target: null, last: null, k: 0 };
  function lightRain(target, on) {
    if (on) glow.target = glow.last = target;
    else if (glow.target === target) glow.target = null;
  }
  // Altura de una luz entre 0 (calle) y 1 (corona): de ahí sale su nota
  function levelOf(t) {
    const f = Building.floorAt(focusOf(t).y);
    return f === "PH" ? 1 : typeof f === "number" ? f / (Building.TOP_FLOOR + 1) : 0;
  }
  const colorOfTarget = (t) => (t.kind === "zone" ? SECTIONS.find((s) => s.id === t.id).color : areaOf(t.item.p.area).color);
  const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  function startRain() {
    if (reduceMotion) return;
    const c = $("#rain");
    const ctx = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let drops = [];
    const drop = (init) => ({
      x: Math.random() * (W + H * 0.4), // de más a la derecha: con viento entran en diagonal
      y: init ? Math.random() * H : -30 - Math.random() * 200,
      l: (10 + Math.random() * 18) * dpr,
      v: (9 + Math.random() * 7) * dpr,
      o: 0.06 + Math.random() * 0.14,
    });
    const size = () => {
      W = c.width = innerWidth * dpr;
      H = c.height = innerHeight * dpr;
      drops = Array.from({ length: Math.round(innerWidth / 8) }, () => drop(true));
    };
    size();
    addEventListener("resize", size);
    // Zona iluminada: una elipse centrada en la luz, que se extiende más hacia abajo
    const lightArea = () => {
      glow.k += ((glow.target ? 1 : 0) - glow.k) * 0.12;
      if (glow.k < 0.01 || !glow.last) return null;
      const t = glow.last;
      const p = toScreen(focusOf(t));
      const w = (t.kind === "zone" ? B.zones[t.id].box.x1 - B.zones[t.id].box.x0 : 20) * G.s;
      const rx = (w / 2 + 120) * dpr;
      return { x: p.x * dpr, y: (p.y + 30) * dpr, rx, up: 110 * dpr, down: 230 * dpr, rgb: rgbOf(colorOfTarget(t)), k: glow.k };
    };
    // Gotas de más que solo se ven dentro de la luz (en coordenadas relativas a la zona iluminada)
    const sheen = Array.from({ length: 34 }, () => ({ u: Math.random() * 2 - 1, f: Math.random(), l: 12 + Math.random() * 16, v: 10 + Math.random() * 6 }));
    const frame = () => {
      requestAnimationFrame(frame);
      if (state.open) return;
      ctx.clearRect(0, 0, W, H);
      // Viento: arriba del todo la lluvia cae muy inclinada y se endereza al bajar a la calle
      const alt = G.D ? 1 - clamp(scrollY, 0, G.D) / G.D : 0;
      const slant = 0.07 + 0.32 * alt * alt;
      const L = lightArea();
      if (L) {
        const top = L.y - L.up;
        const span = L.up + L.down;
        for (const s of sheen) {
          const x = L.x + s.u * L.rx;
          const y = top + s.f * span;
          const dy = (y - L.y) / (y < L.y ? L.up : L.down);
          const i = Math.max(0, 1 - s.u * s.u - dy * dy) * L.k;
          s.f += (s.v * dpr) / span;
          if (s.f > 1) Object.assign(s, { f: 0, u: Math.random() * 2 - 1 });
          if (i <= 0) continue;
          ctx.strokeStyle = `rgba(${L.rgb.join(", ")}, ${(0.75 * i).toFixed(3)})`;
          ctx.lineWidth = (0.7 + 0.5 * i) * dpr;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - s.l * dpr * slant, y + s.l * dpr);
          ctx.stroke();
        }
      }
      for (const d of drops) {
        let i = 0;
        if (L) {
          const dx = (d.x - L.x) / L.rx;
          const dy = (d.y + d.l / 2 - L.y) / (d.y < L.y ? L.up : L.down);
          i = Math.max(0, 1 - dx * dx - dy * dy) * L.k;
        }
        if (i > 0) {
          const [r, g, b] = L.rgb.map((v) => Math.round(18 + (v - 18) * Math.min(1, i * 1.6)));
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(d.o + (0.9 - d.o) * i).toFixed(3)})`;
          ctx.lineWidth = (0.8 + 0.6 * i) * dpr;
        } else {
          ctx.strokeStyle = `rgba(18, 18, 18, ${d.o})`;
          ctx.lineWidth = 0.8 * dpr;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * slant, d.y + d.l);
        ctx.stroke();
        d.y += d.v;
        d.x -= d.v * slant;
        if (d.y > H) Object.assign(d, drop(false));
      }
    };
    frame();
  }

  // ── Arranque ──────────────────────────────────────────────
  ripText.innerHTML = ripSource();
  layout(true);
  startRain();

  // ── Neones que se encienden: en la entrada y al aparecer en pantalla al bajar ──
  const crownSection = SECTIONS.find((s) => s.type === "crown");
  const crown = B.zones[crownSection?.id]?.g;
  const tubes = [...Object.values(B.zones).map((z) => z.g).filter((g) => g !== crown), ...B.projects.map((it) => it.g)];
  const labelOf = new Map(SECTIONS.filter((s) => B.zones[s.id]).map((s) => [B.zones[s.id].g, labelFor[s.id]]));
  const sideOf = new Map(Object.values(B.zones).map((z) => [z.g, z.side || []]));
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  // Enciende o apaga una luz junto con sus ventanas de la cara lateral
  const setLit = (g, on) => {
    for (const el of [g, ...(sideOf.get(g) || [])]) el.classList.toggle("unlit", !on);
  };
  // Apaga una luz (y oculta la etiqueta de su sección) hasta que le toque encenderse
  const sleep = (g) => {
    setLit(g, false);
    labelOf.get(g)?.classList.add("dormant");
  };
  const wake = (g) => {
    setLit(g, true);
    labelOf.get(g)?.classList.remove("dormant");
  };

  // Parpadeo de tubo de neón al arrancar; la etiqueta se dibuja a la vez.
  // Mientras haya alguno parpadeando, las luces cambian sin transición
  let igniting = 0;
  async function flicker(el, skipped = () => false) {
    labelOf.get(el)?.classList.remove("dormant");
    tower.classList.toggle("igniting", ++igniting > 0);
    for (const ms of [50, 80, 40, 170, 70, 60]) {
      if (skipped()) break;
      setLit(el, el.classList.contains("unlit"));
      await wait(ms * (0.6 + Math.random() * 0.8));
    }
    setLit(el, true);
    tower.classList.toggle("igniting", --igniting > 0);
  }

  // Lo que está por debajo de la vista arranca apagado y se enciende al entrar en pantalla,
  // en orden y un poco escalonado si aparecen varias luces a la vez
  function igniteOnScroll() {
    let asleep = tubes.filter((g) => g.getBoundingClientRect().top >= innerHeight);
    asleep.forEach(sleep);
    let queue = Promise.resolve();
    const check = () => {
      const due = [];
      asleep = asleep.filter((g) => {
        const r = g.getBoundingClientRect();
        if (r.top > innerHeight * 0.88) return true;
        due.push([g, r]);
        return false;
      });
      due.sort((a, b) => a[1].top - b[1].top);
      for (const [g, r] of due) {
        // Si un salto de scroll la ha dejado atrás sin llegar a verse, se enciende sin más
        if (r.bottom < 0) {
          wake(g);
          continue;
        }
        queue = queue.then(() => {
          flicker(g);
          return wait(140);
        });
      }
      if (!asleep.length) removeEventListener("scroll", onScroll);
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        check();
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
  }

  // Entrada: lo que se ve al cargar se enciende de abajo arriba y al final la corona en cascada.
  // Si hay rasgadura, su código se "ejecuta" línea a línea al ritmo de las luces
  async function powerOn() {
    let done = false;
    const skipped = () => done;
    const visible = tubes.filter(inView).sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
    const crownLights = crown ? [...crown.querySelectorAll(".lit")] : [];
    const finish = () => {
      if (done) return;
      done = true;
      for (const el of [...crownLights, crown]) el?.classList.remove("unlit");
      visible.forEach(wake);
      labelOf.get(crown)?.classList.remove("dormant");
      tower.classList.remove("powering");
      ripCode.classList.remove("off");
      ripText.querySelector(".exec")?.classList.remove("exec");
    };
    // Si se hace scroll durante la entrada, se enciende todo de golpe
    const onScroll = () => scrollY > 40 && finish();
    addEventListener("scroll", onScroll, { passive: true });

    tower.classList.add("powering");
    ripCode.classList.add("off");
    visible.forEach(sleep);
    for (const el of crownLights) el.classList.add("unlit");
    labelOf.get(crown)?.classList.add("dormant");

    // Líneas de código que se ven por la rasgadura, repartidas entre las luces que encienden
    const ripBox = ripEl.getBoundingClientRect();
    const lines = [...ripText.children].filter((l) => {
      const r = l.getBoundingClientRect();
      return r.height && r.top < ripBox.bottom && r.bottom > ripBox.top;
    });
    const steps = [...visible.map((g) => ({ g, color: g.querySelector(".lit")?.getAttribute("fill") })), { crown: true, color: crownSection?.color }];
    let next = 0;
    // Ejecuta el siguiente trozo de código con el color de la luz que va a encender
    const run = async (i, color) => {
      const until = Math.round((lines.length * (i + 1)) / steps.length);
      for (; next < until; next++) {
        if (done) return;
        ripText.querySelector(".exec")?.classList.remove("exec");
        const line = lines[next];
        line.style.setProperty("--exec", color || "#ffffff");
        line.classList.add("exec", "run");
        await wait(90);
      }
    };

    await wait(500);
    for (const [i, step] of steps.entries()) {
      await run(i, step.color);
      if (done) return;
      if (step.crown) break;
      // Las ventanas, de abajo arriba, cada una con su parpadeo
      flicker(step.g, skipped);
      await wait((lines.length ? 160 : 220) + Math.random() * 140);
    }
    await wait(150);
    // La corona, en cascada desde abajo
    const lights = crownLights.map((el) => [el, el.getBoundingClientRect()]).sort((a, b) => b[1].top - a[1].top || a[1].left - b[1].left);
    labelOf.get(crown)?.classList.remove("dormant");
    for (const [el] of lights) {
      if (done) return;
      el.classList.remove("unlit");
      await wait(700 / lights.length);
    }
    // Un chasquido de toda la corona y el programa termina: todo el código queda encendido
    for (const ms of [90, 60, 50, 120]) {
      if (done) return;
      crown.classList.toggle("unlit");
      await wait(ms);
    }
    finish();
    removeEventListener("scroll", onScroll);
  }

  // Enlace directo a una sala (p. ej. index.html#contacto)
  const initial = targetFromKey(location.hash.slice(1));
  if (initial) {
    scrollTo(0, scrollFor(focusOf(initial)));
    render();
    enter(initial, null, null);
  }
  // La entrada se ve solo la primera vez en cada visita
  let introSeen = false;
  try {
    introSeen = sessionStorage.getItem("intro") === "1" && !new URLSearchParams(location.search).has("intro"); // ?intro la fuerza
    sessionStorage.setItem("intro", "1");
  } catch {}
  if (!initial && !reduceMotion) {
    igniteOnScroll();
    if (!introSeen && scrollY < 40) powerOn();
  }
})();
