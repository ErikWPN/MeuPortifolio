/* =====================================================================
   PARTÍCULAS DO AMBIENTE: cada mundo tem as suas, desenhadas em pixel num canvas fixo
   - superfície: faíscas de neon subindo e piscando
   - terra:      pétalas de sakura caindo e balançando
   - cavernas:   chamas de espírito azuis subindo em onda
   - bunker:     esporos tóxicos boiando e cinza caindo
   - abismo:     brasas subindo rápido e tremeluzindo
   O mundo que está no meio da tela manda: ao trocar, as partículas velhas somem e as novas nascem.
   Rolar a página empurra as partículas (as mais "perto" andam mais), dando profundidade.
   Não roda com "reduzir movimento" nem com a aba escondida.
   ===================================================================== */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tela = document.getElementById("particulas");
  if (!tela) return;
  const g = tela.getContext("2d");
  const mundos = [...document.querySelectorAll(".bioma")];
  let W = 0, H = 0, PX = 2;
  function mede() {
    W = tela.width = innerWidth; H = tela.height = innerHeight;
    PX = W < 760 ? 3 : 5;                                    // tamanho do "pixel" da partícula
  }
  mede(); addEventListener("resize", mede);

  const acaso = (a, b) => a + Math.random() * (b - a);
  const escolhe = (l) => l[Math.floor(Math.random() * l.length)];

  // cada tipo: quantas, de onde nascem e como andam (vx, vy em px/s), cores e o desenho
  const TIPOS = {
    superficie: {
      n: 45, cores: ["#9b5cff", "#34e1ff", "#ff3df2", "#c9a6ff"], luz: true,
      nasce: (p) => { p.x = acaso(0, W); p.y = acaso(H * .2, H + 10); p.vx = acaso(-6, 6); p.vy = acaso(-26, -10); p.vida = acaso(3, 7); p.t = 1 + Math.random(); },
      anda: (p, t) => { p.a = .55 + .45 * Math.sin(t * 6 * p.t + p.f); },
      pinta: (p, s) => g.fillRect(p.x, p.y, s, s),
    },
    terra: {
      n: 34, cores: ["#ffb7d0", "#ff9ec4", "#ffd3e2", "#f58fb4"],
      nasce: (p) => { p.x = acaso(-40, W); p.y = acaso(-60, -10); p.vx = acaso(14, 34); p.vy = acaso(24, 44); p.vida = 99; p.giro = acaso(0, 6); },
      anda: (p, t, dt) => { p.x += Math.sin(t * 1.4 + p.f) * 18 * dt; p.giro += dt * 2.5; p.a = .9; },
      // pétala: 2x1 pixels que "vira" (fica 1x1 quando está de lado)
      pinta: (p, s) => { const lado = Math.abs(Math.sin(p.giro)) > .35; g.fillRect(p.x, p.y, lado ? s * 2 : s, s); if (lado) { g.globalAlpha *= .6; g.fillRect(p.x + s * .5, p.y - s * .5, s, s * .5); } },
    },
    cavernas: {
      n: 30, cores: ["#6fd3ff", "#b6f0ff", "#8affd2", "#3aa0ff"], luz: true,
      nasce: (p) => { p.x = acaso(0, W); p.y = acaso(H * .4, H + 20); p.vx = 0; p.vy = acaso(-22, -9); p.vida = acaso(5, 9); },
      anda: (p, t, dt) => { p.x += Math.sin(t * 1.6 + p.f) * 22 * dt; p.a = .35 + .4 * Math.sin(t * 2 + p.f) ** 2; },
      // chama: miolo claro + halo de 4 pixels
      pinta: (p, s) => { g.fillRect(p.x, p.y, s, s * 2); g.globalAlpha *= .4; g.fillRect(p.x - s, p.y + s * .5, s * 3, s); g.fillRect(p.x, p.y - s, s, s); },
    },
    bunker: {
      n: 38, cores: ["#7dff3a", "#b8ff7a", "#4fd11a", "#9aa08a", "#6f7466"],
      nasce: (p) => {
        p.x = acaso(0, W); p.y = acaso(-20, H); p.cinza = p.cor > 2;
        p.vx = acaso(-5, 5); p.vy = p.cinza ? acaso(10, 22) : acaso(-6, 6); p.vida = acaso(5, 10);
      },
      anda: (p, t, dt) => { if (!p.cinza) { p.x += Math.sin(t * .9 + p.f) * 10 * dt; p.y += Math.cos(t * .7 + p.f) * 8 * dt; } p.a = p.cinza ? .45 : .5 + .35 * Math.sin(t * 3 + p.f); },
      pinta: (p, s) => { g.fillRect(p.x, p.y, s, s); if (!p.cinza) { g.globalAlpha *= .35; g.fillRect(p.x - s, p.y, s * 3, s); g.fillRect(p.x, p.y - s, s, s * 3); } },
      luzSe: (p) => !p.cinza,
    },
    abismo: {
      n: 46, cores: ["#ff5a1f", "#ffd27a", "#ff7a2a", "#ff3a12"], luz: true,
      nasce: (p) => { p.x = acaso(0, W); p.y = acaso(H * .5, H + 20); p.vx = acaso(-10, 10); p.vy = acaso(-70, -32); p.vida = acaso(2, 4.5); },
      anda: (p, t, dt) => { p.vx += acaso(-60, 60) * dt; p.vx *= .97; p.a = Math.random() < .08 ? .3 : .95; },
      pinta: (p, s) => g.fillRect(p.x, p.y, s, s),
    },
  };

  /* ---------------------------------------------- qual mundo está no meio da tela */
  let atual = "superficie";
  function qualMundo() {
    const meio = H / 2;
    for (const m of mundos) { const r = m.getBoundingClientRect(); if (r.top <= meio && r.bottom > meio) return m.dataset.bioma; }
    return atual;
  }

  /* ---------------------------------------------- partículas */
  const ps = [];
  // espalha: logo que o mundo troca, as primeiras nascem pela tela toda (senão a tela ficaria vazia
  // até as pétalas caírem lá de cima)
  function nova(tipo, espalha) {
    const T = TIPOS[tipo], p = { tipo, f: acaso(0, 6.3), idade: 0, a: 0, fora: false, fundo: acaso(.3, 1) };
    p.cor = Math.floor(Math.random() * T.cores.length);
    T.nasce(p);
    if (espalha) p.y = acaso(0, H);
    return p;
  }
  function quantas(tipo) { return Math.round(TIPOS[tipo].n * (W < 760 ? .7 : 1.3)); }

  /* ---------------------------------------------- o que é importante fica na frente: a partícula que passa
     atrás de um título, texto, cartão ou botão some de leve e volta do outro lado */
  const IMPORTANTE = [".lambe", ".acoes", ".cracha2d", ".cracha3d", ".vista-txt > *", ".nav", "header", ".prof",
    ".secao h2", ".secao h3", ".secao p", ".secao li", ".aba", ".missao", ".pedra", ".escudo", ".passo", ".hanko",
    ".citacao-enso", "#cards > *", "footer"].join(",");
  let alvos = [], caixas = [];
  const relista = () => { alvos = [...document.querySelectorAll(IMPORTANTE)]; };
  relista(); setInterval(() => rodando && relista(), 1500);
  function mediCaixas() {
    caixas.length = 0;
    for (const el of alvos) {
      const c = el.getBoundingClientRect();
      if (c.bottom > -10 && c.top < H + 10 && c.width > 0) caixas.push(c);
    }
  }
  const atras = (x, y) => { for (const c of caixas) if (x > c.left - 10 && x < c.right + 10 && y > c.top - 10 && y < c.bottom + 10) return true; return false; };

  let ultimoY = scrollY, rodando = false, antes = 0;
  function quadro(agora) {
    if (!rodando) return;
    const dt = Math.min(.05, (agora - antes) / 1000 || .016), t = agora / 1000; antes = agora;
    atual = qualMundo();
    // rolar empurra as partículas: as do fundo andam menos que as da frente
    const dy = scrollY - ultimoY; ultimoY = scrollY;
    const vivos = ps.filter((p) => p.tipo === atual && !p.fora).length;
    for (let k = vivos; k < quantas(atual) && k < vivos + 3; k++) ps.push(nova(atual, vivos < quantas(atual) * .6));   // nascem aos poucos
    g.clearRect(0, 0, W, H);
    mediCaixas();
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i], T = TIPOS[p.tipo];
      if (p.tipo !== atual) p.fora = true;
      p.idade += dt;
      p.x += p.vx * dt; p.y += p.vy * dt - dy * p.fundo * .35;
      T.anda(p, t, dt);
      // entra devagar, sai devagar (ao fim da vida ou quando o mundo mudou)
      const entra = Math.min(1, p.idade / .8);
      p.some = p.fora || p.idade > p.vida ? Math.max(0, (p.some ?? 1) - dt * 1.5) : 1;
      const longe = p.y < -40 || p.y > H + 60 || p.x < -60 || p.x > W + 60;
      if (p.some <= 0 || longe) { ps.splice(i, 1); continue; }
      g.globalCompositeOperation = (T.luzSe ? T.luzSe(p) : T.luz) ? "lighter" : "source-over";
      p.vela = (p.vela ?? 1) + ((atras(p.x, p.y) ? .05 : 1) - (p.vela ?? 1)) * Math.min(1, dt * 10);
      g.globalAlpha = Math.min(1, p.a * entra * p.some * p.vela * (.6 + .5 * p.fundo));
      g.fillStyle = T.cores[p.cor];
      T.pinta(p, Math.round(PX * (p.fundo > .7 ? 1.5 : 1)));
    }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    requestAnimationFrame(quadro);
  }
  function liga() { if (rodando || document.hidden) return; rodando = true; antes = performance.now(); ultimoY = scrollY; requestAnimationFrame(quadro); }
  function desliga() { rodando = false; }
  document.addEventListener("visibilitychange", () => (document.hidden ? desliga() : liga()));
  // começa depois da abertura, sem disputar o primeiro desenho da página
  const comeca = () => (document.body.classList.contains("carregando") ? setTimeout(comeca, 400) : liga());
  addEventListener("load", () => setTimeout(comeca, 300));
})();
