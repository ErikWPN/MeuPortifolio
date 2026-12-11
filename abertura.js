/* ==========================================================
   abertura.js · entrada da lua vermelha (GSAP 3.13)
   1) a tela abre colada na lua vermelha do fundo (a própria cena do início, ampliada)
   2) エリック pintado a pincel, traço a traço, em cima da lua
   3) o zoom volta de uma vez, clarão, e a cena do início aparece montada
   4) por fim o crachá cai
   Toca 1x por visita (e sempre pelo NFC, comando intro ou toque longo no logo).
   Pular, clicar ou qualquer tecla termina na hora. Sem GSAP: vai direto para o site.
   ========================================================== */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const ov = $("#abertura"), nome = $("#ab-nome"), clarao = $("#ab-clarao");
  const B = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  const carrega = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });

  // onde a lua está na imagem do fundo (superficie-1-fundo.webp, 1376×768): centro e diâmetro em fração da largura/altura
  const LUA = { x: 265 / 1376, y: 304 / 768, d: 236 / 1376 };   // medido pela borda do círculo

  // pinceladas de cada letra, na ordem de escrita, numa caixa 100×100 (a máscara só revela a letra por onde o pincel passa)
  const TRACOS = [
    ["M20 24 H80", "M50 24 V80", "M10 80 H90"],                                   // エ
    ["M30 16 V60", "M70 10 V58 Q68 84 38 96"],                                    // リ
    ["M33 46 L40 62", "M53 40 L60 56", "M82 38 Q76 80 38 94"],                    // ッ
    ["M46 10 Q36 40 12 58", "M38 28 H80 Q74 72 32 96"],                           // ク
  ];
  const NS = "http://www.w3.org/2000/svg";

  let tl = null, rodando = false, gsapPronto = null, camadas = null;
  // peças da cena do início que entram uma de cada vez depois do clarão (na ordem)
  const PECAS = [".topo", "#superficie .muro-oni", "#hero-lambe", "#hero-acoes > *", "#sol-oni", "#lateral", "#superficie .desce", ".prof", ".menu9", "#disco"];
  const pecas = () => PECAS.flatMap((s) => [...document.querySelectorAll(s)]);
  const soltaCracha = () => { if (window.crachaSolto) return; window.crachaSolto = true; document.dispatchEvent(new Event("cracha-cai")); };

  function mostraSite() {
    document.body.classList.remove("montando", "carregando");
    if (camadas) { camadas.style.transform = ""; camadas.style.opacity = ""; camadas.style.transformOrigin = ""; }
  }

  function termina() {
    if (!rodando) return;
    if (tl) { tl.kill(); tl = null; }
    rodando = false;
    removeEventListener("keydown", pula, true);
    ov.removeEventListener("pointerdown", pula);
    ov.classList.add("fora");
    mostraSite();
    if (window.gsap) {
      gsap.set([nome, clarao, "#cracha2d"], { clearProps: "all" });
      const p = pecas(); gsap.killTweensOf(p); gsap.set(p, { clearProps: "transform,opacity,visibility" });
    }
    window.aoFimDaAbertura && window.aoFimDaAbertura();
    soltaCracha();
  }
  const pula = (e) => { if (e.type === "keydown" && (e.ctrlKey || e.metaKey || e.altKey)) return; termina(); };

  function preparaGSAP() {
    if (!gsapPronto) gsapPronto = window.gsap ? Promise.resolve() : carrega(B + "gsap.min.js");
    return gsapPronto;
  }

  // a imagem da lua precisa estar pronta antes de ampliar (ela vem com prioridade baixa)
  function luaPronta() {
    const img = $("#superficie .camada.c1 img");
    if (!img) return Promise.reject(new Error("sem a lua"));
    img.loading = "eager"; img.fetchPriority = "high";
    return (img.complete ? Promise.resolve() : new Promise((ok, erro) => { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", erro, { once: true }); }))
      .then(() => img.decode?.().catch(() => 0)).then(() => img);
  }

  // monta o エリック: uma letra por linha, cada uma revelada pelas próprias pinceladas
  function montaNome() {
    const letras = [..."エリック"];
    let svg = `<svg viewBox="0 0 100 ${letras.length * 100}" aria-hidden="true"><defs>`;
    letras.forEach((_, i) => {
      svg += `<mask id="ab-m${i}" maskUnits="userSpaceOnUse" x="0" y="${i * 100}" width="100" height="100"><g transform="translate(0 ${i * 100})" fill="none" stroke="#fff" stroke-width="27" stroke-linecap="round" stroke-linejoin="round">`;
      TRACOS[i].forEach((d) => { svg += `<path class="ab-traco" d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`; });
      svg += `</g></mask>`;
    });
    svg += `</defs>`;
    letras.forEach((l, i) => {
      const peq = l === "ッ";   // o tsu pequeno fica menor e mais baixo, como na escrita
      svg += `<text mask="url(#ab-m${i})" x="50" y="${i * 100 + (peq ? 84 : 86)}" font-size="${peq ? 74 : 92}" text-anchor="middle">${l}</text>`;
    });
    nome.innerHTML = svg + `</svg>`;
    return [...nome.querySelectorAll(".ab-traco")];
  }

  function anima(img) {
    camadas = $("#superficie > .camadas");
    // zoom com origem no canto: leva o centro da lua para o meio da tela, com a lua ocupando ~90% do lado menor
    const c = camadas.getBoundingClientRect(), r = img.getBoundingClientRect();
    const W = c.width, H = c.height;   // a caixa do cenário é a tela (innerWidth engana no celular)
    const lx = r.left - c.left + LUA.x * r.width, ly = r.top - c.top + LUA.y * r.height;
    const s = Math.max(2.2, (Math.min(W, H) * .9) / (LUA.d * r.width));
    // sem passar da borda da imagem do fundo (senão aparece a faixa vazia do lado). No celular a lua fica fora
    // da parte visível do cenário: durante a abertura as camadas não cortam (.montando), então dá para chegar nela
    const ix = r.left - c.left, iy = r.top - c.top;
    const prende = (v, k, ini, tam, tela) => Math.min(-k * ini, Math.max(tela - k * (ini + tam), v));
    const zoom = (k) => ({ x: prende(W / 2 - lx * k, k, ix, r.width, W), y: prende(H / 2 - ly * k, k, iy, r.height, H), scale: k });
    camadas.style.transformOrigin = "0 0";

    const tracos = montaNome();
    const passo = .14;
    gsap.set(camadas, { ...zoom(s), opacity: 0 });
    // o nome fica preso no centro da lua (que nem sempre chega ao meio da tela: o zoom não passa da borda da imagem)
    // e do tamanho dela, para as quatro letras caberem dentro do círculo
    // a cada quadro ele lê onde o cenário está, então acompanha o zoom (ida e volta) como se estivesse pintado na lua
    const q = Math.min(.78, (H * .88) / (s * LUA.d * r.width));
    // (mede a imagem de verdade a cada quadro: o parallax pode mexer nas camadas depois da primeira medida)
    const grudaNome = () => {
      const i = img.getBoundingClientRect();
      const h = LUA.d * i.width * q, w = h / 4;   // posição por conta, sem transform: nada para o navegador centralizar duas vezes
      nome.style.left = i.left + LUA.x * i.width - w / 2 + "px"; nome.style.top = i.top + LUA.y * i.height - h / 2 + "px";
      nome.style.height = h + "px"; nome.style.width = w + "px";
    };
    nome.style.transform = "none";
    gsap.set(nome, { opacity: 1 });
    gsap.set(clarao, { opacity: 0 });

    tl = gsap.timeline({ onUpdate: grudaNome });
    grudaNome();
    // 1) a lua aparece já de perto, respirando devagar
    tl.to(camadas, { opacity: 1, duration: .35, ease: "power1.out" }, 0);
    // 2) エリック a pincel, traço a traço (com uma pausinha entre as letras)
    let t = .3;
    TRACOS.forEach((letra) => {
      letra.forEach(() => { tl.to(tracos.shift(), { attr: { "stroke-dashoffset": 0 }, duration: passo + .04, ease: "power2.inOut" }, t); t += passo; });
      t += .06;
    });
    // 3) o zoom volta com tudo, o nome vai junto, grudado na lua
    // pausa dramática: o nome pronto, tudo quase parado por 2 s, e só então o zoom volta
    const volta = t + 2;
    tl.to(camadas, { ...zoom(s * 1.08), duration: volta, ease: "power1.out" }, 0);
    tl.to(camadas, { x: 0, y: 0, scale: 1, duration: .35, ease: "expo.in" }, volta);
    tl.to(nome, { opacity: 0, duration: .12, ease: "none" }, volta + .3);   // some no clarão, junto com a lua
    // clarão: no pico a cena do início já está montada embaixo dele
    tl.to(clarao, { opacity: 1, duration: .07, ease: "none" }, volta + .28);
    // a cena aparece vazia (só o cenário) e as peças entram uma de cada vez
    const monta = volta + .35;
    tl.add(() => { mostraSite(); window.scrollTo(0, 0); gsap.set(pecas(), { autoAlpha: 0 }); }, monta);
    tl.to(clarao, { opacity: 0, duration: .55, ease: "power2.out" }, volta + .38);
    const $$ = (s) => [...document.querySelectorAll(s)];
    let m = monta + .25;
    const entra = (alvos, de, dur = .5, passo = .22, stagger = 0) => {
      tl.fromTo(alvos, { autoAlpha: 0, ...de }, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: dur, ease: de.ease || "power3.out", stagger, immediateRender: false }, m);
      m += passo;
    };
    entra($$(".topo"), { y: -40 });
    entra($$("#superficie .muro-oni"), { scale: .7 }, .7, .15);
    entra($$("#hero-lambe"), { scale: .6, rotation: -8, ease: "back.out(2.2)" }, .55, .35);
    entra($$("#hero-acoes > *"), { y: 26 }, .4, .45, .09);
    entra($$("#sol-oni"), { y: 30, scale: .8, ease: "back.out(1.8)" }, .55, .25);
    entra($$("#lateral"), { y: -30 }, .5, .2);
    entra([...$$("#superficie .desce"), ...$$(".prof"), ...$$(".menu9"), ...$$("#disco")], { y: 20 }, .4, .3, .07);
    // 4) por fim o crachá cai
    const cai = m + .1;
    if (window.cracha3dVem) { tl.add(soltaCracha, cai); tl.add(termina, cai + .5); }
    else {
      const cracha = $("#cracha2d");
      tl.fromTo(cracha, { y: -360 }, { y: 0, duration: .9, ease: "bounce.out" }, cai);
      tl.to(cracha, { keyframes: { rotation: [0, 9, -6, 4, -2, 1, 0] }, duration: 2.2, ease: "sine.out" }, cai + .6);
      tl.add(termina, cai + 2.8);
    }
  }

  function roda(denovo) {
    if (rodando) return;
    rodando = true;
    ov.classList.remove("fora");
    document.body.classList.add("carregando", "montando");
    if (denovo) scrollTo(0, 0);
    addEventListener("keydown", pula, true);
    ov.addEventListener("pointerdown", pula);
    Promise.all([preparaGSAP(), luaPronta(), document.fonts.load("92px 'Yuji Syuku'", "エリック")])
      .then(([, img]) => { if (rodando) anima(img); })
      .catch((e) => { console.warn("abertura pulada:", e && e.message || e); termina(); });
  }

  $("#ab-pular").addEventListener("click", (e) => { e.stopPropagation(); termina(); });
  window.Abertura = { roda };

  if (window.deveAbrir && window.deveAbrir()) roda(false);
  else { ov.classList.add("fora"); soltaCracha(); }
})();
