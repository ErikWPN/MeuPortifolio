/* ==========================================================
   mundo3d.js · o palco 3D da Descida (Three.js 0.170, um renderer só)
   Um canvas fixo e transparente por cima dos cenários. Cada "ator" se prende a um
   pedaço da página (a vista de um mundo ou um estrato) e reage ao quanto você rolou:
     terra     → katana saindo da bainha, pétalas de sakura caindo
     cavernas  → aglomerado de cristais girando, orbes de espírito orbitando
     bunker    → tubo de espécime enchendo de líquido tóxico, bolhas
     abismo    → pedra rúnica cujas runas acendem, brasas subindo
     estratos  → um bloco de terra/minério que se parte quando você passa por ele
   Leveza: carrega só depois do primeiro gesto (ou 8 s) e do navegador ficar ocioso,
   desenha só quando algum ator está na tela, DPR no máximo 1,5. Sem WebGL, celular
   fraco ou "reduzir movimento": não carrega nada (a página é a mesma sem ele).
   ========================================================== */
const tela = document.getElementById("mundo3d");
const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || navigator.connection?.saveData;
const temWebGL = () => { try { const g = document.createElement("canvas").getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch { return false; } };
const ocioso = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 2500 }) : setTimeout(ok, 1200)));
// todos os atores ficam abaixo da primeira tela: sem gesto não há o que mostrar, então não há prazo,
// só o primeiro movimento de verdade (o crachá 3D da superfície já cuida de quem fica parado)
const gesto = () => new Promise((ok) => {
  if (scrollY > 10) return ok();
  const evs = ["pointerdown", "touchstart", "wheel", "scroll", "keydown"];
  const vai = () => { evs.forEach((ev) => removeEventListener(ev, vai, true)); ok(); };
  evs.forEach((ev) => addEventListener(ev, vai, { capture: true, passive: true }));
});

if (tela && !parado && !fraco) {
  gesto().then(ocioso).then(() => {
    if (!temWebGL()) throw new Error("sem WebGL");
    return import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js");
  }).then(inicia).catch((e) => console.warn("palco 3D indisponível:", e?.message || e));
}

function inicia(THREE) {
  const { Group, Mesh, MeshToonMaterial, MeshBasicMaterial, BoxGeometry, CylinderGeometry, OctahedronGeometry,
    SphereGeometry, TorusKnotGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial,
    InstancedMesh, Object3D, Color, DataTexture, CanvasTexture, RedFormat, NearestFilter, BackSide, AdditiveBlending, SRGBColorSpace } = THREE;

  const renderer = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: devicePixelRatio < 2, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  const cena = new THREE.Scene();
  // câmera com perspectiva, a uma distância em que 1 unidade no plano z=0 é 1 pixel da tela
  const camera = new THREE.PerspectiveCamera(32, 1, 10, 6000);
  function ajusta() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.position.z = (innerHeight / 2) / Math.tan((camera.fov * Math.PI / 180) / 2);
    camera.updateProjectionMatrix();
  }
  ajusta();
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { ajusta(); acorda(); }, 120); });

  cena.add(new THREE.HemisphereLight(0xffffff, 0x302040, .9));
  const sol = new THREE.DirectionalLight(0xffffff, 1.5); sol.position.set(-1, 2, 3); cena.add(sol);

  // material de anime: 3 tons duros + contorno preto (casco invertido)
  const tons = new DataTexture(new Uint8Array([70, 160, 255]), 3, 1, RedFormat);
  tons.minFilter = tons.magFilter = NearestFilter; tons.needsUpdate = true;
  const toon = (cor, extra = {}) => new MeshToonMaterial({ color: cor, gradientMap: tons, ...extra });
  const tinta = new MeshBasicMaterial({ color: 0x000000, side: BackSide });
  const contorno = (m, e = 1.07) => { const o = new Mesh(m.geometry, tinta); o.scale.setScalar(e); m.add(o); return m; };
  const malha = (g, mat, e) => contorno(new Mesh(g, mat), e);
  const pontos = (n, cor, tam, espalha) => {
    const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = (Math.random() - .5) * espalha[i % 3];
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3));
    return new Points(g, new PointsMaterial({ color: cor, size: tam, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  };
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const atores = [];
  const ator = (sel, fx, fy, tam, montar) => {
    const el = document.querySelector(sel); if (!el) return;
    const g = new Group(); g.visible = false; cena.add(g);
    atores.push({ el, fx, fy, tam, g, anima: montar(g) });
  };
  const estreito = () => innerWidth < 760;

  /* --------------------------------------------- TERRA 道: katana saindo da bainha */
  ator("#terra .vista", .76, .56, () => (estreito() ? .34 : .22), (g) => {
    const k = new Group(); g.add(k); k.rotation.z = -.62;
    const saya = malha(new BoxGeometry(.16, 1.9, .1), toon(0x7a1010)); saya.position.y = -.25; k.add(saya);
    [-.9, .2].forEach((y) => { const anel = malha(new BoxGeometry(.19, .05, .13), toon(0xd9b36a)); anel.position.y = y; saya.add(anel); });
    const espada = new Group(); k.add(espada);
    const lamina = malha(new BoxGeometry(.075, 1.75, .02), toon(0xdfe8f2, { emissive: 0x334455 }), 1.12); lamina.position.y = -.2; espada.add(lamina);
    const brilho = new Mesh(new PlaneGeometry(.03, 1.7), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
    brilho.position.set(.02, -.2, .02); espada.add(brilho);
    const tsuba = malha(new CylinderGeometry(.19, .19, .05, 8), toon(0x1a1a1a)); tsuba.rotation.x = Math.PI / 2; tsuba.position.y = .72; espada.add(tsuba);
    const tsuka = malha(new BoxGeometry(.11, .55, .09), toon(0x2a1630)); tsuka.position.y = 1.02; espada.add(tsuka);
    for (let i = 0; i < 5; i++) { const fio = new Mesh(new BoxGeometry(.125, .03, .1), toon(0xe8322b)); fio.position.y = .8 + i * .1; fio.rotation.z = (i % 2 ? .5 : -.5); espada.add(fio); }
    const petalas = pontos(70, 0xff9ec4, 7, [5, 4, 2]); g.add(petalas);
    const pos = petalas.geometry.attributes.position;
    return (p, t, dt) => {
      // de 25% a 70% do caminho pela vista a lâmina sai; depois fica brilhando
      const sai = suave(.22, .62, p);
      espada.position.y = sai * 1.45;
      brilho.material.opacity = suave(.55, .7, p) * (.35 + .35 * Math.sin(t * 3));
      k.rotation.y = Math.sin(t * .6) * .25 + p * .6;
      k.position.y = Math.sin(t * 1.1) * .05;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * (.25 + (i % 5) * .05);
        if (y < -2) y += 4;
        pos.setY(i, y); pos.setX(i, pos.getX(i) + Math.sin(t + i) * dt * .15);
      }
      pos.needsUpdate = true;
    };
  });

  /* --------------------------------------------- CAVERNAS 魂: cristais + orbes de espírito */
  ator("#cavernas .vista", .74, .58, () => (estreito() ? .3 : .19), (g) => {
    const aglo = new Group(); g.add(aglo);
    const cores = [0x6fd3ff, 0xb6f0ff, 0x8a7dff, 0x4fe6d0];
    const geo = new OctahedronGeometry(.32, 0);
    const conf = [[0, 0, 0, 1.25, 0], [-.42, -.2, .1, .8, .5], [.4, -.25, -.05, .9, -.45], [.15, -.35, .3, .6, -.2], [-.2, -.38, -.3, .55, .3], [.55, -.4, .25, .45, -.8], [-.6, -.42, -.2, .5, .8]];
    conf.forEach(([x, y, z, s, r], i) => {
      const c = malha(geo, toon(cores[i % 4], { emissive: cores[i % 4], emissiveIntensity: .15, transparent: true, opacity: .92 }), 1.1);
      c.scale.set(s * .8, s * 2.1, s * .8); c.position.set(x, y + s * .5, z); c.rotation.z = r; aglo.add(c);
    });
    const base = malha(new CylinderGeometry(.75, .9, .22, 7), toon(0x1a2238)); base.position.y = -.48; aglo.add(base);
    const orbes = [];
    for (let i = 0; i < 9; i++) {
      const o = new Mesh(new SphereGeometry(.05 + (i % 3) * .02, 10, 8), new MeshBasicMaterial({ color: i % 2 ? 0xb6f0ff : 0x8affd2, transparent: true, opacity: .9, blending: AdditiveBlending, depthWrite: false }));
      o.userData = { r: .9 + (i % 4) * .22, v: .4 + (i % 3) * .25, f: i * 2.1, h: (i % 5) * .2 - .3 };
      g.add(o); orbes.push(o);
    }
    const poeira = pontos(60, 0x9fe8ff, 4, [4, 3, 2]); g.add(poeira);
    return (p, t) => {
      aglo.rotation.y = t * .35 + p * 3.2;
      aglo.position.y = Math.sin(t * .9) * .06 + (1 - suave(0, .4, p)) * -.6;
      aglo.scale.setScalar(.6 + .4 * suave(.05, .4, p));
      orbes.forEach((o) => { const u = o.userData, a = t * u.v + u.f; o.position.set(Math.cos(a) * u.r, u.h + Math.sin(t * 1.3 + u.f) * .18, Math.sin(a) * u.r); });
      poeira.rotation.y = t * .05;
    };
  });

  /* --------------------------------------------- BUNKER 技: tubo de espécime enchendo */
  ator("#bunker .vista", .76, .56, () => (estreito() ? .32 : .2), (g) => {
    const tubo = new Group(); g.add(tubo); tubo.rotation.x = .12;
    const metal = toon(0x5a5f55);
    const tampa = malha(new CylinderGeometry(.55, .6, .2, 16), metal); tampa.position.y = .95; tubo.add(tampa);
    const fundo = malha(new CylinderGeometry(.62, .7, .28, 16), metal); fundo.position.y = -.95; tubo.add(fundo);
    for (let i = 0; i < 3; i++) { const cano = malha(new CylinderGeometry(.06, .06, .5, 8), toon(0x3a3d33)); cano.position.set(-.25 + i * .25, 1.25, 0); tubo.add(cano); }
    const liquido = new Mesh(new CylinderGeometry(.44, .44, 1, 20), toon(0x2f9a14, { emissive: 0x145c00, emissiveIntensity: .3, transparent: true, opacity: .6, depthWrite: false }));
    tubo.add(liquido);
    const bicho = malha(new TorusKnotGeometry(.16, .06, 64, 8, 2, 3), toon(0x1c3a12, { emissive: 0x0a2a00 }), 1.15); tubo.add(bicho);
    const vidro = new Mesh(new CylinderGeometry(.5, .5, 1.7, 24, 1, true), new MeshBasicMaterial({ color: 0xbfffd0, transparent: true, opacity: .1, depthWrite: false }));
    tubo.add(vidro);
    // hastes de metal segurando o vidro
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, h = malha(new BoxGeometry(.06, 1.75, .06), toon(0x6a6f63)); h.position.set(Math.cos(a) * .53, 0, Math.sin(a) * .53); tubo.add(h); }
    const reflexo = new Mesh(new PlaneGeometry(.07, 1.5), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); reflexo.position.set(-.3, 0, .46); tubo.add(reflexo);
    const bolhas = [];
    for (let i = 0; i < 10; i++) { const b = new Mesh(new SphereGeometry(.035, 8, 6), new MeshBasicMaterial({ color: 0xeaffd0, transparent: true, opacity: .8 })); b.userData = { x: (Math.random() - .5) * .6, z: (Math.random() - .5) * .6, v: .25 + Math.random() * .4, f: Math.random() * 2 }; tubo.add(b); bolhas.push(b); }
    return (p, t) => {
      const nivel = .08 + .92 * suave(.12, .62, p), alto = 1.7 * nivel;
      liquido.scale.y = alto; liquido.position.y = -.85 + alto / 2;
      bicho.rotation.set(t * .5, t * .7, 0); bicho.position.y = Math.sin(t) * .08;
      bicho.scale.setScalar(.5 + .5 * suave(.3, .7, p));
      const topo = -.85 + alto;
      bolhas.forEach((b) => { const u = b.userData, y = -.85 + ((t * u.v + u.f) % 1) * 1.7; b.position.set(u.x, y, u.z); b.visible = y < topo - .03; });
      tubo.rotation.y = Math.sin(t * .4) * .3;
    };
  });

  /* --------------------------------------------- ABISMO 証: pedra rúnica acendendo */
  ator("#abismo .vista", .74, .56, () => (estreito() ? .32 : .21), (g) => {
    const RUNAS = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 384;
    const c = cv.getContext("2d");
    c.fillStyle = "#000"; c.fillRect(0, 0, 256, 384);
    c.fillStyle = "#ff7a2a"; c.font = "bold 52px serif"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 0; i < 12; i++) c.fillText(RUNAS[(i * 7) % RUNAS.length], 64 + (i % 3) * 64, 52 + Math.floor(i / 3) * 92);
    c.strokeStyle = "#ff7a2a"; c.lineWidth = 6; c.strokeRect(14, 14, 228, 356);
    const mapa = new CanvasTexture(cv); mapa.colorSpace = SRGBColorSpace;
    const pedra = new Group(); g.add(pedra);
    const mat = toon(0x4a4440, { emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0 });
    // só a face da frente (+z, índice 4) leva as runas; as outras são pedra lisa
    const lisa = toon(0x3a3532);
    const corpo = malha(new BoxGeometry(1, 1.5, .34), [lisa, lisa, toon(0x45403c), toon(0x2a2624), mat, lisa]);
    pedra.add(corpo);
    const base = malha(new BoxGeometry(1.4, .22, .6), toon(0x2a2624)); base.position.y = -.86; pedra.add(base);
    const brasas = pontos(80, 0xff7a2a, 8, [3.4, 3, 1.6]); g.add(brasas);
    const pos = brasas.geometry.attributes.position;
    return (p, t, dt) => {
      mat.emissiveIntensity = suave(.15, .6, p) * (1.1 + .25 * Math.sin(t * 4));
      pedra.rotation.y = -.5 + p * 1.0 + Math.sin(t * .5) * .08;
      pedra.position.y = Math.sin(t * .8) * .05;
      for (let i = 0; i < pos.count; i++) { let y = pos.getY(i) + dt * (.3 + (i % 4) * .1); if (y > 1.6) y -= 3; pos.setY(i, y); }
      pos.needsUpdate = true;
      brasas.material.opacity = .4 + .6 * suave(.1, .5, p);
    };
  });

  /* --------------------------------------------- ESTRATOS: o bloco que se parte quando você passa */
  const CORES_ESTRATO = [[0x3a2550, 0x9b5cff, 0x34e1ff], [0x7d5836, 0xe8322b, 0xd9b36a], [0x22344f, 0x6fd3ff, 0xb6f0ff], [0x3a3d33, 0x7dff3a, 0xffd23a]];
  document.querySelectorAll(".estrato").forEach((el, n) => {
    el.dataset.n = n;
    ator(`.estrato[data-n="${n}"]`, n % 2 ? .24 : .76, .5, () => (estreito() ? .3 : .17), (g) => {
      const L = 3, cubo = new BoxGeometry(.3, .3, .3), cores = CORES_ESTRATO[n % 4];
      const inst = new InstancedMesh(cubo, toon(0xffffff), L * L * L);
      const borda = new InstancedMesh(cubo, tinta, L * L * L);
      const dados = [], d = new Object3D(), cor = new Color();
      let k = 0;
      for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) for (let z = 0; z < L; z++) {
        const o = [(x - 1) * .31, (y - 1) * .31, (z - 1) * .31];
        const dir = o.map((v) => v + (Math.random() - .5) * .25);
        dados.push({ o, dir, giro: [(Math.random() - .5) * 6, (Math.random() - .5) * 6] });
        cor.setHex(Math.random() < .2 ? cores[1 + (k % 2)] : cores[0]).offsetHSL(0, 0, (Math.random() - .5) * .08);
        inst.setColorAt(k++, cor);
      }
      g.add(borda, inst);
      return (p, t) => {
        // 0 → 0,4: inteiro, girando; 0,4 → 0,8: estoura em pedaços (cada um com seu giro)
        const boom = suave(.38, .8, p), sobe = Math.sin(t * 1.2) * .06;
        g.rotation.set(.5 + p * .8, t * .5 + p * 2, 0);
        dados.forEach((u, i) => {
          d.position.set(u.o[0] + u.dir[0] * boom * 3.2, u.o[1] + u.dir[1] * boom * 3.2 + sobe - boom * boom * .9, u.o[2] + u.dir[2] * boom * 3.2);
          d.rotation.set(u.giro[0] * boom, u.giro[1] * boom, 0);
          d.scale.setScalar(1 - boom * .55);
          d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
          d.scale.multiplyScalar(1.12); d.updateMatrix(); borda.setMatrixAt(i, d.matrix);
        });
        inst.instanceMatrix.needsUpdate = true; borda.instanceMatrix.needsUpdate = true;
      };
    });
  });

  /* --------------------------------------------- LAÇO: só roda (e só desenha) com algum ator na tela */
  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let rodando = false, ultimo = performance.now(), limpo = true;
  const gs = window.gsap;
  function quadro() {
    const agora = performance.now(), dt = Math.min(.05, (agora - ultimo) / 1000), t = agora / 1000; ultimo = agora;
    smx += (mx - smx) * .06; smy += (my - smy) * .06;
    const H = innerHeight, W = innerWidth;
    let algum = false;
    for (const a of atores) {
      const r = a.el.getBoundingClientRect();
      const vis = r.bottom > -H * .15 && r.top < H * 1.15;
      a.g.visible = vis;
      if (!vis) continue;
      algum = true;
      const p = Math.min(1, Math.max(0, (H - r.top) / (H + r.height)));
      const tam = Math.min(W, H * 1.4) * a.tam();
      a.g.position.set(r.left + r.width * a.fx - W / 2, -(r.top + r.height * a.fy - H / 2), 0);
      a.g.scale.setScalar(tam / 2);
      a.anima(p, t, dt);
    }
    cena.rotation.set(smy * .12, smx * .2, 0);
    if (algum) { renderer.render(cena, camera); limpo = false; }
    else {
      if (!limpo) { renderer.clear(); limpo = true; }
      para();
    }
  }
  // com GSAP na página (Descida), usa o mesmo relógio do Lenis: atores e scroll andam no mesmo quadro
  let raf = 0;
  const laco = () => { quadro(); if (rodando && !gs) raf = requestAnimationFrame(laco); };
  function acorda() {
    if (rodando || document.hidden) return;
    rodando = true; ultimo = performance.now();
    if (gs) gs.ticker.add(quadro); else raf = requestAnimationFrame(laco);
  }
  function para() {
    if (!rodando) return;
    rodando = false;
    if (gs) gs.ticker.remove(quadro); else cancelAnimationFrame(raf);
  }
  addEventListener("scroll", acorda, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? para() : acorda()));
  acorda();
  tela.classList.add("pronto");
}
