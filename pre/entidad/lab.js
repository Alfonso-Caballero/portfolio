// Utilidades comunes del laboratorio: contexto, programas, material brillante, esfera y medidor de rendimiento.
window.Lab = (() => {
  const Q = new URLSearchParams(location.search);
  const DPR = Math.min(devicePixelRatio || 1, +Q.get("dpr") || 2);
  // Material negro brillante: reflejos de un estudio (luz suave arriba, una ventana y una tira lateral)
  const MAT = `vec3 brillo(vec3 n, vec3 rd, float dk){ vec3 r=reflect(rd,n); float fres=pow(1.-max(dot(n,-rd),0.),4.);
  float soft=smoothstep(.1,.8,r.y);
  float box=smoothstep(.42,.5,r.y)*smoothstep(.92,.8,r.y)*smoothstep(-.75,-.6,r.x)*smoothstep(.55,.4,r.x);
  float strip=smoothstep(.72,.8,r.x)*smoothstep(-.5,-.2,r.y)*smoothstep(.75,.5,r.y);
  float spec=pow(max(dot(r,normalize(vec3(-.45,.8,.55))),0.),140.);
  return vec3(.012)+vec3(1.)*(soft*(.035+.5*fres)+box*.34+strip*.22+spec*1.6)+vec3(.9)*fres*.14*dk; }`;
  // Cámara común: ojo en (0,0,3.4); uU = píxeles por unidad de pantalla
  const CAM = `vec4 proy(vec3 p, vec2 res, float U){ float w=3.4-p.z; return vec4(p.xy*3.8*U/res, -p.z*.3*w, w); }`;
  const iniciar = (cv, aa = true) => {
    const gl = cv.getContext("webgl2", { antialias: aa, alpha: false });
    const size = () => { cv.width = Math.round(cv.clientWidth * DPR); cv.height = Math.round(cv.clientHeight * DPR); };
    new ResizeObserver(size).observe(cv); size();
    return gl;
  };
  const unidad = () => Math.min(innerHeight, innerWidth * 1.4) * 0.72;
  const program = (gl, vs, fs) => {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) };
  };
  const icoesfera = (sub) => {
    const t = (1 + Math.sqrt(5)) / 2;
    let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => { const l = Math.hypot(...p); return p.map((x) => x / l); });
    let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let s = 0; s < sub; s++) {
      const m = new Map(), mid = (a, b) => { const k = a < b ? a * 1e7 + b : b * 1e7 + a; if (!m.has(k)) { const p = [0, 1, 2].map((i) => v[a][i] + v[b][i]), l = Math.hypot(...p); m.set(k, v.push(p.map((x) => x / l)) - 1); } return m.get(k); };
      const g = [];
      for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); g.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
      f = g;
    }
    return { pos: new Float32Array(v.flat()), idx: new Uint32Array(f.flat()) };
  };
  // Puntero en unidades del plano z=0
  const ptr = { raw: [0, 0], dentro: false };
  const at = (e) => [((e.clientX - innerWidth / 2) / unidad()) * (3.4 / 1.9), (-(e.clientY - innerHeight / 2) / unidad()) * (3.4 / 1.9)];
  addEventListener("pointermove", (e) => { ptr.raw = at(e); ptr.dentro = true; });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") ptr.dentro = false; });
  document.documentElement.addEventListener("pointerleave", () => (ptr.dentro = false));
  // Medidor. Llamar DESPUÉS de arrancar el bucle de la página, para que su turno vaya detrás del dibujo.
  // «Medir» obliga a la tarjeta gráfica a terminar cada fotograma antes de seguir y cronometra la espera:
  // da los milisegundos reales de trabajo por fotograma, aunque la pantalla limite a 60.
  const medidor = (gl, info = () => "") => {
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;left:12px;bottom:10px;font:11px/1.5 ui-monospace,Consolas,monospace;color:#777;background:rgba(128,128,128,.12);padding:6px 9px;border-radius:6px;white-space:pre;z-index:9;cursor:pointer;user-select:none";
    el.title = "Pulsa para medir el coste real por fotograma"; document.body.appendChild(el);
    const dbg = gl.getExtension("WEBGL_debug_renderer_info"), tarjeta = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)).replace(/ANGLE \(|, D3D.*|\)$/g, "") : "";
    const px = new Uint8Array(4); let n = 0, t0 = performance.now(), last = t0, peor = 0, gpu = null, quedan = 0, ms = [], fin, fps = 0;
    const pinta = () => (el.textContent = `${fps.toFixed(0)} fps · peor ${peor.toFixed(0)} ms · ${gl.canvas.width}×${gl.canvas.height} (${((gl.canvas.width * gl.canvas.height) / 1e6).toFixed(1)} Mpx)\n` + (quedan ? "midiendo…" : gpu === null ? "pulsa aquí para medir el coste real" : `coste: ${gpu.toFixed(1)} ms por fotograma (tope teórico ${Math.round(1000 / Math.max(gpu, 0.1))} fps)`) + `\n${info()}${tarjeta ? " · " + tarjeta : ""}`);
    (function tick(now) {
      requestAnimationFrame(tick);
      const d = now - last; last = now; n++; let pe = d;
      if (quedan > 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); const a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - a); if (--quedan === 0) { ms.sort((x, y) => x - y); gpu = ms[ms.length >> 1]; fin && fin({ ms: +gpu.toFixed(2), p90: +ms[Math.floor(ms.length * 0.9)].toFixed(2), px: gl.canvas.width + "x" + gl.canvas.height, tarjeta }); } }
      peor = Math.max(peor, pe);
      if (now - t0 >= 1000) { fps = (n * 1000) / (now - t0); pinta(); n = 0; t0 = now; peor = 0; }
    })(t0);
    const medir = (k = 90) => new Promise((r) => { ms = []; quedan = k; fin = r; pinta(); });
    el.onclick = (e) => { e.stopPropagation(); medir(); };
    Lab.medir = medir; pinta();
  };
  return { Q, DPR, MAT, CAM, iniciar, unidad, program, icoesfera, ptr, medidor };
})();
