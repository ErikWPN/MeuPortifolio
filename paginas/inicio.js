/* Início 鬼: herói, crachá, frases digitadas, abertura (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, dorme, toast, vcard, abreQR, abreTerminal, vigia, ve, poucoMovimento, veioDoNFC } = P;

  const curto = D.nomeCurto || D.nome;
  $("#nome").textContent = curto;
  $("#c2-nome").textContent = curto;
  $("#c2-cargo").textContent = D.cargo;
  // foto do crachá (campo foto em dados.js)
  if (D.foto) { const f = new Image(); f.onload = () => { $("#c2-foto").innerHTML = ""; $("#c2-foto").appendChild(f); }; f.alt = ""; f.src = D.foto; }
  $("#local").textContent = [D.curso, D.faculdade, D.cidade].filter(Boolean).join(" · ");

  // frases digitadas
  async function digitaFrases() {
    const el = $("#frase");
    const hero = el.closest("section") || document.body;
    if (!hero.id) hero.id = "inicio";
    vigia.observe(hero);
    for (let i = 0; ; i = (i + 1) % D.frases.length) {
      while (!ve(hero.id)) await dorme(500);     // fora da tela: espera sem mexer no texto
      const f = D.frases[i];
      for (let c = 1; c <= f.length; c++) { el.textContent = f.slice(0, c); await dorme(55); }
      await dorme(1800);
      for (let c = f.length; c >= 0; c--) { el.textContent = f.slice(0, c); await dorme(25); }
      await dorme(300);
    }
  }

  // a abertura (abertura.js) roda sozinha; aqui só dizemos quando e o que fazer no fim
  window.aoFimDaAbertura = () => {
    document.body.classList.remove("carregando");
    sessionStorage.setItem("introVista", "1");
    if (veioDoNFC) toast("conectado via NFC");
  };
  // abertura da lua: 1x por visita (na aba), e sempre para quem encostou o crachá NFC (?nfc=1) ou pediu
  // (comando intro / toque longo no logo). Quem já viu, chegou com #mundo no link ou pediu menos movimento
  // ganha a entrada rápida em CSS.
  const pediu = sessionStorage.getItem("querIntro") === "1";
  sessionStorage.removeItem("querIntro");
  const primeiraVez = !sessionStorage.getItem("introVista") && !location.hash && scrollY < 10;
  const abre = !poucoMovimento && (veioDoNFC || pediu || primeiraVez);
  window.deveAbrir = () => abre;
  if (!abre) {
    document.body.classList.remove("carregando");
    if (!poucoMovimento) {
      document.body.classList.add("entrada");
      setTimeout(() => document.body.classList.remove("entrada"), 1600);
    }
  }
  digitaFrases();

  /* ----- segredo #1: ficar ~8 s sem mexer em nada faz subir o ゴゴゴ */
  let parado = 0;
  const mexeu = () => { parado = 0; };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"].forEach((ev) => addEventListener(ev, mexeu, { passive: true }));
  const relogio = setInterval(() => {
    const ocupado = document.hidden || document.body.classList.contains("carregando") || document.body.classList.contains("travado");
    parado = ocupado ? 0 : parado + 1;
    if (parado < 8) return;
    clearInterval(relogio);
    ["esq", "dir"].forEach((lado) => {
      const g = new Image();
      g.src = "arte/v5/gogogo.webp"; g.alt = ""; g.className = `gogogo ${lado}`;
      document.body.appendChild(g);
      setTimeout(() => g.remove(), 4800);
    });
    setTimeout(() => P.achou("gogogo"), 1200);
  }, 1000);

  /* ----- segredo #2: virar o crachá 3 vezes seguidas (o 3D avisa; no 2D vale tocar 3×) */
  let viradas = [];
  const virou = () => {
    const agora = Date.now();
    viradas = [...viradas.filter((t) => agora - t < 2500), agora];
    if (viradas.length >= 3) { viradas = []; document.dispatchEvent(new Event("cracha-mascara")); }
  };
  document.addEventListener("cracha-virou", virou);
  $("#cracha2d")?.addEventListener("click", () => { if (!window.cracha3dVem) virou(); });
  document.addEventListener("cracha-mascara", () => {
    // só troca o cartão 2D se a imagem do Erik já estiver em arte/
    const m = new Image();
    m.onload = () => $("#cracha2d")?.classList.add("mascara");
    m.src = "arte/mascara.webp";
    P.achou("mascara");
  });

  $("#btn-contato").addEventListener("click", vcard);
  $("#btn-qr").addEventListener("click", abreQR);
  $("#btn-term").addEventListener("click", abreTerminal);
})();
