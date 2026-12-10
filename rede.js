/* ==========================================================
   rede.js · fundo do muro
   - rede de estrelas e pontinhos (violeta/ciano/lilás) que foge do cursor
   - tocar no muro: pixa uma tag (ERIK, WPN, ♛, ✦) e solta estrelas que entram na rede
   - arrastar com mouse: spray livre
   - as marcas ficam presas na página (rolam junto) até recarregar; no máximo 30
   ========================================================== */
(() => {
  "use strict";
  const cv = document.getElementById("fundo");
  if (!cv || !cv.getContext) return;
  const x = cv.getContext("2d");
  const VIO = "#9b5cff", CIA = "#34e1ff", LIL = "#ffb8f6", MAG = "#ff2bd6";
  const CORES = [VIO, CIA, LIL, VIO];
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(pointer: coarse)").matches;
  const MAX_PONTOS = toque ? 80 : 140, MAX_MARCAS = toque ? 12 : 30;
  // onde tocar NÃO pixa: tudo que é conteúdo ou controle
  const NAO_PIXA = "a,button,input,label,textarea,select,p,h1,h2,h3,h4,li,kbd,.lambe,.card,.pedra,.escudo,.arsenal,.perk-painel,.chips,.stat,.rede,.abas,.modal,.menu9,.topo,.cracha2d,.c3-alca,#abertura,.acoes";

  let W = 0, H = 0, dpr = 1, grad = null, P = [];
  const voando = [], marcas = [];
  let mouse = { x: -999, y: -999 }, t = 0;

  function tamanho() {
    const novoW = innerWidth, novoH = innerHeight;
    if (novoW === W && novoH === H) return;      // barra do celular mexendo sem mudar nada: não recria o canvas
    // fundo decorativo: densidade baixa basta (linhas finas atrás do conteúdo)
    dpr = Math.min(devicePixelRatio || 1, toque ? 1 : 1.25);
    cv.width = novoW * dpr; cv.height = novoH * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    grad = x.createLinearGradient(0, 0, novoW, novoH);
    grad.addColorStop(0, VIO); grad.addColorStop(1, CIA);
    // só recria os pontos quando a largura muda (no celular a barra do navegador mexe na altura)
    if (novoW !== W) {
      const n = Math.round(Math.max(18, Math.min(70, (novoW * novoH) / 16000)));
      P = Array.from({ length: n }, () => ponto(Math.random() * novoW, Math.random() * novoH, Math.random() < .25));
    }
    W = novoW; H = novoH;
  }
  const ponto = (px, py, e) => ({ x: px, y: py, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45, e, r: 1 + Math.random() * 1.8, f: Math.random() * 6 });

  function estrela(c, px, py, r) {
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
    c.closePath(); c.fill();
  }
  function spray(c, px, py, raio, cor, dens) {
    c.fillStyle = cor;
    for (let i = 0; i < dens; i++) {
      const a = Math.random() * 6.283, r = raio * Math.sqrt(Math.random());
      c.globalAlpha = .08 + Math.random() * .3;
      c.fillRect(px + Math.cos(a) * r, py + Math.sin(a) * r, 1.4, 1.4);
    }
    c.globalAlpha = 1;
  }
  // cada marca é um pedacinho de canvas com posição na PÁGINA (não na tela)
  function novaMarca(lado) {
    const c = document.createElement("canvas");
    c.width = lado * dpr; c.height = lado * dpr;
    const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, g, lado };
  }
  function guarda(m, pageX, pageY) {
    marcas.push({ c: m.c, x: pageX - m.lado / 2, y: pageY - m.lado / 2, lado: m.lado });
    if (marcas.length > MAX_MARCAS) marcas.shift();
  }

  function tag(cx, cy) {
    // segredo #7: 1 em 6 sai o kanji 滅, vermelho e brilhando
    const metsu = Math.random() < 1 / 6;
    const opc = ["ERIK", "WPN", "♛", "✦"], txt = metsu ? "滅" : opc[(Math.random() * opc.length) | 0];
    const cor = metsu ? "#ff3b2f" : [VIO, CIA, LIL, MAG][(Math.random() * 4) | 0];
    const tam = metsu ? 92 : txt.length < 3 ? 58 : 44, lado = 260;
    const m = novaMarca(lado), g = m.g;
    g.translate(lado / 2, lado / 2); g.rotate((Math.random() - .5) * .5);
    g.font = metsu ? `${tam}px 'Yuji Syuku', serif` : `${tam}px 'Sedgwick Ave Display', cursive`;
    if (metsu) window.P?.achou("metsu");
    g.textAlign = "center"; g.textBaseline = "middle";
    // névoa do spray em volta
    g.shadowColor = cor; g.shadowBlur = 16; g.fillStyle = cor; g.globalAlpha = .55; g.fillText(txt, 0, 0);
    g.shadowBlur = 0; g.globalAlpha = 1;
    g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = "#000"; g.strokeText(txt, 0, 0); g.fillText(txt, 0, 0);
    // respingos parados em volta (sem escorrer)
    const w = g.measureText(txt).width;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * 6.283, d = (w * .55 + 14) + Math.random() * 40;
      const sx = lado / 2 + Math.cos(a) * d, sy = lado / 2 + Math.sin(a) * d * .7;
      g.fillStyle = cor; g.beginPath(); g.arc(sx, sy, 1.2 + Math.random() * 2.6, 0, 6.283); g.fill();
    }
    guarda(m, cx + scrollX, cy + scrollY);
  }
  function explode(cx, cy) {
    if (parado) { for (let i = 0; i < 6; i++) P.push(ponto(cx + (Math.random() - .5) * 80, cy + (Math.random() - .5) * 80, true)); corta(); return; }
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * 6.283, v = 2 + Math.random() * 7;
      voando.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, cor: CORES[i % 4] });
    }
  }
  const corta = () => { while (P.length > MAX_PONTOS) P.splice(18, 1); };

  /* ----- spray livre arrastando (mouse/caneta) */
  let pintando = null;
  function pinta(cx, cy) {
    const p = pintando;
    const px = cx + scrollX - p.ox, py = cy + scrollY - p.oy;
    if (px < 10 || py < 10 || px > p.m.lado - 10 || py > p.m.lado - 10) {   // saiu do pedaço: guarda e começa outro
      guarda(p.m, p.ox + p.m.lado / 2, p.oy + p.m.lado / 2);
      inicia(cx, cy, p.cor); return;
    }
    const passos = Math.max(1, Math.hypot(px - p.ux, py - p.uy) / 3);
    for (let i = 0; i < passos; i++) spray(p.m.g, p.ux + (px - p.ux) * i / passos, p.uy + (py - p.uy) * i / passos, 9, p.cor, 16);
    p.ux = px; p.uy = py;
  }
  function inicia(cx, cy, cor) {
    const lado = 420, m = novaMarca(lado);
    pintando = { m, cor, ox: cx + scrollX - lado / 2, oy: cy + scrollY - lado / 2, ux: lado / 2, uy: lado / 2 };
  }
  function termina() {
    if (!pintando) return;
    guarda(pintando.m, pintando.ox + pintando.m.lado / 2, pintando.oy + pintando.m.lado / 2);
    pintando = null;
  }

  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (pintando && e.buttons) pinta(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || document.body.classList.contains("carregando") || document.body.classList.contains("travado")) return;
    if (e.target.closest && e.target.closest(NAO_PIXA)) return;
    tag(e.clientX, e.clientY);
    explode(e.clientX, e.clientY);
    if (e.pointerType !== "touch") {
      e.preventDefault();                       // não selecionar texto enquanto pinta
      inicia(e.clientX, e.clientY, [VIO, CIA, LIL][(Math.random() * 3) | 0]);
    }
  });
  addEventListener("pointerup", termina);
  addEventListener("pointercancel", termina);
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  addEventListener("resize", tamanho);
  tamanho();

  const ALC = 110, ALC2 = ALC * ALC, FAIXAS = [.12, .25, .4];
  const faixas = FAIXAS.map(() => new Path2D());
  let quadro = 0, pedido = false;
  function desenha() {
    t += .033;
    x.clearRect(0, 0, W, H);
    // 1) marcas da página (só as que estão na tela)
    for (const m of marcas) {
      const sx = m.x - scrollX, sy = m.y - scrollY;
      if (sy > H || sy + m.lado < 0) continue;
      x.drawImage(m.c, sx, sy, m.lado, m.lado);
    }
    if (pintando) x.drawImage(pintando.m.c, pintando.ox - scrollX, pintando.oy - scrollY, pintando.m.lado, pintando.m.lado);
    // 2) pontos andando e fugindo do cursor
    const temMouse = mouse.x > -999;
    for (const p of P) {
      if (!parado) { p.x += p.vx * 2; p.y += p.vy * 2; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      if (!temMouse) continue;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400 && d2 > 0) { const dd = Math.sqrt(d2); p.x += dx / dd * 4.4; p.y += dy / dd * 4.4; }
    }
    // 3) estrelas voando do toque; quando param, entram na rede
    for (let i = voando.length - 1; i >= 0; i--) {
      const s = voando[i];
      s.x += s.vx * 2; s.y += s.vy * 2; s.vx *= .865; s.vy *= .865;
      if (s.vx * s.vx + s.vy * s.vy < .0625) { voando.splice(i, 1); P.push(ponto(s.x, s.y, true)); corta(); continue; }
      x.fillStyle = s.cor; estrela(x, s.x, s.y, 7);
    }
    // 4) linhas: agrupadas em 3 faixas de transparência = 3 traços por quadro em vez de centenas
    for (let k = 0; k < faixas.length; k++) faixas[k] = new Path2D();
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], dx = a.x - b.x, dy = a.y - b.y;
        if (dx > ALC || dx < -ALC || dy > ALC || dy < -ALC) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= ALC2) continue;
        const f = d2 < ALC2 * .2 ? 2 : d2 < ALC2 * .55 ? 1 : 0;
        faixas[f].moveTo(a.x, a.y); faixas[f].lineTo(b.x, b.y);
      }
    }
    x.strokeStyle = grad; x.lineWidth = 1.2;
    for (let k = 0; k < faixas.length; k++) { x.globalAlpha = FAIXAS[k]; x.stroke(faixas[k]); }
    x.globalAlpha = 1;
    // 5) pontos e estrelas
    P.forEach((p, i) => {
      x.fillStyle = CORES[i % 4];
      if (p.e) estrela(x, p.x, p.y, 5 + (parado ? 0 : Math.sin(t * 2 + p.f) * 2));
      else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
    });
  }
  if (parado) {
    // sem movimento: nada anda sozinho, só redesenha quando a página muda
    const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; desenha(); }); } };
    ["scroll", "resize", "pointerdown", "pointermove"].forEach((ev) => addEventListener(ev, pede, { passive: true }));
    pede();
  } else {
    (function anima() {
      // 30 quadros por segundo bastam para o fundo; pausa com modal aberto ou durante a abertura
      // também fica parado enquanto a abertura cobre a tela (ninguém vê o fundo)
      const cl = document.body.classList;
      if (++quadro % 2 === 0 && !cl.contains("travado") && !cl.contains("carregando") && !document.hidden) desenha();
      requestAnimationFrame(anima);
    })();
  }
})();
