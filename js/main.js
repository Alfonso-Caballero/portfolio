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
  // Cada palabra del nombre en su caja: la lluvia las lava palabra a palabra (ver washName)
  $("#name").innerHTML = P.name.split(" ").map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
  $("#cv-link").href = P.links.cv;
  $("#year").textContent = new Date().getFullYear();

  const navItems = $("#nav-items");
  navItems.innerHTML = SECTIONS.map(
    (s) => `<button type="button" data-go="${s.id}" style="--c:${s.color}"><span>${s.n}</span>${s.label}</button>`
  ).join("");

  // ── Edificio ──────────────────────────────────────────────
  const tower = $("#tower");
  const towerLayer = $("#tower-layer");
  const tip = $("#tip");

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
        // Ficha al pasar por encima: la planta y qué hay en ella. Con ratón sigue al puntero; al llegar
        // con el teclado a una planta se coloca junto a ella. En pantallas táctiles no hace falta
        const touch = e && e.pointerType && e.pointerType !== "mouse";
        if (!on || touch || (!e && target.kind === "project")) {
          tip.hidden = true;
          return;
        }
        let color, meta, title;
        if (target.kind === "zone") {
          const s = SECTIONS.find((x) => x.id === target.id);
          [color, meta, title] = [s.color, `${s.n} — ${placeOf(s)}`, s.label];
        } else {
          const it = target.item;
          const a = areaOf(it.p.area);
          [color, meta, title] = [a.color, `Planta ${it.floor} — ${a.label}`, esc(it.p.title)];
        }
        tip.style.setProperty("--c", color);
        tip.innerHTML = `
          <span class="tip-meta"><i></i>${meta}</span>
          <strong>${title}</strong>`;
        tip.hidden = false;
        if (e) placeTip(e);
        else {
          const z = B.zones[target.id];
          const p = toScreen({ x: z.box.x1, y: (z.box.y0 + z.box.y1) / 2 });
          placeTip({ clientX: p.x, clientY: p.y - 30 });
        }
      },
      move(e) {
        if (!tip.hidden) placeTip(e);
      },
      open: (target, e, el) => enter(target, e, el),
    }
  );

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
    layoutMoon();
    placeStops();
    render();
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

  // Luna (modo noche): detrás de la corona, sin meterse bajo el menú; al bajar sube más despacio
  // que el edificio, como algo que está mucho más lejos
  const moon = $("#moon");
  let moonGeo = null; // centro y radio, en coordenadas del edificio sin desplazar
  function layoutMoon() {
    const c = B.zones[SECTIONS.find((s) => s.type === "crown")?.id]?.box;
    if (!c) return;
    const d = Math.min((c.x1 - c.x0) * G.s * 3.3, G.Hv * 0.6);
    const cx = G.left + ((c.x0 + c.x1) / 2) * G.s;
    const cy = Math.max(G.topPad + ((c.y0 + c.y1) / 2) * G.s, 96 + d / 2);
    Object.assign(moon.style, { width: `${d}px`, height: `${d}px`, left: `${cx - d / 2}px`, top: `${cy - d / 2}px` });
    moonGeo = { cx, cy, r: d / 2 };
  }

  // ── Ascensor: hace de barra de scroll ─────────────────────
  // La cabina baja por su hueco a medida que se baja por el edificio; cada sección es una parada.
  // Se puede arrastrar la cabina, pulsar una parada (viaje con "ding") o pulsar en el hueco
  const floorOut = $("#floor");
  const liftDir = $("#lift-dir");
  const shaft = $("#shaft");
  const car = $("#car");
  const liftButtons = $("#lift-buttons");
  const codeOf = (s) => (s.type === "crown" ? "PH" : s.type === "door" ? "L" : String(s.floors[0]).padStart(2, "0"));
  liftButtons.innerHTML = SECTIONS.filter((s) => B.zones[s.id])
    .map(
      (s) =>
        `<button type="button" class="lift-btn" data-go="${s.id}" style="--c:${s.color}" aria-label="${s.label} (${placeOf(s)})">` +
        `<span class="lift-label">${s.label}</span><b>${codeOf(s)}</b></button>`
    )
    .join("");
  const liftBtnOf = (id) => liftButtons.querySelector(`[data-go="${id}"]`);

  // Paradas a la altura del hueco que les corresponde según su posición de scroll; si dos quedan
  // muy juntas (Proyectos y el vestíbulo, abajo del todo) se separan subiendo la de arriba
  function placeStops() {
    const half = car.offsetHeight / 2;
    const run = shaft.clientHeight - 2 * half;
    const stops = [...liftButtons.children];
    const tops = stops.map((b) => half + (G.D ? scrollFor(B.zones[b.dataset.go].focus) / G.D : 0) * run);
    for (let i = tops.length - 2; i >= 0; i--) tops[i] = Math.min(tops[i], tops[i + 1] - 30);
    stops.forEach((b, i) => (b.style.top = `${tops[i].toFixed(1)}px`));
  }

  // La cabina sigue al scroll; en una sección se enciende su parada y la cabina abre las puertas
  // dejando ver su neón. Dentro de una sala manda la sala abierta
  function updateLift(y) {
    const p = G.D ? y / G.D : 0;
    shaft.style.setProperty("--p", p.toFixed(4));
    let current = null;
    if (state.open) current = state.key;
    else {
      let best = G.Hv * 0.32;
      for (const s of SECTIONS) {
        const z = B.zones[s.id];
        const d = z && Math.abs(scrollFor(z.focus) - y);
        if (z && d < best) [best, current] = [d, s.id];
      }
    }
    for (const b of liftButtons.children) b.classList.toggle("lit", b.dataset.go === current);
    const s = SECTIONS.find((x) => x.id === current);
    car.classList.toggle("open", !!s);
    if (s) car.style.setProperty("--c", s.color);
  }

  // Arrastrar la cabina o pulsar en el hueco mueve la cámara a ese punto
  const shaftPoint = (clientY) => {
    const r = shaft.getBoundingClientRect();
    const half = car.offsetHeight / 2;
    return clamp((clientY - r.top - half) / (r.height - 2 * half), 0, 1) * G.D;
  };
  const scrollToShaft = (clientY) => scrollTo({ top: shaftPoint(clientY), behavior: "instant" });
  car.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    car.setPointerCapture(e.pointerId);
    car.classList.add("dragging");
    const move = (ev) => scrollToShaft(ev.clientY);
    const up = () => {
      car.classList.remove("dragging");
      car.removeEventListener("pointermove", move);
      car.removeEventListener("pointerup", up);
      car.removeEventListener("pointercancel", up);
    };
    car.addEventListener("pointermove", move);
    car.addEventListener("pointerup", up);
    car.addEventListener("pointercancel", up);
  });
  shaft.addEventListener("click", (e) => {
    if (e.target === shaft) scrollToY(shaftPoint(e.clientY));
  });

  // Flecha de subida o bajada mientras la cámara se mueve
  let lastY = 0;
  let dirTimer;
  function showDirection(y) {
    if (Math.abs(y - lastY) < 1) return;
    liftDir.dataset.dir = y > lastY ? "down" : "up";
    lastY = y;
    clearTimeout(dirTimer);
    dirTimer = setTimeout(() => delete liftDir.dataset.dir, 260);
  }

  function render() {
    const y = clamp(scrollY, 0, G.D);
    towerLayer.style.transform = `translate3d(0, ${-y}px, 0)`;
    ripText.style.transform = `translate3d(0, ${(-y * 0.35).toFixed(1)}px, 0)`;

    const fade = Math.max(0, 1 - y / (G.Hv * 0.3));
    intro.style.opacity = fade;
    intro.style.translate = `0 ${-y * 0.2}px`;
    intro.style.visibility = fade ? "visible" : "hidden";

    moon.style.transform = `translate3d(0, ${(y * 0.25).toFixed(1)}px, 0)`;
    for (const c of CLOUDS) c.el.style.transform = `translate3d(0, ${(-(c.f - 1) * (y - c.s0)).toFixed(1)}px, 0)`;

    updateLift(y);
    showDirection(y);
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

  // Viaje en ascensor: arranca y frena con suavidad, y tarda más cuanto más lejos va.
  // Si el usuario mueve la rueda o toca la pantalla, se para donde esté
  function scrollToY(y) {
    return new Promise((resolve) => {
      const from = scrollY;
      const dist = y - from;
      if (Math.abs(dist) < 2 || reduceMotion) {
        scrollTo(0, y);
        return resolve();
      }
      const duration = clamp(500 + Math.abs(dist) * 0.45, 600, 2200);
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const t0 = performance.now();
      let stopped = false;
      const stop = () => (stopped = true);
      const opts = { passive: true, once: true };
      addEventListener("wheel", stop, opts);
      addEventListener("touchstart", stop, opts);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        if (!stopped) scrollTo({ top: from + dist * ease(p), behavior: "instant" });
        if (p < 1 && !stopped) return requestAnimationFrame(step);
        removeEventListener("wheel", stop);
        removeEventListener("touchstart", stop);
        resolve();
      };
      requestAnimationFrame(step);
    });
  }

  // ── Salas ─────────────────────────────────────────────────
  // Al abrir una ventana, el ascensor viaja hasta su piso y se pasa la página: debajo del edificio
  // está el separador del color del sitio y, debajo de este, la sala. Para volver, las hojas
  // vuelven atrás, con un separador negro
  const scene = $("#scene");
  const room = $("#room");
  const roomBody = $("#room-body");
  const crumb = $("#room-crumb");
  const band = $("#push");
  const state = { open: false, busy: false, key: null, target: null, pushed: false, returnEl: null, locate: null };

  const keyOf = (t) => (t.kind === "zone" ? t.id : `proyecto-${slug(t.item.p.title)}`);
  function targetFromKey(key) {
    if (SECTIONS.some((s) => s.id === key && B.zones[s.id])) return { kind: "zone", id: key };
    const item = B.projects.find((it) => `proyecto-${slug(it.p.title)}` === key);
    return item ? { kind: "project", item } : null;
  }
  const accentOf = (t) => (t.kind === "project" ? areaOf(t.item.p.area).color : SECTIONS.find((s) => s.id === t.id).color);
  const groupOf = (t) => (t.kind === "zone" ? B.zones[t.id].g : t.item.g);

  // Pasar página: cada pantalla es una hoja del portafolio con el lomo a la izquierda. Entre la
  // pantalla actual y la nueva hay un separador del color del sitio, con su nombre, como los
  // separadores de cartulina de un archivador.
  // Hacia delante, las hojas se levantan desde la derecha y giran hacia quien mira dejando ver
  // lo que hay debajo; hacia atrás, llegan desde el lomo y se posan, con un pequeño rebote
  const pageTurn = (deg) => `perspective(${Math.max(2400, innerWidth * 1.7)}px) rotateY(${deg}deg)`;
  function turn(el, lift) {
    if (reduceMotion) return Promise.resolve();
    el.style.transformOrigin = "left center";
    // Sombra que recorre la hoja mientras gira: más oscura lejos del lomo
    const shade = document.createElement("i");
    shade.className = "page-shade";
    el.append(shade);
    const frames = lift
      ? [
          { transform: pageTurn(0), easing: "cubic-bezier(0.45, 0, 0.8, 0.5)" },
          { transform: pageTurn(-90) },
        ]
      : [
          { transform: pageTurn(-90), easing: "cubic-bezier(0.2, 0.5, 0.55, 1)" },
          { transform: pageTurn(2.2), offset: 0.78, easing: "ease-in-out" },
          { transform: pageTurn(0) },
        ];
    const a = el.animate(frames, { duration: lift ? 760 : 900, fill: "forwards" });
    shade.animate([{ opacity: lift ? 0 : 1 }, { opacity: lift ? 1 : 0 }], { duration: lift ? 760 : 700, fill: "forwards" });
    return a.finished.then(() => {
      el.style.transform = lift ? pageTurn(-90) : "";
      el.style.transformOrigin = lift ? "left center" : "";
      a.cancel();
      shade.remove();
    });
  }
  const setZ = (els, z) => els.forEach((el) => (el.style.zIndex = z));

  // Al pulsar una luz la página cambia antes de que el ratón salga de ella: se limpia a mano todo
  // lo que estaba señalado (la luz y su planta lateral, la lluvia de color, la ficha)
  function clearHover() {
    tower.querySelectorAll(".hot").forEach((el) => el.classList.remove("hot"));
    glow.target = null;
    tip.hidden = true;
  }
  // Si se navega con teclado o con ratón (para saber si devolver el foco al volver)
  let usingKeyboard = false;
  addEventListener("keydown", (e) => e.key === "Tab" && (usingKeyboard = true));
  addEventListener("pointerdown", () => (usingKeyboard = false));

  // from: la hoja de arriba; to: la que queda al final; swap: cambia el contenido a mitad
  async function flip(from, to, swap, { color, ink, kicker, title }, dir) {
    band.style.setProperty("--band", color);
    band.style.setProperty("--band-ink", ink);
    $("#push-kicker").textContent = kicker;
    $("#push-title").textContent = title;
    root.classList.add("pushing");
    if (dir > 0) {
      // Hacia delante: la hoja actual se levanta y deja ver el separador; luego el separador
      // se levanta y deja ver la nueva
      setZ([from], 63);
      setZ([band], 62);
      band.style.transform = "";
      band.hidden = false;
      await turn(from, true);
      swap();
      from.style.transform = "";
      from.style.transformOrigin = "";
      setZ([from, to], 61);
      await wait(reduceMotion ? 0 : 380); // el separador con su nombre
      await turn(band, true);
    } else {
      // Hacia atrás: el separador llega y se posa sobre la hoja actual; luego llega la anterior
      setZ([from], 61);
      setZ([band], 62);
      setZ([to], 63);
      to.style.transform = pageTurn(-90);
      band.style.transform = pageTurn(-90);
      band.hidden = false;
      await turn(band, false);
      swap();
      await wait(reduceMotion ? 0 : 380);
      await turn(to, false);
    }
    band.hidden = true;
    band.style.transform = "";
    band.style.transformOrigin = "";
    setZ([from, to, band], "");
    root.classList.remove("pushing");
  }
  const bandFor = (t) => {
    const v = view(t);
    return { color: v.accent, ink: "#121212", kicker: v.crumb, title: t.kind === "zone" ? SECTIONS.find((s) => s.id === t.id).label : t.item.p.title };
  };

  // Abrir (o cambiar de) sala
  async function enter(target, e, returnEl) {
    if (state.busy || (state.open && keyOf(target) === state.key)) return;
    state.busy = true;
    tip.hidden = true;
    setMenu(false);
    clearHover();
    const y = scrollFor(focusOf(target));
    const called = target.kind === "zone" ? liftBtnOf(target.id) : null;

    if (!state.open) {
      // Desde el edificio: el ascensor viaja hasta el piso y luego se pasa la página
      explored = true;
      state.returnEl = returnEl || null;
      if (Math.abs(scrollY - y) > 4) {
        called?.classList.add("called");
        await scrollToY(y);
        called?.classList.remove("called");
        Sound.ding();
      }
      await flip(scene, room, () => show(target), bandFor(target), 1);
    } else {
      // De sala a sala: el ascensor viaja por detrás mientras el separador lo tapa
      await flip(room, room, () => {
        scrollTo({ top: y, behavior: "instant" });
        show(target);
      }, bandFor(target), 1);
      Sound.ding();
    }
    state.busy = false;
  }

  function show(target) {
    const v = view(target);
    if (state.target) groupOf(state.target).classList.remove("selected");
    state.target = target;
    state.key = keyOf(target);
    groupOf(target).classList.add("selected");
    room.style.setProperty("--accent", v.accent);
    crumb.innerHTML = `<i></i>${v.crumb}`;
    roomBody.innerHTML = v.html;
    room.scrollTop = 0;
    if (location.hash !== `#${state.key}`) {
      if (state.pushed) history.replaceState({ room: state.key }, "", `#${state.key}`);
      else {
        history.pushState({ room: state.key }, "", `#${state.key}`);
        state.pushed = true;
      }
    }
    if (!state.open) {
      state.open = true;
      root.classList.add("room-open");
      room.classList.add("open");
      room.setAttribute("aria-hidden", "false");
      scene.inert = true;
    }
    markNav();
    roomBody.classList.add("in");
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

  // Volver al edificio: se vuelve la página hacia atrás; llega el separador negro y, sobre él,
  // la hoja del edificio en el mismo piso
  async function close() {
    state.busy = true;
    const floor = Building.floorAt((clamp(scrollY, 0, G.D) + G.Hv / 2 - G.topPad) / G.s);
    await flip(room, scene, () => {
      state.open = false;
      state.pushed = false;
      state.key = null;
      if (state.target) groupOf(state.target).classList.remove("selected");
      state.target = null;
      markNav();
      room.classList.remove("open");
      room.setAttribute("aria-hidden", "true");
      root.classList.remove("room-open");
      scene.inert = false;
      filterProjects("all");
    }, { color: "#121212", ink: "#f4f4f0", kicker: typeof floor === "number" ? `Planta ${String(floor).padStart(2, "0")}` : floor === "PH" ? "Ático" : "Vestíbulo", title: "Edificio" }, -1);
    state.busy = false;

    if (state.locate) {
      const it = state.locate;
      state.locate = null;
      await scrollToY(scrollFor(it.focus));
      it.g.classList.add("ping");
      it.g.focus({ preventScroll: true });
      setTimeout(() => it.g.classList.remove("ping"), 3200);
    } else {
      // Con teclado, el foco vuelve a la ventana o botón de origen; con ratón no hace falta (y la
      // dejaría señalada, con el resto de luces atenuadas)
      if (usingKeyboard) state.returnEl?.focus?.({ preventScroll: true });
    }
  }

  addEventListener("popstate", () => {
    const t = targetFromKey(location.hash.slice(1));
    if (state.open) {
      state.pushed = false;
      if (t) enter(t);
      else close();
    } else if (t) {
      enter(t);
    }
  });

  // Ir a una sección desde el menú o el ascensor
  function go(target, returnEl) {
    if (target) enter(target, null, returnEl);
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
    if (goBtn) return enter(targetFromKey(goBtn.dataset.go));
    const proj = e.target.closest("[data-project]");
    if (proj) return enter({ kind: "project", item: B.projects.find((i) => i.index === +proj.dataset.project) });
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
    updateLift(clamp(scrollY, 0, G.D));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".nav [data-go], .ruler [data-go]");
    if (b) go(targetFromKey(b.dataset.go), b);
  });

  // Sonido: apagado por defecto (los navegadores solo dejan sonar tras un clic)
  const soundBtn = $("#sound-btn");
  soundBtn.addEventListener("click", () => {
    const on = Sound.toggle();
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.setAttribute("aria-label", on ? "Desactivar sonido" : "Activar sonido");
    soundBtn.classList.toggle("on", on);
  });

  // Día y noche: por defecto, de día (se aplica ya en el <head>); la elección se recuerda en este
  // navegador
  const modeBtn = $("#mode-btn");
  const isNight = () => root.dataset.mode === "noche";
  function setMode(night) {
    if (night) root.dataset.mode = "noche";
    else delete root.dataset.mode;
    modeBtn.setAttribute("aria-pressed", String(night));
    modeBtn.setAttribute("aria-label", night ? "Modo día" : "Modo noche");
    modeBtn.title = night ? "Modo día" : "Modo noche";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
  }
  setMode(isNight());
  // El cambio de modo es quitar o poner el plano de papel: de día a noche, el papel se contrae
  // hasta quedar convertido en la luna; de noche a día, la luna se expande hasta cubrirlo todo.
  // Se hace con una transición de vista del navegador (si no la tiene, cambia sin más)
  modeBtn.addEventListener("click", async () => {
    const night = !isNight();
    Sound.mode(night);
    try {
      localStorage.setItem("modo", night ? "noche" : "dia");
    } catch {}
    if (!document.startViewTransition || reduceMotion || !moonGeo) setMode(night);
    else {
      // Si la luna está a la vista (en el edificio, sin haber bajado mucho) el gesto acaba o empieza
      // en ella; si no (dentro de una sala o más abajo), en la bombilla del menú: se apaga o se
      // enciende la luz. La luna sube al bajar un cuarto menos que el edificio
      let x = moonGeo.cx;
      let y = moonGeo.cy - 0.75 * clamp(scrollY, 0, G.D);
      let r = moonGeo.r;
      if (state.open || y + r * 0.5 < 0) {
        const b = modeBtn.getBoundingClientRect();
        [x, y, r] = [b.left + b.width / 2, b.top + b.height / 2, 0];
      }
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
      const big = `circle(${far.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      const small = `circle(${r.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      root.classList.toggle("to-night", night);
      root.classList.toggle("to-day", !night);
      const vt = document.startViewTransition(() => setMode(night));
      let anim = null;
      try {
        await vt.ready;
        // Al final de la contracción el círculo de papel se funde con la luna real, y al inicio de
        // la expansión la luna se funde con el papel: así no hay saltos en ningún extremo
        const ease = "cubic-bezier(0.7, 0, 0.2, 1)";
        const frames = night
          ? [
              { clipPath: big, opacity: 1, easing: ease },
              { clipPath: small, opacity: 1, offset: 0.84 },
              { clipPath: small, opacity: 0 },
            ]
          : [
              { clipPath: small, opacity: 0 },
              { clipPath: small, opacity: 1, offset: 0.16, easing: ease },
              { clipPath: big, opacity: 1 },
            ];
        // fill: se queda en el estado final hasta que el navegador retira la transición; sin esto, la
        // capa vuelve un instante a pantalla completa y se ve un destello
        anim = root.animate(frames, { duration: 1300, fill: "forwards", pseudoElement: night ? "::view-transition-old(root)" : "::view-transition-new(root)" });
        await vt.finished;
      } catch {
        // Si se vuelve a pulsar antes de acabar, esta transición se salta (el modo ya se aplica igual)
      } finally {
        // Se retira al acabar: si se quedara congelada, en el siguiente cambio se aplicaría a la nueva
        // capa y la escondería de golpe, dejando ver el fondo
        anim?.cancel();
      }
      root.classList.remove("to-night", "to-day");
    }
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

  // Dónde están las gotas en cada momento (las usa el nombre mojado de la prueba ?nombre=lluvia)
  const rainNow = { drops: [], slant: 0.08, dpr: 1 };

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
      ctx.clearRect(0, 0, W, H);
      // Viento: arriba del todo la lluvia cae muy inclinada y se endereza al bajar a la calle
      const alt = G.D ? 1 - clamp(scrollY, 0, G.D) / G.D : 0;
      const slant = 0.07 + 0.32 * alt * alt;
      Object.assign(rainNow, { drops, slant, dpr });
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
      const base = isNight() ? [226, 230, 240] : [18, 18, 18]; // de noche, gotas claras
      for (const d of drops) {
        let i = 0;
        if (L) {
          const dx = (d.x - L.x) / L.rx;
          const dy = (d.y + d.l / 2 - L.y) / (d.y < L.y ? L.up : L.down);
          i = Math.max(0, 1 - dx * dx - dy * dy) * L.k;
        }
        if (i > 0) {
          const [r, g, b] = L.rgb.map((v, k) => Math.round(base[k] + (v - base[k]) * Math.min(1, i * 1.6)));
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(d.o + (0.9 - d.o) * i).toFixed(3)})`;
          ctx.lineWidth = (0.8 + 0.6 * i) * dpr;
        } else {
          ctx.strokeStyle = `rgba(${base.join(", ")}, ${d.o})`;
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

  // La lluvia lava la tinta del nombre: cada gota que lo cruza deja un rastro más claro que se va
  // secando hasta que la tinta vuelve. Un lienzo encima del nombre lo pinta en el color del papel,
  // a medias, y solo deja ver la parte mojada; el rastro se guarda en otro lienzo que se va borrando
  function washName() {
    const h1 = $("#name");
    const PAD = 24;
    const view = document.createElement("canvas");
    view.className = "name-wet";
    h1.append(view);
    const wet = document.createElement("canvas");
    const vctx = view.getContext("2d");
    const wctx = wet.getContext("2d");
    let box = null;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = h1.getBoundingClientRect();
      box = { w: r.width + 2 * PAD, h: r.height + 2 * PAD, dpr };
      for (const c of [view, wet]) {
        c.width = box.w * dpr;
        c.height = box.h * dpr;
      }
      Object.assign(view.style, { left: `${-PAD}px`, top: `${-PAD}px`, width: `${box.w}px`, height: `${box.h}px` });
    };
    size();
    addEventListener("resize", size);
    const frame = () => {
      requestAnimationFrame(frame);
      if (state.open || intro.style.visibility === "hidden") return;
      const r = h1.getBoundingClientRect();
      const ox = r.left - PAD;
      const oy = r.top - PAD;
      const k = box.dpr;
      // El rastro se seca: se borra un poco cada fotograma
      wctx.globalCompositeOperation = "destination-out";
      wctx.fillStyle = "rgba(0, 0, 0, 0.035)";
      wctx.fillRect(0, 0, wet.width, wet.height);
      // Cada gota que pasa por encima moja su trazo, con un borde suave
      wctx.globalCompositeOperation = "source-over";
      wctx.lineCap = "round";
      const { drops, slant, dpr } = rainNow;
      for (const d of drops) {
        const x = d.x / dpr - ox;
        const y = d.y / dpr - oy;
        const l = d.l / dpr;
        if (x < -10 || x > box.w + 10 || y + l < 0 || y > box.h) continue;
        for (const [width, alpha] of [[16, 0.1], [7, 0.34]]) {
          wctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
          wctx.lineWidth = width * k;
          wctx.beginPath();
          wctx.moveTo(x * k, y * k);
          wctx.lineTo((x - l * slant) * k, (y + l) * k);
          wctx.stroke();
        }
      }
      // El nombre lavado, recortado a lo mojado
      const cs = getComputedStyle(h1);
      vctx.setTransform(k, 0, 0, k, 0, 0);
      vctx.globalCompositeOperation = "source-over";
      vctx.clearRect(0, 0, box.w, box.h);
      vctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      vctx.letterSpacing = cs.letterSpacing;
      // En el color del papel y a medias: la lluvia lava la tinta sin llegar a borrarla del todo
      vctx.fillStyle = getComputedStyle(root).getPropertyValue("--paper").trim();
      vctx.globalAlpha = 0.62;
      const ascent = vctx.measureText("A").fontBoundingBoxAscent;
      for (const w of h1.querySelectorAll(".w")) {
        const wr = w.getBoundingClientRect();
        vctx.fillText(w.textContent, wr.left - ox, wr.top - oy + ascent);
      }
      vctx.globalAlpha = 1;
      vctx.setTransform(1, 0, 0, 1, 0, 0);
      vctx.globalCompositeOperation = "destination-in";
      vctx.drawImage(wet, 0, 0);
    };
    frame();
  }

  // ── Arranque ──────────────────────────────────────────────
  ripText.innerHTML = ripSource();
  layout(true);
  startRain();
  if (!reduceMotion) washName();

  // ── Neones que se encienden: en la entrada y al aparecer en pantalla al bajar ──
  const crownSection = SECTIONS.find((s) => s.type === "crown");
  const crown = B.zones[crownSection?.id]?.g;
  const tubes = [...Object.values(B.zones).map((z) => z.g).filter((g) => g !== crown), ...B.projects.map((it) => it.g)];
  const sideOf = new Map(Object.values(B.zones).map((z) => [z.g, z.side || []]));
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  // Enciende o apaga una luz junto con sus ventanas de la cara lateral
  const setLit = (g, on) => {
    for (const el of [g, ...(sideOf.get(g) || [])]) el.classList.toggle("unlit", !on);
  };
  // Apaga una luz hasta que le toque encenderse, o la enciende sin más
  const sleep = (g) => setLit(g, false);
  const wake = (g) => setLit(g, true);

  // Parpadeo de tubo de neón al arrancar.
  // Mientras haya alguno parpadeando, las luces cambian sin transición
  let igniting = 0;
  async function flicker(el, skipped = () => false) {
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

  // Cable de la entrada: el subrayado de "PORTFOLIO" se dibuja de izquierda a derecha y sigue, con
  // una chispa en la punta, hasta la luz más baja que se ve del edificio. Al llegar, empieza el
  // encendido. Recorre esquinas redondeadas, como un cable que baja junto a la torre
  const fuse = $("#fuse");
  const fuseLine = fuse.querySelector(".fuse-line");
  const spark = fuse.querySelector(".fuse-spark");
  function runFuse(target, skipped) {
    const k = $(".kicker").getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const uy = k.bottom + 5; // a la altura del subrayado
    const tx = t.left + 3;
    const ty = t.top + t.height / 2;
    const cx = Math.max(k.right + 32, tx - 44); // donde el cable gira para bajar
    const r = Math.min(14, Math.abs(ty - uy) / 2);
    const dir = ty > uy ? 1 : -1;
    const ex = k.right - parseFloat(getComputedStyle($(".kicker")).letterSpacing); // fin del subrayado
    fuseLine.setAttribute(
      "d",
      `M${k.left},${uy} H${cx - r} Q${cx},${uy} ${cx},${uy + r * dir} V${ty - r * dir} Q${cx},${ty} ${cx + r * Math.sign(tx - cx)},${ty} H${tx}`
    );
    const len = fuseLine.getTotalLength();
    fuseLine.style.strokeDasharray = `${len} ${len}`;
    fuseLine.style.strokeDashoffset = len;
    fuse.classList.remove("spent");
    fuse.removeAttribute("hidden"); // en un SVG no existe la propiedad .hidden
    const duration = clamp(len * 1.15, 1000, 1900);
    const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    const t0 = performance.now();
    return new Promise((done) => {
      const step = (now) => {
        if (skipped()) return done();
        const p = Math.min(1, (now - t0) / duration);
        const d = len * ease(p);
        fuseLine.style.strokeDashoffset = len - d;
        const pt = fuseLine.getPointAtLength(d);
        spark.setAttribute("cx", pt.x.toFixed(1));
        spark.setAttribute("cy", pt.y.toFixed(1));
        // En cuanto el cable deja atrás la palabra, queda su subrayado fijo
        if (pt.x > ex) root.classList.remove("wiring");
        if (p < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
  }
  // El cable se apaga poco a poco; el subrayado de "PORTFOLIO" se queda
  function spendFuse() {
    root.classList.remove("wiring");
    fuse.classList.add("spent");
    setTimeout(() => fuse.setAttribute("hidden", ""), 1300);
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
      tower.classList.remove("powering");
      ripCode.classList.remove("off");
      ripText.querySelector(".exec")?.classList.remove("exec");
      spendFuse();
    };
    // Si se hace scroll durante la entrada, se enciende todo de golpe
    const onScroll = () => scrollY > 40 && finish();
    addEventListener("scroll", onScroll, { passive: true });

    tower.classList.add("powering");
    ripCode.classList.add("off");
    root.classList.add("wiring");
    visible.forEach(sleep);
    for (const el of crownLights) el.classList.add("unlit");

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

    // El cable lleva la corriente hasta la luz más baja que se ve y ahí empieza el encendido
    await wait(350);
    await runFuse(visible[0] || crown, skipped);
    if (done) return;
    setTimeout(spendFuse, 900);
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

  // Invitación a tocar el edificio (no hay ascensor ni textos que lo digan): si pasa un rato sin
  // que se toque nada, una de las luces que se ven "llama" con una subida de tensión, y cada poco
  // otra distinta. Deja de hacerlo en cuanto se entra por primera vez en una sala
  let explored = false;
  function inviteToTouch() {
    let idle = performance.now();
    const touched = () => (idle = performance.now());
    for (const ev of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(ev, touched, { passive: true });
    addEventListener("scroll", touched, { passive: true });
    const id = setInterval(() => {
      if (explored) return clearInterval(id);
      if (state.open || state.busy || performance.now() - idle < 4500) return;
      if (tower.querySelector(".hot") || tower.classList.contains("powering")) return; // algo señalado o la entrada aún en marcha
      const lights = [...tubes, crown].filter((g) => g && inView(g) && !g.classList.contains("unlit"));
      if (!lights.length) return;
      const g = lights[Math.floor(Math.random() * lights.length)];
      g.classList.add("calling");
      setTimeout(() => g.classList.remove("calling"), 1300);
      idle = performance.now(); // la siguiente, unos segundos después
    }, 500);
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
    inviteToTouch();
  }
})();
