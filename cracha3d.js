/* ==========================================================
   cracha3d.js · crachá 3D estilo "lanyard" (Three.js 0.170)
   - fita larga e chata com ERIK WPN impresso, que torce junto com o cartão
   - o cartão cai do alto quando o site se monta e fica balançando
   - arrastar balança (e gira um pouco), tocar vira: frente com foto, verso com QR e contatos
   Se não houver WebGL, o celular for fraco ou a pessoa pedir menos movimento,
   fica o crachá 2D (HTML/CSS) que já está na página.
   ========================================================== */
const D = window.PORTFOLIO;
const caixa = document.getElementById("cracha3d");
const c2d = document.getElementById("cracha2d");
const fraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temWebGL = () => {
  try { const g = document.createElement("canvas").getContext("webgl"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch { return false; }
};

// a abertura avisa quando o crachá deve cair (no mesmo ponto em que o 2D cairia)
const quandoCair = () => new Promise((ok) => window.crachaSolto ? ok() : document.addEventListener("cracha-cai", ok, { once: true }));

// leveza: o 2D faz a queda da abertura/entrada; o 3D (Three.js) só carrega depois que ela acaba
// e o navegador fica ocioso, e entra no lugar do 2D já pendurado (sem nova queda)
const ocioso = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 2500 }) : setTimeout(ok, 1200)));
const fimDaAbertura = () => new Promise((ok) => {
  if (!document.body.classList.contains("carregando")) return ok();
  new MutationObserver((_, mo) => { if (!document.body.classList.contains("carregando")) { mo.disconnect(); ok(); } })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
});
// pelo link normal (sem a abertura completa) o 3D espera o primeiro gesto da pessoa ou 8 s:
// a primeira tela fica leve e o 2D, idêntico, segura o lugar até lá
const primeiroGesto = () => new Promise((ok) => {
  if (window.deveAbrir?.()) return ok();
  const evs = ["pointerdown", "pointermove", "touchstart", "wheel", "scroll", "keydown"];
  const vai = () => { clearTimeout(t); evs.forEach((ev) => removeEventListener(ev, vai, true)); ok(); };
  const t = setTimeout(vai, 8000);
  evs.forEach((ev) => addEventListener(ev, vai, { capture: true, passive: true }));
});
if (caixa && !parado && !fraco) {
  fimDaAbertura().then(primeiroGesto).then(ocioso).then(() => {
    if (!temWebGL()) throw new Error("sem WebGL");
    window.cracha3dVem = true;
    return inicia();
  }).catch((e) => {
    console.warn("crachá 3D indisponível, fica o 2D:", e?.message || e);
    window.cracha3dVem = false;
    c2d.classList.remove("some");
    caixa.classList.remove("pronto");
  });
}

function carregaQR() { return window.carregaQR ? window.carregaQR() : Promise.reject(new Error("sem QR")); }
const carregaImg = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function cantos(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* ----- faces do cartão (canvas 2D, 2x) */
function desenhaFrente(W, H, foto) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  cantos(g, 3, 3, W - 6, H - 6, 28); g.fillStyle = "#9b5cff"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#000"; g.stroke();
  // furo da presilha
  cantos(g, W / 2 - 30, 16, 60, 12, 6); g.fillStyle = "#12001f"; g.fill();
  const fx = 26, fy = 44, fw = W - 52, fh = H * .54;
  g.save(); cantos(g, fx, fy, fw, fh, 18); g.clip();
  if (foto) {
    const esc = Math.max(fw / foto.width, fh / foto.height), iw = foto.width * esc, ih = foto.height * esc;
    g.drawImage(foto, fx + (fw - iw) / 2, fy + (fh - ih) / 2, iw, ih);
  } else {
    g.fillStyle = "#f4e6ff"; g.fillRect(fx, fy, fw, fh);
    g.strokeStyle = "rgba(0,0,0,.13)"; g.lineWidth = 12;
    for (let k = -fh; k < fw + fh; k += 28) { g.beginPath(); g.moveTo(fx + k, fy); g.lineTo(fx + k - fh, fy + fh); g.stroke(); }
    g.fillStyle = "#000"; g.font = "600 24px 'Bricolage Grotesque'"; g.textAlign = "center"; g.fillText("sua foto", fx + fw / 2, fy + fh / 2 + 8);
  }
  g.restore();
  cantos(g, fx, fy, fw, fh, 18); g.lineWidth = 6; g.strokeStyle = "#000"; g.stroke();
  g.textAlign = "left"; g.fillStyle = "#000";
  let tam = 58; g.font = `${tam}px 'Sedgwick Ave Display'`;
  const nome = D.nomeCurto || D.nome;
  while (g.measureText(nome).width > W - 52 && tam > 30) { tam -= 2; g.font = `${tam}px 'Sedgwick Ave Display'`; }
  g.fillText(nome, 26, fy + fh + 66);
  g.font = "600 25px 'Bricolage Grotesque'"; g.fillText(D.cargo, 26, fy + fh + 104);
  if (window.WPN) {
    g.save(); g.translate(W - 112, H - 52); g.rotate(-.21); const e = 104 / WPN.w; g.scale(e, e); g.translate(-WPN.w / 2, -WPN.h / 2);
    const p = new Path2D(WPN.d); g.lineJoin = "round"; g.lineWidth = 16; g.strokeStyle = "#000"; g.stroke(p); g.fillStyle = "#34e1ff"; g.fill(p); g.restore();
  }
  return c;
}
function desenhaVerso(W, H) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  cantos(g, 3, 3, W - 6, H - 6, 28); g.fillStyle = "#f4e6ff"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#000"; g.stroke();
  cantos(g, W / 2 - 30, 16, 60, 12, 6); g.fillStyle = "#12001f"; g.fill();
  g.fillStyle = "#000"; g.textAlign = "center";
  g.font = "52px 'Sedgwick Ave Display'"; g.fillText("me chama", W / 2, 96);
  const url = window.urlSite;                      // calculado uma vez em app.js
  const q = window.qrcode(0, "M"); q.addData(url); q.make();
  const n = q.getModuleCount(), lado = W - 110, cel = lado / n, qx = (W - lado) / 2, qy = 124;
  g.fillStyle = "#fff"; cantos(g, qx - 14, qy - 14, lado + 28, lado + 28, 14); g.fill(); g.lineWidth = 5; g.stroke();
  g.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(qx + k * cel, qy + r * cel, Math.ceil(cel), Math.ceil(cel));
  g.font = "600 22px 'Bricolage Grotesque'";
  [D.contato.email, D.contato.telefone].filter(Boolean).forEach((t, i) => g.fillText(t, W / 2, qy + lado + 64 + i * 32, W - 40));
  g.font = "600 18px 'Bricolage Grotesque'"; g.fillStyle = "#6b3fd1"; g.fillText("toque pra virar", W / 2, H - 28);
  return c;
}
/* ----- textura da fita: preta, bordas violeta, ERIK WPN impresso de lado */
function desenhaFita() {
  const W = 64, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = "#0d0714"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#9b5cff"; g.fillRect(0, 0, 7, H); g.fillRect(W - 7, 0, 7, H);
  g.save(); g.translate(W / 2, 0); g.rotate(Math.PI / 2);
  g.font = "34px 'Sedgwick Ave Display'"; g.textBaseline = "middle";
  const passo = H / 2;
  for (let k = 0; k < 2; k++) {
    g.fillStyle = "#ffb8f6"; g.fillText("ERIK", k * passo + 18, 0);
    g.fillStyle = "#34e1ff"; g.fillText("✦", k * passo + 108, 0);
    g.fillStyle = "#ffb8f6"; g.fillText("WPN", k * passo + 150, 0);
  }
  g.restore();
  return c;
}

async function inicia() {
  const [THREE] = await Promise.all([
    import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"),
    document.fonts.load("58px 'Sedgwick Ave Display'"), document.fonts.load("600 24px 'Bricolage Grotesque'"), carregaQR(),
  ]);
  const foto = await carregaImg(D.foto);

  // tela de alta densidade já é nítida sem antialias; e 1.5x basta para o crachá
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const renderer = new THREE.WebGLRenderer({ antialias: (devicePixelRatio || 1) < 2, alpha: true });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  caixa.appendChild(renderer.domElement);
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 10, 5000);

  let W = 0, H = 0, s = 1, cw = 190, ch = 270, fio = 200, larg = 26;
  const SEG = 14;
  const tx = (px) => px - W / 2, ty = (py) => H / 2 - py;

  // ----- cartão (laterais pretas dão a espessura)
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const preto = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const face = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .5 });
  const cartao = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [preto, preto, preto, preto, face(tex(desenhaFrente(380, 540, foto))), face(tex(desenhaVerso(380, 540)))]);
  cartao.rotation.order = "ZYX";
  // segredo #2: o verso vira a máscara rachada (arte/mascara.webp, arte do Erik)
  document.addEventListener("cracha-mascara", () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 380; c.height = 540; const g = c.getContext("2d");
      cantos(g, 3, 3, 374, 534, 28); g.fillStyle = "#14090f"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#000"; g.stroke();
      g.drawImage(img, 50, 90, 280, 364);
      cartao.material[5].map.dispose();
      cartao.material[5].map = tex(c); cartao.material[5].needsUpdate = true;
      acorda();
    };
    img.src = "arte/mascara.webp";          // imagem do Erik (recortada); se não existir, o verso fica como está
  }, { once: true });
  // presilha de metal: argola + garra
  const metal = new THREE.MeshBasicMaterial({ color: 0xc9c3d6 });
  const garra = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [preto, preto, metal, preto, metal, metal]);
  const argola = new THREE.Mesh(new THREE.TorusGeometry(1, .22, 8, 24), metal);
  cartao.add(garra, argola);
  cartao.visible = false;
  cena.add(cartao);

  // ----- fita: tira chata que segue a corda e torce até o ângulo do cartão
  const N = 32;
  const texFita = tex(desenhaFita()); texFita.wrapT = THREE.RepeatWrapping;
  const fitaGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 2 * 3), uv = new Float32Array(N * 2 * 2), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  fitaGeo.setIndex(idx);
  fitaGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  fitaGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const fita = new THREE.Mesh(fitaGeo, new THREE.MeshBasicMaterial({ map: texFita, side: THREE.DoubleSide }));
  fita.frustumCulled = false; fita.visible = false;
  cena.add(fita);

  // ----- física (verlet): pontos da fita + centro do cartão
  let P = [], C = null, caiu = false, ox = 0, oy = 0;
  function medidas() {
    const r = caixa.getBoundingClientRect(), pr = caixa.parentElement.getBoundingClientRect();
    if (!r.width || !r.height) return;
    ox = r.left - pr.left; oy = r.top - pr.top;     // posição do canvas dentro do pai (para a alça)
    const nW = Math.round(r.width), nH = Math.round(r.height), nS = innerWidth <= 820 ? .78 : 1;
    if (nW === W && nH === H && nS === s) return;   // barra do celular mexendo: nada mudou
    W = nW; H = nH; s = nS;
    cw = 190 * s; ch = 270 * s; fio = 200 * s; larg = 26 * s;
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.position.set(0, 0, (H / 2) / Math.tan(THREE.MathUtils.degToRad(17.5))); cam.updateProjectionMatrix();
    cartao.scale.set(cw, ch, 7 * s);
    garra.scale.set(30 * s / cw, 14 * s / ch, 1.5); garra.position.set(0, .5 + 3 * s / ch, 0);
    argola.scale.set(9 * s / cw, 9 * s / ch, 1 / (7 * s)); argola.position.set(0, .5 + 16 * s / ch, 0);
    const ax = W / 2;
    if (P.length) { const dx = ax - P[0].x; [...P, C].forEach((p) => { p.x += dx; p.px += dx; }); }
  }
  function solta(pendurado = false) {
    medidas();                                    // confere a posição do canvas (fontes/layout já assentaram)
    const ax = W / 2;
    const seg = fio / SEG;
    if (pendurado) {                              // entra no lugar do 2D: fita reta e cartão parado embaixo
      P = Array.from({ length: SEG + 1 }, (_, i) => { const y = -10 * s + i * seg * .97; return { x: ax, y, px: ax, py: y }; });
      const u = P[SEG]; C = { x: ax, y: u.y + ch / 2, px: ax, py: u.y + ch / 2 };
      caiu = true; cartao.visible = fita.visible = true; acorda(); return;
    }
    // fita esticada para cima e um pouco de lado: cai como chicote e balança
    P = Array.from({ length: SEG + 1 }, (_, i) => { const x = ax + i * seg * .35, y = -10 * s - i * seg * .94; return { x, y, px: x, py: y }; });
    const u = P[SEG]; C = { x: u.x + 30 * s, y: u.y - ch / 2, px: u.x + 30 * s, py: u.y - ch / 2 };
    caiu = true; cartao.visible = fita.visible = true; acorda();
  }
  medidas();
  addEventListener("resize", () => { medidas(); acorda(); });

  // ----- interação: "alça" invisível sobre o cartão (o resto da tela continua rolando)
  const alca = document.createElement("button");
  alca.type = "button"; alca.className = "c3-alca";
  alca.setAttribute("aria-label", "Crachá: arraste para balançar, toque ou Enter para virar");
  caixa.parentElement.appendChild(alca);
  let pega = null, alvoGiro = 0, giro = 0, virar = 0, bal = 0, vBal = 0;
  const local = (e) => { const r = caixa.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  alca.addEventListener("pointerdown", (e) => {
    if (!caiu) return;
    acorda();
    const p = local(e);
    pega = { dx: C.x - p.x, dy: C.y - p.y, x0: e.clientX, y0: e.clientY, t0: performance.now(), mexeu: false };
    alca.setPointerCapture(e.pointerId); e.preventDefault();
  });
  alca.addEventListener("pointermove", (e) => {
    if (!pega) return;
    if (Math.hypot(e.clientX - pega.x0, e.clientY - pega.y0) > 6) pega.mexeu = true;
    const p = local(e);
    // não deixa puxar além do comprimento da fita
    let x = p.x + pega.dx, y = p.y + pega.dy;
    const ax = W / 2, ay = -10 * s, alc = fio * .97 + ch / 2 + 22 * s, d = Math.hypot(x - ax, y - ay);
    if (d > alc) { x = ax + (x - ax) * alc / d; y = ay + (y - ay) * alc / d; }
    pega.x = x; pega.y = Math.max(y, ay + ch * .5);
  });
  const larga = () => {
    if (!pega) return;
    if (!pega.mexeu && performance.now() - pega.t0 < 350) { alvoGiro += Math.PI; document.dispatchEvent(new Event("cracha-virou")); }
    pega = null;
  };
  alca.addEventListener("pointerup", larga);
  alca.addEventListener("pointercancel", larga);
  alca.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alvoGiro += Math.PI; acorda(); document.dispatchEvent(new Event("cracha-virou")); } });

  function liga(a, b, len, pesoA, frouxa) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001;
    if (frouxa && d < len) return;              // fita dobra, mas não estica
    const dif = (d - len) / d;
    a.x += dx * dif * pesoA; a.y += dy * dif * pesoA;
    b.x -= dx * dif * (1 - pesoA); b.y -= dy * dif * (1 - pesoA);
  }
  // rigidez de dobra: pontos a 2 e 3 passos não podem chegar perto demais (a fita curva, não faz quina)
  function afasta(a, b, minimo) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001;
    if (d >= minimo) return;
    const dif = (d - minimo) / d * .5;
    a.x += dx * dif; a.y += dy * dif; b.x -= dx * dif; b.y -= dy * dif;
  }
  const prende = () => { if (pega && pega.x != null) { C.x = pega.x; C.y = pega.y; } };
  function fisica() {
    const seg = fio / SEG, G = .6, AR = .988;
    for (let i = 1; i <= SEG + 1; i++) {
      const p = i <= SEG ? P[i] : C;
      const vx = (p.x - p.px) * AR, vy = (p.y - p.py) * AR;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G;
    }
    // ao soltar, a velocidade tem teto (senão o cartão dá a volta por cima)
    const VMAX = 18 * s, vx = C.x - C.px, vy = C.y - C.py, v = Math.hypot(vx, vy);
    if (v > VMAX) { C.px = C.x - vx * VMAX / v; C.py = C.y - vy * VMAX / v; }
    prende();
    for (let it = 0; it < 16; it++) {
      P[0].x = W / 2; P[0].y = -10 * s;
      for (let i = 0; i < SEG; i++) liga(P[i], P[i + 1], seg, i === 0 ? 0 : .5, true);
      for (let i = 1; i + 2 <= SEG; i++) afasta(P[i], P[i + 2], seg * 1.86);
      for (let i = 1; i + 3 <= SEG; i++) afasta(P[i], P[i + 3], seg * 2.6);
      liga(P[SEG], C, ch / 2 + 22 * s, .85, false);     // o cartão pesa mais que a fita
      prende();
    }
    // giro = virar (mola até o lado escolhido) + balanço (andar de lado gira um pouco, no máx. ~50°)
    virar += (alvoGiro - virar) * .14;
    vBal += Math.max(-.04, Math.min(.04, (C.x - C.px) * .0035)) - bal * .03;
    vBal *= .9; bal = Math.max(-.85, Math.min(.85, bal + vBal));
    giro = virar + bal;
  }

  // ----- desenho
  // tudo pré-alocado: nada de objetos novos a cada quadro (evita engasgo de coleta de lixo)
  const T = new THREE.Vector3(), Lx = new THREE.Vector3(), Bz = new THREE.Vector3(), Q = new THREE.Vector3();
  const pts = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
  const curva = new THREE.CatmullRomCurve3(pts);
  curva.arcLengthDivisions = 60;
  const p = new THREE.Vector3(), ant = new THREE.Vector3();
  function atualizaFita(torcao) {
    curva.updateArcLengths();
    let compr = 0;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      curva.getPointAt(u, p);
      if (i > 0) compr += p.distanceTo(ant);
      ant.copy(p);
      curva.getTangentAt(u, T);
      Lx.set(-T.y, T.x, 0).normalize();               // largura no plano da tela
      Bz.crossVectors(T, Lx).normalize();             // e o que sai da tela
      const a = torcao * Math.pow(i / (N - 1), 1.6);  // torce mais perto do cartão
      Q.copy(Lx).multiplyScalar(Math.cos(a)).addScaledVector(Bz, Math.sin(a)).multiplyScalar(larg / 2);
      const k = i * 6;
      pos[k] = p.x - Q.x; pos[k + 1] = p.y - Q.y; pos[k + 2] = p.z - Q.z;
      pos[k + 3] = p.x + Q.x; pos[k + 4] = p.y + Q.y; pos[k + 5] = p.z + Q.z;
      const v = compr / (larg * 7), j = i * 4;
      uv[j] = 0; uv[j + 1] = v; uv[j + 2] = 1; uv[j + 3] = v;
    }
    fitaGeo.attributes.position.needsUpdate = true;
    fitaGeo.attributes.uv.needsUpdate = true;
  }

  let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(caixa);
  const ponta = new THREE.Vector3();

  // dorme quando o crachá para: não calcula nem desenha nada até alguém mexer
  let dormindo = false, quieto = 0, antes = 0, sobra = 0;
  function acorda() { dormindo = false; quieto = 0; }
  const parou = () => !pega && Math.abs(C.x - C.px) + Math.abs(C.y - C.py) < .02 &&
    Math.abs(alvoGiro - virar) < .002 && Math.abs(vBal) < .0005 && Math.abs(bal) < .003;
  const PASSO = 1000 / 60;
  let lw0 = 0, lh0 = 0;

  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(agora - (antes || agora), 100); antes = agora;
    if (!visivel || !W || !caiu || dormindo) return;
    // física em passos fixos de 60/s, no máximo 3 por quadro
    sobra += dt;
    let n = 0;
    while (sobra >= PASSO && n < 3) { fisica(); sobra -= PASSO; n++; }
    if (n === 3) sobra = 0;
    if (!n) return;
    if (parou()) { if (++quieto > 30) dormindo = true; } else quieto = 0;
    const ult = P[SEG], ang = Math.atan2(C.x - ult.x, C.y - ult.y);
    cartao.position.set(tx(C.x), ty(C.y), 0);
    cartao.rotation.set(Math.max(-.35, Math.min(.35, (C.y - C.py) * .02)), giro, ang);   // y da tela é invertido no 3D: o ângulo entra com o mesmo sinal
    cartao.updateMatrixWorld();
    // a fita termina na argola do cartão (posição real, já girada)
    for (let i = 0; i < SEG; i++) pts[i].set(tx(P[i].x), ty(P[i].y), 0);
    ponta.set(0, .5 + 22 * s / ch, 0); cartao.localToWorld(ponta); pts[SEG].copy(ponta);
    atualizaFita(giro);
    renderer.render(cena, cam);
    // alça acompanha o cartão (posição do canvas guardada em medidas(): nada de medir a página por quadro)
    const lw = Math.abs(cw * Math.cos(ang)) + Math.abs(ch * Math.sin(ang)), lh = Math.abs(cw * Math.sin(ang)) + Math.abs(ch * Math.cos(ang));
    alca.style.transform = `translate(${ox + C.x - lw / 2}px, ${oy + C.y - lh / 2}px)`;
    if (Math.abs(lw - lw0) > 1 || Math.abs(lh - lh0) > 1) { alca.style.width = lw + "px"; alca.style.height = lh + "px"; lw0 = lw; lh0 = lh; }
  }
  requestAnimationFrame(quadro);
  const jaCaiu = !!window.crachaSolto;
  await quandoCair();
  solta(jaCaiu);
  caixa.classList.add("pronto");
  c2d.classList.add("some");                      // troca: o 2D esmaece enquanto o 3D aparece
}
