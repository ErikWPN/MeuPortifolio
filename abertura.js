/* ==========================================================
   abertura.js · o pixador pintando a tela (GSAP 3.13, grátis com plugins)
   1) pinceladas violeta cobrem a tela, lata passando
   2) ERIK escrito em passadas, com profundidade 3D e respingos parados longe da arte
   3) 2 s depois o WPN (Theory) entra por cima a −24°, tremidinha, respingos ciano e coroa
   4) tudo derrete e o site se monta (menu, arco, ERIK WPN, lambe, botões, crachá caindo)
   Se o GSAP não carregar, pula direto para o site.
   ========================================================== */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);
  const ov = $("#abertura"), capa = $("#ab-capa");
  const B = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  const carrega = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });

  let tl = null, rodando = false, gsapPronto = null;
  const soltaCracha = () => { if (window.crachaSolto) return; window.crachaSolto = true; document.dispatchEvent(new Event("cracha-cai")); };
  const pecasSite = () => [".topo", "#arco", "#lateral", "#hero-lambe", "#cracha2d", ".desce"].map((s) => $(s)).filter(Boolean);

  function termina() {
    if (tl) { tl.kill(); tl = null; }
    rodando = false;
    ov.classList.add("fora");
    document.body.classList.remove("montando");
    if (window.gsap) gsap.set([...pecasSite(), ...document.querySelectorAll("#hero-acoes > *"), "#arco-p"], { clearProps: "all" });
    window.aoFimDaAbertura && window.aoFimDaAbertura();
    soltaCracha();
  }

  function preparaGSAP() {
    // a Descida (v4) pode já ter carregado o GSAP: não baixa de novo
    if (!gsapPronto) gsapPronto = (window.gsap ? Promise.resolve() : carrega(B + "gsap.min.js"))
      .then(() => Promise.all([window.DrawSVGPlugin ? 0 : carrega(B + "DrawSVGPlugin.min.js"), window.MotionPathPlugin ? 0 : carrega(B + "MotionPathPlugin.min.js")]))
      .then(() => { gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin); });
    return gsapPronto;
  }

  // caixa de visão: no celular em pé mostra só o miolo da arte e estica pra cima e pra baixo
  function caixa() {
    const asp = innerWidth / innerHeight;
    if (asp >= 800 / 460) return { x: 0, y: 0, w: 800, h: 460, ret: "xMidYMid slice" };
    const w = asp < 1 ? 560 : 800, x = (800 - w) / 2, h = w / asp;
    return { x, y: 230 - h / 2, w, h, ret: "xMidYMid meet" };
  }

  // passadas de spray: sobe e desce andando para a direita
  function zigue(bb, passo) {
    let d = `M${bb.x - 10} ${bb.y + bb.height}`, xx = bb.x - 10, cima = true;
    while (xx < bb.x + bb.width + 10) { xx += passo; d += ` Q${xx - passo / 2} ${cima ? bb.y - 30 : bb.y + bb.height + 30} ${xx} ${cima ? bb.y : bb.y + bb.height}`; cima = !cima; }
    return d;
  }

  function montaSVG(vb) {
    // névoa do spray é o filtro mais caro: no celular fica só o traço
    const toque = matchMedia("(pointer: coarse)").matches;
    const nevoa = toque ? "" : ' filter="url(#ab-borrifo)"';
    // leveza: filtros só onde o quadro não muda a cada instante; no celular, borda lisa na revelação e no derretimento
    const asperoMasc = toque ? "" : ' filter="url(#ab-aspero)"';
    const liquido = toque ? "" : ' filter="url(#ab-liquido)"';
    // pinceladas cobrindo toda a caixa visível
    let pin = "";
    for (let y = vb.y - 60, i = 0; y < vb.y + vb.h + 160; y += 220, i++) {
      const ida = i % 2 === 0;
      pin += `<path d="M${ida ? vb.x - 140 : vb.x + vb.w + 140} ${y} L${ida ? vb.x + vb.w + 140 : vb.x - 140} ${y + (ida ? -40 : 40)}" stroke-width="300"/>`;
    }
    capa.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    capa.setAttribute("preserveAspectRatio", vb.ret);
    capa.innerHTML = `
    <defs>
      <filter id="ab-aspero" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="ab-borrifo" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="2" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.4" result="pontos"/>
        <feComposite in="b" in2="pontos" operator="in" result="nevoa"/>
        <feMerge><feMergeNode in="nevoa"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="ab-liquido" x="-10%" y="-10%" width="120%" height="140%">
        <feGaussianBlur stdDeviation="6" result="b"/>
        <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/>
      </filter>
      <mask id="ab-derrete" maskUnits="userSpaceOnUse" x="${vb.x - 50}" y="${vb.y - 50}" width="${vb.w + 100}" height="${vb.h + 100}">
        <g${liquido} id="ab-colunas"></g>
      </mask>
      <mask id="ab-mERIK" maskUnits="userSpaceOnUse" x="${vb.x}" y="${vb.y}" width="${vb.w}" height="${vb.h}"><path id="ab-sERIK" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"${asperoMasc}/></mask>
      <mask id="ab-mWPN" maskUnits="userSpaceOnUse" x="${vb.x}" y="${vb.y}" width="${vb.w}" height="${vb.h}"><path id="ab-sWPN" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"${asperoMasc}/></mask>
    </defs>
    <g id="ab-tudo">
      <g id="ab-pinceladas" fill="none" stroke="#9b5cff" stroke-linecap="round">${pin}</g>
      <g${nevoa}>
        <g mask="url(#ab-mERIK)"><g id="ab-fundoERIK"></g><text id="ab-tERIK" x="400" y="250" text-anchor="middle" font-family="Sedgwick Ave Display" font-size="170" fill="#f4e6ff" stroke="#000" stroke-width="10" paint-order="stroke" transform="rotate(-4 400 230)">ERIK</text></g>
        <g mask="url(#ab-mWPN)"><g id="ab-fundoWPN"></g><path id="ab-tWPN" d="${window.WPN ? WPN.d : ""}" fill="#34e1ff" stroke="#000" stroke-width="10" paint-order="stroke" stroke-linejoin="round"/></g>
      </g>
      <path id="ab-coroa" d="M392 132 l14 -46 l22 30 l18 -40 l18 40 l22 -30 l14 46 z" fill="none" stroke="#34e1ff" stroke-width="9" stroke-linejoin="round" transform="translate(-40 -6) rotate(-18 446 110)"/>
      <g id="ab-pingos"></g>
    </g>
    <g id="ab-lata">
      <g transform="rotate(22)">
        <rect x="-16" y="-6" width="32" height="64" rx="7" fill="#f4e6ff" stroke="#000" stroke-width="3.5"/>
        <rect x="-16" y="14" width="32" height="20" fill="#9b5cff" stroke="#000" stroke-width="3.5"/>
        <path d="M-8 -6 q8 -10 16 0" fill="#d8ccff" stroke="#000" stroke-width="3.5"/>
        <rect x="-4" y="-18" width="8" height="9" rx="2" fill="#000"/>
        <rect x="-11" y="0" width="5" height="50" rx="2.5" fill="#fff" opacity=".7"/>
      </g>
    </g>`;
  }

  // caixa de um elemento já com a rotação aplicada, em coordenadas do SVG
  function caixaGirada(el) {
    const bb = el.getBBox(), m = capa.getScreenCTM().inverse().multiply(el.getScreenCTM());
    const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]
      .map(([px, py]) => ({ x: m.a * px + m.c * py + m.e, y: m.b * px + m.d * py + m.f }));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }

  // respingos: voam do centro da palavra e param LONGE da arte
  function respingos(el, cor, n, vb) {
    const pg = $("#ab-pingos"), c = caixaGirada(el), arr = [];
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, dist = 1.15 + Math.random() * .9;
      const x = Math.max(vb.x + 20, Math.min(vb.x + vb.w - 20, cx + Math.cos(ang) * (c.w * .5 + 40) * dist));
      const y = Math.max(vb.y + 20, Math.min(vb.y + vb.h - 20, cy + Math.sin(ang) * (c.h * .5 + 30) * dist));
      const r = 4 + Math.random() * 9, g = document.createElementNS(NS, "g"), pts = [], nP = 9;
      for (let k = 0; k < nP; k++) { const a = k / nP * Math.PI * 2, rr = r * (.75 + Math.random() * .55); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let k = 1; k <= nP; k++) { const p = pts[k % nP], q = pts[k - 1]; d += ` Q${(q[0] + p[0]) * .62} ${(q[1] + p[1]) * .62} ${p[0]} ${p[1]}`; }
      const blob = document.createElementNS(NS, "path"); blob.setAttribute("d", d + "Z"); blob.setAttribute("fill", cor); g.appendChild(blob);
      const sat = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < sat; k++) {
        const a = Math.random() * Math.PI * 2, dd = r * (1.5 + Math.random() * 1.6), ci = document.createElementNS(NS, "circle");
        ci.setAttribute("cx", Math.cos(a) * dd); ci.setAttribute("cy", Math.sin(a) * dd); ci.setAttribute("r", .8 + Math.random() * r * .28); ci.setAttribute("fill", cor); g.appendChild(ci);
      }
      pg.appendChild(g); arr.push({ g, x, y, cx, cy });
    }
    return arr;
  }

  function anima() {
    const vb = caixa();
    montaSVG(vb);
    // WPN centralizado exatamente em cima do ERIK (medido depois de desenhado)
    if (window.WPN) {
      const e = caixaGirada($("#ab-tERIK"));
      $("#ab-tWPN").setAttribute("transform", `translate(${e.x + e.w / 2} ${e.y + e.h / 2}) rotate(-24) translate(${-WPN.w / 2} ${-WPN.h / 2})`);
    }
    // profundidade 3D: cópias deslocadas por trás de cada palavra
    ["ERIK", "WPN"].forEach((n) => {
      const t = $("#ab-t" + n), f = $("#ab-fundo" + n);
      for (let i = 3; i >= 1; i--) {
        const c = t.cloneNode(true); c.removeAttribute("id");
        c.setAttribute("fill", i > 2 ? "#000" : "#2b1257");
        c.setAttribute("transform", `translate(${i * 4.8} ${i * 4.8}) ` + (t.getAttribute("transform") || ""));
        f.appendChild(c);
      }
    });
    const prep = (tid, sid, larg) => {
      const t = $(tid), s = $(sid);
      s.setAttribute("d", zigue(t.getBBox(), larg * .55)); s.setAttribute("stroke-width", larg);
      s.setAttribute("transform", t.getAttribute("transform")); return s;
    };
    const sE = prep("#ab-tERIK", "#ab-sERIK", 58), sW = prep("#ab-tWPN", "#ab-sWPN", 66);
    const col = $("#ab-colunas"), cols = [];
    for (let xx = vb.x - 20; xx < vb.x + vb.w + 20; xx += 52) {
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("x", xx); r.setAttribute("y", vb.y - 40); r.setAttribute("width", 62); r.setAttribute("height", vb.h + 100); r.setAttribute("fill", "#fff");
      col.appendChild(r); cols.push(r);
    }
    const pE = respingos($("#ab-tERIK"), "#f4e6ff", 10, vb), pW = respingos($("#ab-tWPN"), "#34e1ff", 10, vb);

    const [topo, arco, lateral, lambe, cracha, desce] = pecasSite();
    const botoes = document.querySelectorAll("#hero-acoes > *");
    const tem3D = !!window.cracha3dVem;
    gsap.set("#ab-pinceladas path", { drawSVG: "0%" });
    gsap.set([sE, sW, "#ab-coroa"], { drawSVG: "0%" });
    [...pE, ...pW].forEach((o) => gsap.set(o.g, { x: o.cx, y: o.cy, scale: 0 }));
    gsap.set("#ab-lata", { x: vb.x - 120, y: vb.y - 120 });

    const cx = 400, meio = vb.y + vb.h / 2;
    tl = gsap.timeline();
    // 1) pinceladas cobrindo a tela
    tl.to("#ab-pinceladas path", { drawSVG: "100%", duration: .55, ease: "power2.inOut", stagger: .1 }, 0);
    const aspero = (sel) => () => $(sel)?.setAttribute("filter", "url(#ab-aspero)");
    tl.add(aspero("#ab-pinceladas"), "+=0");
    tl.to("#ab-lata", { motionPath: { path: [{ x: cx - 280, y: meio - 190 }, { x: cx + 300, y: meio - 110 }, { x: cx - 200, y: meio + 100 }, { x: cx - 20, y: meio - 70 }], curviness: 1.4 }, duration: .9, ease: "power1.inOut" }, 0);
    // 2) ERIK em passadas, a lata seguindo a ponta
    tl.to(sE, { drawSVG: "100%", duration: 1.5, ease: "sine.inOut" }, .95);
    tl.to("#ab-lata", { motionPath: { path: sE, align: sE, alignOrigin: [.5, .9] }, duration: 1.5, ease: "sine.inOut" }, .95);
    tl.add(() => gsap.to("#ab-lata", { rotation: "+=4", yoyo: true, repeat: 9, duration: .08, ease: "sine.inOut" }), .95);
    pE.forEach((o) => tl.to(o.g, { x: o.x, y: o.y, scale: 1, duration: .22, ease: "power3.out" }, 1.6 + Math.random() * .9));
    // 3) dois segundos depois: WPN por cima
    tl.to("#ab-lata", { x: 250, y: 140, duration: .4, ease: "power2.inOut" }, 3.4);
    tl.to(sW, { drawSVG: "100%", duration: 1.1, ease: "power1.inOut" }, 3.8);
    tl.to("#ab-lata", { motionPath: { path: sW, align: sW, alignOrigin: [.5, .9] }, duration: 1.1, ease: "power1.inOut" }, 3.8);
    tl.fromTo(ov, { x: 0 }, { x: 4, yoyo: true, repeat: 5, duration: .04, ease: "none", clearProps: "x" }, 3.8);
    pW.forEach((o) => tl.to(o.g, { x: o.x, y: o.y, scale: 1, duration: .16, ease: "back.out(3)" }, 4.2 + Math.random() * .9));
    tl.to("#ab-coroa", { drawSVG: "100%", duration: .5, ease: "power2.inOut" }, 4.95);
    tl.add(aspero("#ab-coroa"), 5.45);
    tl.to("#ab-lata", { x: vb.x + vb.w + 120, y: vb.y - 100, rotation: 40, duration: .6, ease: "power2.in" }, 5.0);
    // 4) derrete
    tl.add(() => $("#ab-tudo").setAttribute("mask", "url(#ab-derrete)"), 5.6);
    tl.to(cols, { y: vb.h + 160, duration: () => .9 + Math.random() * .7, ease: "power2.in", stagger: { each: .025, from: "random" } }, 5.6);
    // 5) o site se monta por baixo
    tl.add(() => gsap.set(topo, { visibility: "visible" }), 5.6);
    tl.fromTo(topo, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "power3.out" }, 5.8);
    tl.add(() => gsap.set([arco, lateral, lambe, cracha, desce].filter(Boolean), { visibility: "visible" }), 6.0);
    tl.fromTo("#arco-p", { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: 1.1, ease: "power2.inOut" }, 6.0);
    tl.fromTo(lateral, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: "power3.out" }, 6.2);
    tl.fromTo(lambe, { scale: 1.35, rotation: -12, opacity: 0 }, { scale: 1, rotation: -2, opacity: 1, duration: .55, ease: "back.out(2.6)" }, 6.25);
    tl.fromTo(botoes, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "back.out(2)", stagger: .08 }, 6.55);
    if (tem3D) tl.add(soltaCracha, 6.4);
    else {
      tl.fromTo(cracha, { y: -360 }, { y: 0, duration: .9, ease: "bounce.out" }, 6.4);
      tl.to(cracha, { keyframes: { rotation: [0, 9, -6, 4, -2, 1, 0] }, duration: 2.2, ease: "sine.out" }, 7.0);
    }
    tl.add(() => { ov.classList.add("fora"); document.body.classList.remove("carregando"); }, 7.2);
    tl.add(termina, tem3D ? 7.3 : 9.2);
  }

  function roda(denovo) {
    if (rodando) return;
    rodando = true;
    ov.classList.remove("fora");
    document.body.classList.add("carregando", "montando");
    if (denovo) scrollTo(0, 0);
    preparaGSAP()
      .then(() => document.fonts.load("170px 'Sedgwick Ave Display'"))
      .then(anima)
      .catch((e) => { console.warn("abertura pulada:", e && e.message || e); termina(); });
  }

  $("#ab-pular").addEventListener("click", (e) => { e.stopPropagation(); termina(); });
  window.Abertura = { roda };

  if (window.deveAbrir && window.deveAbrir()) roda(false);
  else { ov.classList.add("fora"); soltaCracha(); }
})();
