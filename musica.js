/* ==========================================================
   musica.js · trilha de fundo (carregado só quando a pessoa liga o som)
   - sem arquivo: um lo-fi composto aqui mesmo com Web Audio, na escala japonesa in
     (piano elétrico, baixo, bateria, koto e chiado de vinil). Original, sem direitos de terceiros.
   - com dados.musica = "arte/meu-beat.mp3": toca o arquivo do Erik em loop
   - entre páginas: guarda ligado/desligado e o compasso em sessionStorage e continua na próxima
   ========================================================== */
(() => {
  "use strict";
  if (window.Musica) return;
  const D = window.PORTFOLIO || {};
  const arquivo = /^arte\/[\w./-]+\.(mp3|ogg|opus|m4a)$/i.test(D.musica || "") ? D.musica : "";

  let ctx = null, mestre = null, ruido = null, timer = 0, passo = +sessionStorage.getItem("musica-passo") || 0, proximo = 0, ligado = false;
  let audio = null;

  /* ----- harmonia: escala in (in-sen) em ré: ré, mi♭, sol, lá, dó */
  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const IN = [62, 63, 67, 69, 72, 74, 75, 79, 81, 84];
  // 4 compassos, acordes com 7ª e 9ª (graves e abertos)
  const ACORDES = [
    [50, 57, 60, 64, 65],     // Rém9 sem 3ª maior: ré lá dó mi fá
    [46, 53, 57, 60, 62],     // Si♭maj9
    [43, 50, 53, 57, 58],     // Solm9
    [45, 52, 55, 60, 63],     // Lá sus com mi♭ (tensão da escala in)
  ];
  const BPM = 76, SEMI = 60 / BPM / 4;                     // duração de uma semicolcheia
  const BUMBO = [0, 7, 10], CAIXA = [4, 12], CHIMBAL = [0, 2, 4, 6, 8, 10, 12, 14];
  // melodia do koto: fixa por compasso para soar como música, não como sorteio
  const KOTO = [
    { 2: 6, 6: 5, 11: 3 }, { 0: 4, 3: 5, 8: 7, 14: 6 },
    { 2: 5, 7: 3, 10: 2 }, { 0: 1, 4: 2, 6: 3, 12: 0 },
  ];

  function liga() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain(); mestre.gain.value = 0;
    const quente = ctx.createBiquadFilter(); quente.type = "lowpass"; quente.frequency.value = 3800;
    mestre.connect(quente).connect(ctx.destination);
    // 1 s de ruído branco, reaproveitado por caixa, chimbal e vinil
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const env = (g, t, a, v, dec) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dec); };
  function osc(tipo, f, t, dur, vol, destino = mestre, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f; o.detune.value = detune;
    env(g, t, .01, vol, dur);
    o.connect(g).connect(destino); o.start(t); o.stop(t + dur + .05);
    return o;
  }
  function chiado(t, dur, vol, tipo, freq, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    env(g, t, .002, vol, dur);
    s.connect(f).connect(g).connect(mestre); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  function bumbo(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    env(g, t, .003, .9, .32);
    o.connect(g).connect(mestre); o.start(t); o.stop(t + .4);
  }

  function toca16(n, t) {
    const s = n % 16, compasso = Math.floor(n / 16) % 4;
    const swing = s % 2 ? SEMI * .18 : 0;            // atraso leve nas semicolcheias pares: balanço do lo-fi
    t += swing;
    if (BUMBO.includes(s)) bumbo(t);
    if (CAIXA.includes(s)) { chiado(t, .18, .32, "bandpass", 1900, .8); osc("triangle", 190, t, .08, .12); }
    if (CHIMBAL.includes(s)) chiado(t, .05, s % 4 ? .05 : .09, "highpass", 7500);
    if (s === 0 || s === 10) {                       // piano elétrico: acorde que respira
      const dur = s === 0 ? SEMI * 10 : SEMI * 6;
      ACORDES[compasso].slice(1).forEach((m, i) => { osc("sine", hz(m + 12), t + i * .012, dur, .06); osc("triangle", hz(m + 12), t + i * .012, dur * .6, .025, mestre, 7); });
    }
    if (s === 0 || s === 8) osc("sine", hz(ACORDES[compasso][0] - 12), t, SEMI * 7, .32);   // baixo
    const k = KOTO[compasso][s];
    if (k != null) { osc("triangle", hz(IN[k]), t, .9, .11); osc("sine", hz(IN[k] + 12), t, .25, .03); }   // koto
    if (Math.random() < .35) chiado(t + Math.random() * SEMI, .012, .05, "highpass", 3000);              // estalo do vinil
  }

  function agenda() {
    while (proximo < ctx.currentTime + .15) {
      toca16(passo, proximo);
      passo++; proximo += SEMI;
    }
    // guarda no início de cada compasso, para a próxima página continuar daqui
    sessionStorage.setItem("musica-passo", String(passo - (passo % 16)));
  }

  async function toca() {
    sessionStorage.setItem("musica", "on");
    ligado = true;
    if (arquivo) {
      if (!audio) { audio = new Audio(arquivo); audio.loop = true; audio.volume = .5; audio.currentTime = +sessionStorage.getItem("musica-tempo") || 0; addEventListener("pagehide", () => sessionStorage.setItem("musica-tempo", String(audio.currentTime))); }
      try { await audio.play(); } catch { ligado = false; }
      avisa(); return ligado;
    }
    if (!ctx) liga();
    if (ctx.state !== "running") { try { await ctx.resume(); } catch { /* espera um toque */ } }
    if (ctx.state !== "running") { ligado = false; avisa(); return false; }
    passo -= passo % 16;                                // sempre recomeça no início de um compasso
    proximo = ctx.currentTime + .05;
    mestre.gain.cancelScheduledValues(ctx.currentTime);
    mestre.gain.setValueAtTime(mestre.gain.value, ctx.currentTime);
    mestre.gain.linearRampToValueAtTime(.42, ctx.currentTime + 1.2);
    clearInterval(timer); timer = setInterval(agenda, 25); agenda();
    avisa(); return true;
  }
  function para(escolha = true) {
    if (escolha) sessionStorage.setItem("musica", "off");
    ligado = false;
    if (audio) audio.pause();
    if (ctx) {
      mestre.gain.cancelScheduledValues(ctx.currentTime);
      mestre.gain.setValueAtTime(mestre.gain.value, ctx.currentTime);
      mestre.gain.linearRampToValueAtTime(0, ctx.currentTime + .4);
      setTimeout(() => { if (!ligado) clearInterval(timer); }, 450);
    }
    avisa();
  }
  // segredo #5: arpejo curtinho (só toca se o som estiver ligado)
  function jingle() {
    if (!ligado || !ctx) return;
    const t = ctx.currentTime + .05;
    [74, 79, 81, 84, 86].forEach((m, i) => osc("square", hz(m), t + i * .09, .22, .05));
    osc("triangle", hz(91), t + .45, .8, .08);
  }
  const avisa = () => document.dispatchEvent(new CustomEvent("musica", { detail: ligado }));

  // aba escondida: pausa (economiza bateria); voltou: continua se a pessoa não desligou
  document.addEventListener("visibilitychange", () => {
    if (arquivo || !ctx) return;
    if (document.hidden && ligado) { clearInterval(timer); ctx.suspend(); }
    else if (!document.hidden && ligado) ctx.resume().then(() => { proximo = ctx.currentTime + .05; clearInterval(timer); timer = setInterval(agenda, 25); });
  });

  window.Musica = { toca, para, jingle, get tocando() { return ligado; } };
})();
