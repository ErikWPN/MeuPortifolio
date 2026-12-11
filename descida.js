/* ==========================================================
   descida.js · v4 "Descida" (página única: rolar = cavar)
   - Lenis (scroll suave) dirigido pelo ticker do GSAP + ScrollTrigger
   - parallax das 3 camadas de pixel art de cada mundo
   - títulos que se desembaralham (ScrambleText) ao chegar no mundo
   - estratos de terra entre os mundos (pintados em canvas, sem download)
   - medidor de profundidade (Terraria) e marcação do mundo atual
   - o sol do segredo #3 acompanha a camada onde ele foi pintado
   Sem GSAP (rede ruim) ou com "reduzir movimento": tudo aparece parado e funciona igual.
   ========================================================== */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const B = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  const LENIS = "https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js";
  const carrega = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });

  const biomas = $$(".bioma");
  const ids = biomas.map((b) => b.id);
  const links = $$('a[data-bioma]');

  /* ===================================================== MUNDO ATUAL + PROFUNDIDADE */
  const profM = $("#prof-m"), barra = $("#prof-barra");
  let atual = "", lenis = null;
  const topoDe = (el) => el.getBoundingClientRect().top + scrollY;
  let topos = [];
  const mede = () => { topos = biomas.map((b) => ({ id: b.id, y: topoDe(b), m: +b.dataset.prof || 0 })); };
  function profundidade(y) {
    const fim = document.documentElement.scrollHeight - innerHeight;
    // entre o topo de um mundo e o do próximo, a profundidade anda em linha reta
    for (let i = topos.length - 1; i >= 0; i--) {
      if (y >= topos[i].y - 1) {
        const prox = topos[i + 1] || { y: Math.max(fim, topos[i].y + 1), m: topos[i].m + 200 };
        const t = Math.min(1, (y - topos[i].y) / Math.max(1, prox.y - topos[i].y));
        return topos[i].m + t * (prox.m - topos[i].m);
      }
    }
    return 0;
  }
  function atualizaHud() {
    const y = scrollY, meio = y + innerHeight * .42;
    const m = Math.round(profundidade(y));
    profM.textContent = `${m} m`;
    const fim = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    barra.style.height = `${Math.min(100, (y / fim) * 100)}%`;
    let id = ids[0];
    for (const t of topos) if (meio >= t.y) id = t.id;
    if (id !== atual) {
      atual = id;
      links.forEach((a) => { const sim = a.dataset.bioma === id; a.classList.toggle("ativo", sim); if (sim) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      document.body.dataset.bioma = id;
      document.dispatchEvent(new CustomEvent("bioma", { detail: id }));
    }
  }
  let hudPedido = false;
  const pedeHud = () => { if (!hudPedido) { hudPedido = true; requestAnimationFrame(() => { hudPedido = false; atualizaHud(); }); } };
  addEventListener("scroll", pedeHud, { passive: true });
  addEventListener("resize", () => { mede(); pedeHud(); });

  /* ===================================================== MUNDOS MONTADOS DEPOIS DA PRIMEIRA TELA
     o conteúdo de sobre/projetos/skills/certificados (os módulos do v3) é montado logo depois que a
     superfície aparece: no primeiro tempo ocioso, no primeiro gesto, ou na hora se o link já aponta
     para um mundo. A primeira pintura fica só com a rua e o herói. */
  const MODULOS = ["paginas/sobre.js", "paginas/projetos.js", "paginas/skills.js", "paginas/certificados.js"];
  let montou = null;
  function montaMundos() {
    if (montou) return montou;
    montou = MODULOS.reduce((p, src) => p.then(() => carrega(src).catch((e) => console.warn("mundo não montou:", src, e?.type || e))), Promise.resolve())
      .then(() => { montou.feito = true; window.P?.observaRevela?.(); mede(); atualizaHud(); posicionaSol(); window.ScrollTrigger?.refresh(); document.dispatchEvent(new Event("mundos-montados")); });
    return montou;
  }
  if (location.hash.length > 1 || scrollY > 10) montaMundos();
  else {
    const cedo = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"];
    const vai = () => { cedo.forEach((ev) => removeEventListener(ev, vai, true)); montaMundos(); };
    cedo.forEach((ev) => addEventListener(ev, vai, { capture: true, passive: true, once: true }));
    addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(vai, { timeout: 1500 }) : setTimeout(vai, 300)), { once: true });
  }

  /* ===================================================== CENÁRIOS SOB DEMANDA
     as camadas dos mundos de baixo só descem quando faltam ~1,5 tela para chegar nelas
     (o "loading=lazy" do navegador baixaria quase tudo logo de cara no celular) */
  const poe = (img) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } };
  const poeEm = (el) => el.querySelectorAll("img[data-src]").forEach(poe);
  if ("IntersectionObserver" in window) {
    const ioImg = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { poeEm(e.target); ioImg.unobserve(e.target); }
    }), { rootMargin: "150% 0px" });
    biomas.forEach((b) => b.querySelector("img[data-src]") && ioImg.observe(b));
  } else poeEm(document);
  // chegou num mundo por pulo (menu, medidor, link com #): o cenário dele desce na hora
  document.addEventListener("bioma", (e) => poeEm(document.getElementById(e.detail) || document));

  /* ===================================================== ESTRATOS: terra em pixel, mais funda a cada passagem */
  const PALETA = {
    superficie: { terra: ["#2b1b3a", "#3a2550", "#24162f"], veio: ["#9b5cff", "#34e1ff"], topo: "#1a1024" },
    terra:      { terra: ["#6b4a2e", "#7d5836", "#5a3d25"], veio: ["#e8322b", "#d9b36a"], topo: "#c9b48f" },
    cavernas:   { terra: ["#18263f", "#22344f", "#101a2c"], veio: ["#6fd3ff", "#b6f0ff"], topo: "#0b1020" },
    bunker:     { terra: ["#3a3d33", "#2c2f27", "#464a3d"], veio: ["#7dff3a", "#ffd23a"], topo: "#0d0f0a" },
    abismo:     { terra: ["#2a0d08", "#3b120a", "#1a0805"], veio: ["#ff5a1f", "#ffd27a"], topo: "#120604" },
  };
  // aleatório com semente: o mesmo estrato sai igual a cada desenho
  const semente = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
  const mistura = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), C = p(b); return `rgb(${A.map((v, i) => Math.round(v + (C[i] - v) * t)).join(",")})`; };
  function pintaEstrato(el, n) {
    const cv = $("canvas", el), CEL = innerWidth < 700 ? 7 : 9;
    const W = Math.ceil(el.clientWidth / CEL), H = Math.ceil(el.clientHeight / CEL);
    if (cv.width === W && cv.height === H) return;
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), de = PALETA[el.dataset.de], para = PALETA[el.dataset.para], r = semente(1234 + n * 977);
    for (let y = 0; y < H; y++) {
      const t = y / (H - 1);
      for (let x = 0; x < W; x++) {
        // bandas onduladas (camadas sedimentares) + ruído de bloco
        const onda = Math.sin(x * .08 + n) * 2 + Math.sin(x * .021 + n * 3) * 4;
        const banda = Math.floor((y + onda) / 6) % 3;
        const pal = r() < t * 1.15 ? para : de;
        g.fillStyle = pal.terra[(banda + (r() < .12 ? 1 : 0)) % 3];
        g.fillRect(x, y, 1, 1);
      }
    }
    // topo: a "grama"/chão do mundo de cima, com borda irregular
    for (let x = 0; x < W; x++) { const h = 2 + Math.floor(r() * 3); g.fillStyle = de.topo; g.fillRect(x, 0, 1, h); }
    // fundo: o chão do mundo de baixo surgindo
    for (let x = 0; x < W; x++) { const h = 1 + Math.floor(r() * 3); g.fillStyle = para.topo; g.fillRect(x, H - h, 1, h); }
    // minérios e veios que brilham (cores dos dois mundos)
    const nMin = Math.round(W * H / 260);
    for (let k = 0; k < nMin; k++) {
      const x = Math.floor(r() * W), y = 4 + Math.floor(r() * (H - 8)), pal = r() < y / H ? para : de;
      g.fillStyle = pal.veio[k % 2];
      g.fillRect(x, y, 1, 1); if (r() < .6) g.fillRect(x + 1, y, 1, 1); if (r() < .5) g.fillRect(x, y + 1, 1, 1);
    }
    // pedras maiores e escuras
    for (let k = 0; k < nMin / 2; k++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * H), w = 2 + Math.floor(r() * 4), h = 1 + Math.floor(r() * 3);
      g.fillStyle = mistura(de.topo.length === 7 ? de.topo : "#000000", "#000000", .4); g.globalAlpha = .55; g.fillRect(x, y, w, h); g.globalAlpha = 1;
    }
    // raízes descendo do mundo de cima
    for (let k = 0; k < W / 14; k++) {
      let x = Math.floor(r() * W), y = 2; const comp = 6 + Math.floor(r() * H * .35);
      g.fillStyle = mistura(de.terra[0], "#000000", .45);
      for (let s = 0; s < comp; s++) { g.fillRect(x, y, 1, 1); y++; if (r() < .3) x += r() < .5 ? -1 : 1; }
    }
  }
  const estratos = $$(".estrato");
  const pintaTodos = () => estratos.forEach(pintaEstrato);
  // só pinta quando chegar perto (o primeiro desenho custa alguns ms)
  const quieto = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 60));
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); quieto(() => pintaEstrato(e.target, estratos.indexOf(e.target))); } }), { rootMargin: "60% 0px" });
  estratos.forEach((e) => io.observe(e));
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => estratos.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * 3) pintaEstrato(e, i); }), 200); });

  /* ===================================================== SOL DO ENSŌ: anda com a camada de fundo da terra */
  const sol = $("#sol-sobre"), c1Terra = $("#terra .camada.c1"), vistaTerra = $("#terra .vista");
  function posicionaSol() {
    if (!sol || !c1Terra) return;
    const r = c1Terra.getBoundingClientRect(), v = vistaTerra.getBoundingClientRect();
    sol.style.left = `${r.left - v.left + r.width * .503}px`;
    sol.style.top = `${r.top - v.top + r.height * .343}px`;
    sol.style.width = `${r.width * .2}px`;
  }
  posicionaSol();
  addEventListener("resize", posicionaSol);
  $("#terra .camada.c1 img")?.addEventListener("load", posicionaSol);

  /* ===================================================== NAVEGAÇÃO (usada pelo comum.js: menu 9 pontos, cd, nav) */
  function vai(alvo) {
    const el = typeof alvo === "string" ? document.getElementById(alvo.replace(/^#/, "")) : alvo;
    if (!el) return;
    if (!montou?.feito) { montaMundos().then(() => vai(el)); return; }
    poeEm(el);
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: parado ? "auto" : "smooth" });
    history.replaceState(null, "", `#${el.id}`);
  }
  // âncoras internas: o Lenis faz o caminho suave (sem ele, o navegador)
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault(); vai(id);
  });
  window.Descida = { vai, get bioma() { return atual; } };

  mede(); atualizaHud();
  addEventListener("load", () => { mede(); atualizaHud(); posicionaSol(); });
  // conteúdo muda de altura (abas, painel de skill, citação): remede
  let ro; new ResizeObserver(() => { clearTimeout(ro); ro = setTimeout(() => { mede(); atualizaHud(); window.ScrollTrigger?.refresh(); posicionaSol(); }, 150); }).observe($("main"));

  // o # mudou sem recarregar (link de fora da página, voltar do navegador): desce até lá
  addEventListener("hashchange", () => { const id = location.hash.slice(1); if (id && document.getElementById(id)) vai(id); });
  // chegou com #mundo no link: vai direto (sem animação), depois que os mundos de cima ganharam altura
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    const alvo = document.getElementById(location.hash.slice(1));
    alvo.scrollIntoView();
    montaMundos().then(() => requestAnimationFrame(() => alvo.scrollIntoView()));
  }

  if (parado) return;

  /* ===================================================== MOVIMENTO (GSAP + ScrollTrigger + ScrambleText + Lenis) */
  // leveza: o motor de animação só desce quando a pessoa mexe (rolar, tocar, tecla) ou chega já no meio
  // da página; parada no topo, a primeira tela não paga nada (o LCP fica só com as imagens)
  const primeiroGesto = () => new Promise((ok) => {
    if (scrollY > 10 || location.hash.length > 1) return ok();
    const evs = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"];
    const vai = () => { evs.forEach((ev) => removeEventListener(ev, vai, true)); ok(); };
    evs.forEach((ev) => addEventListener(ev, vai, { capture: true, passive: true }));
  });
  const tudo = primeiroGesto().then(() => (window.gsap ? 0 : carrega(B + "gsap.min.js")));
  tudo.then(() => Promise.all([
    window.ScrollTrigger ? 0 : carrega(B + "ScrollTrigger.min.js"),
    window.ScrambleTextPlugin ? 0 : carrega(B + "ScrambleTextPlugin.min.js"),
    window.Lenis ? 0 : carrega(LENIS),
  ])).then(anima).catch((e) => console.warn("descida sem animação:", e?.message || e));

  function anima() {
    const gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST, window.ScrambleTextPlugin);

    // Lenis: o mesmo relógio do GSAP, para o scroll suave e o ScrollTrigger andarem juntos
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", ST.update);
    lenis.on("scroll", pedeHud);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // modal aberto ou abertura rodando: a página não rola por baixo
    const trava = () => { const c = document.body.classList; (c.contains("travado") || c.contains("carregando")) ? lenis.stop() : lenis.start(); };
    new MutationObserver(trava).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    trava();

    // centraliza as camadas por xPercent (o GSAP converteria o "translate: -50%" do CSS em pixels fixos)
    gsap.set(".camada", { translate: "none", xPercent: -50, x: 0 });

    // parallax: o fundo quase parado, o meio no ritmo, a frente passando rápido
    biomas.forEach((b) => {
      const alvo = $(".vista", b) || b, ehTopo = b.id === "superficie";
      const pos = { trigger: alvo, start: ehTopo ? "top top" : "top bottom", end: "bottom top", scrub: true };
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pos });
      tl.fromTo($(".c1", b), { yPercent: ehTopo ? 0 : -14 }, { yPercent: 22, scale: 1.06 }, 0)
        .fromTo($(".c2", b), { yPercent: ehTopo ? 0 : 6 }, { yPercent: ehTopo ? 18 : -6 }, 0)
        .fromTo($(".c3", b), { yPercent: ehTopo ? 0 : 22 }, { yPercent: ehTopo ? 34 : -26 }, 0);
      if (b.id === "terra") tl.eventCallback("onUpdate", posicionaSol);
      // kanji gigante: sobe devagar e gira um pouco
      const k = $(".vista .kanji", b);
      if (k) gsap.fromTo(k, { yPercent: -40, rotate: -4 }, { yPercent: -60, rotate: 4, ease: "none", scrollTrigger: { trigger: alvo, start: "top bottom", end: "bottom top", scrub: 1.2 } });
    });

    // superfície: o herói se afasta enquanto você desce (a rua "abre")
    gsap.to("#superficie .hero", { yPercent: -12, opacity: .15, ease: "none", scrollTrigger: { trigger: "#superficie", start: "top top", end: "bottom top", scrub: 1 } });

    // cada mundo: o título se desembaralha em kanji e katakana, o resto do texto sobe
    const GLIFOS = "鬼道魂技証裏アイウエオカキクケコサシスセソタチツテト";
    $$(".vista").forEach((v) => {
      const tit = $(".tit", v), resto = $$(".vista-txt > :not(.tit)", v);
      const final = tit.textContent;
      gsap.set(resto, { y: 30, opacity: 0 });
      ST.create({
        trigger: v, start: "top 62%", once: true,
        onEnter: () => {
          gsap.to(tit, { duration: 1.4, scrambleText: { text: final, chars: GLIFOS, speed: .5, revealDelay: .25, newClass: "", oldClass: "embaralha" } });
          gsap.to(resto, { y: 0, opacity: 1, duration: .9, stagger: .12, ease: "power3.out", delay: .2 });
        },
      });
    });

    // estratos: o kanji do próximo mundo sobe e o chão "afunda" um pouco
    estratos.forEach((e) => {
      gsap.fromTo($("span", e), { yPercent: 60, opacity: 0 }, { yPercent: -60, opacity: 1, ease: "none", scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo($("canvas", e), { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // cartões e blocos de conteúdo entram em sequência (sem mexer no que o comum.js já revela)
    ST.batch(".missao, .pedra, .passo, .escudo, .hanko", {
      start: "top 88%", once: true,
      onEnter: (els) => gsap.from(els, { y: 26, opacity: 0, duration: .7, stagger: .06, ease: "power3.out", overwrite: true }),
    });

    addEventListener("load", () => ST.refresh());
    ST.refresh();
    document.dispatchEvent(new Event("descida-pronta"));
  }
})();
