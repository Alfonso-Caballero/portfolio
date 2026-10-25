// Sonido al pasar por una luz, sintetizado en el navegador (sin archivos): una gota que
// golpea el cristal de la ventana. Cada altura tiene su nota dentro de una escala pentatónica,
// así que pasar por varias luces seguidas toca una melodía que siempre suena bien.
// Los navegadores solo dejan sonar tras un clic, así que arranca con el botón "Sonido".
const Sound = (() => {
  let ctx = null;
  let master = null;
  let reverb = null;
  let on = false;

  // Escala pentatónica (do mayor): de sol4 (calle) a casi dos octavas más arriba (corona)
  const PENTA = [0, 2, 4, 7, 9];
  const BASE = 392;
  const STEPS = 9;
  const noteFor = (level) => {
    const step = Math.round(Math.max(0, Math.min(1, level)) * STEPS);
    return BASE * Math.pow(2, (PENTA[step % 5] + 12 * Math.floor(step / 5)) / 12);
  };

  // Eco suave: respuesta al impulso hecha de ruido que se apaga
  function makeReverb(seconds, wetLevel) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    const wet = ctx.createGain();
    wet.gain.value = wetLevel;
    conv.connect(wet).connect(master);
    return conv;
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    reverb = makeReverb(1.8, 0.3);
  }

  // La gota: un "plip" que sube de tono de golpe y, encima, un "tin" vítreo brevísimo.
  // decay alarga la cola (para notas más calmadas) y glass deja o quita el tin
  function plip(f, at = 0, { decay = 0.12, level = 0.19, glass = true } = {}) {
    const t = ctx.currentTime + at;
    const out = ctx.createGain();
    out.gain.value = level;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 6500;
    out.connect(lp);
    lp.connect(master);
    lp.connect(reverb);
    const tone = (from, to, glide, peak, length) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, t);
      if (glide) osc.frequency.exponentialRampToValueAtTime(to, t + glide);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(env).connect(out);
      osc.start(t);
      osc.stop(t + length + 0.05);
    };
    tone(f * 0.55, f * 1.08, 0.05, 1, decay);
    if (glass) {
      tone(f * 4.18, 0, 0, 0.22, 0.05); // el cristal
      tone(f * 6.3, 0, 0, 0.08, 0.03);
    }
  }
  // Al pasar por una luz: su nota, con una leve variación para que no suene mecánica
  const drop = (level) => plip(noteFor(level) * Math.pow(2, (Math.random() - 0.5) * 0.03));
  // Botones: una sola gota, sin melodía. Al activar el sonido, una gota de cristal
  const hello = () => plip(880);
  // Al pasar a noche, una gota más grave y suave, sin el tin; al volver al día, más aguda y brillante
  const modeChange = (night) => (night ? plip(523.3, 0, { decay: 0.32, level: 0.17, glass: false }) : plip(1046.5));

  // Botón de ascensor: el clic mecánico al hundirlo (un golpe sordo con un chasquido seco) y,
  // al encenderse su aro, un bip corto y suave de confirmación
  function press() {
    const t = ctx.currentTime;
    const thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(210, t);
    thump.frequency.exponentialRampToValueAtTime(90, t + 0.05);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0, t);
    tg.gain.linearRampToValueAtTime(0.24, t + 0.002);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    thump.connect(tg).connect(master);
    thump.start(t);
    thump.stop(t + 0.1);
    // Chasquido: un golpe de ruido de pocos milisegundos, filtrado
    const len = Math.floor(ctx.sampleRate * 0.012);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2800;
    bp.Q.value = 1.3;
    const ng = ctx.createGain();
    ng.gain.value = 0.3;
    noise.connect(bp).connect(ng).connect(master);
    noise.start(t);
    // Bip: mi6, limpio, con un poco de eco
    const bip = ctx.createOscillator();
    bip.type = "sine";
    bip.frequency.value = 1318.5;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0, t + 0.07);
    bg.gain.linearRampToValueAtTime(0.055, t + 0.08);
    bg.gain.setValueAtTime(0.055, t + 0.15);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    bip.connect(bg);
    bg.connect(master);
    bg.connect(reverb);
    bip.start(t + 0.07);
    bip.stop(t + 0.26);
  }

  // "Ding" de ascensor al llegar a la planta: una campana suave y limpia, con eco
  function ding() {
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.11;
    out.connect(master);
    out.connect(reverb);
    for (const [ratio, peak, decay] of [
      [1, 1, 1.6],
      [2, 0.16, 0.6],
      [3.01, 0.05, 0.3],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 987.77 * ratio; // si5
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(env).connect(out);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
  }

  return {
    get on() {
      return on;
    },
    toggle() {
      if (!ctx) build();
      on = !on;
      if (on) ctx.resume();
      master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.02);
      if (on) hello();
      return on;
    },
    // level: 0 (calle) … 1 (corona); solo suena al entrar en la luz
    hover(entering, level) {
      if (on && entering) drop(level);
    },
    ding() {
      if (on) ding();
    },
    press() {
      if (on) press();
    },
    mode(night) {
      if (on) modeChange(night);
    },
  };
})();
