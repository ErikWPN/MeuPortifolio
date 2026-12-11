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

  /* --------------------------------------------- ATORES
     Cada ator devolve { anima(p, t, dt), toques: [malhas que o mouse acerta], cursor, e as reações:
     sobre(sim, pontoLocal) com o mouse em cima, clique(pontoLocal), e arrasto(dx)/solta() se arrastar. */
  const atores = [];
  const ator = (sel, fx, fy, tam, montar) => {
    const el = document.querySelector(sel); if (!el) return;
    const g = new Group(); g.visible = false; cena.add(g);
    atores.push({ el, fx, fy, tam, g, ctl: montar(g) });
  };
  const estreito = () => innerWidth < 760;
  // cliques seguidos: devolve true quando bate n cliques em até janela segundos
  const rajada = (n, janela) => { let ts = []; return () => { const ag = performance.now(); ts = ts.filter((t) => ag - t < janela * 1000); ts.push(ag); if (ts.length >= n) { ts = []; return true; } return false; }; };
  const aproxima = (a, b, k) => a + (b - a) * k;
  const { Vector3, TorusGeometry } = THREE;
  // os objetos dos mundos ficam no canto de baixo, sob o kanji (que ocupa o alto da direita)
  const CANTO_X = .87, CANTO_Y = .8;

  /* --------------------------------------------- TERRA 道: katana · DESEMBAINHAR
     mouse em cima: a lâmina brilha e a katana se inclina para o cursor
     clique: tira a espada da bainha (brilho e pétalas); outro clique guarda de volta */
  ator("#terra .vista", CANTO_X - .02, CANTO_Y - .07, () => (estreito() ? .3 : .19), (g) => {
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
    const pos = petalas.geometry.attributes.position, vel = new Float32Array(pos.count * 2);
    // aberta: null = segue a rolagem (sai só um pouco); true/false = o visitante decidiu no clique
    let sobre = 0, alvoSobre = 0, mira = 0, aberta = null, sai = 0, vSai = 0, lampejo = 0;
    return {
      toques: [saya, lamina, tsuka, tsuba], cursor: "mira3d",
      sobre(sim, pt) { alvoSobre = sim ? 1 : 0; if (sim) mira = Math.max(-1, Math.min(1, pt.x)); },
      clique() {
        aberta = sai < .6;
        if (aberta) {
          lampejo = 1;
          for (let i = 0; i < pos.count; i += 2) { const a = Math.random() * Math.PI * 2, f = .6 + Math.random() * 1.2; vel[i * 2] = Math.cos(a) * f; vel[i * 2 + 1] = Math.sin(a) * f + .4; }
        }
      },
      anima(p, t, dt) {
        sobre = aproxima(sobre, alvoSobre, .12);
        const alvo = aberta === null ? suave(.22, .62, p) * .55 : aberta ? 1 : 0;
        // mola amortecida: sai rápido e assenta sem tremer; guardar é um pouco mais lento
        const rigidez = aberta === false ? 60 : 90;
        vSai += ((alvo - sai) * rigidez - vSai * 14) * dt; sai += vSai * dt;
        espada.position.y = sai * 2.05;
        lampejo = Math.max(0, lampejo - dt * 1.6);
        k.rotation.z = -.62 - sobre * mira * .2;
        brilho.material.opacity = Math.max(suave(.55, .7, p) * (.3 + .3 * Math.sin(t * 3)), sobre * (.5 + .3 * Math.sin(t * 9)), lampejo);
        k.rotation.y = Math.sin(t * .6) * .25 + p * .6 + sobre * mira * .4;
        k.position.y = Math.sin(t * 1.1) * .05 + sobre * .06 - sai * .35;
        for (let i = 0; i < pos.count; i++) {
          const vx = vel[i * 2], vy = vel[i * 2 + 1];
          let x = pos.getX(i) + vx * dt + Math.sin(t + i) * dt * .15, y = pos.getY(i) + vy * dt - dt * (.25 + (i % 5) * .05);
          vel[i * 2] = vx * (1 - dt * 1.5); vel[i * 2 + 1] = vy * (1 - dt * 1.5);
          if (y < -2) y += 4; if (y > 2.2) y -= 4; if (x > 2.6) x -= 5; if (x < -2.6) x += 5;
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      },
    };
  });

  /* --------------------------------------------- CAVERNAS 魂: cristais · RESSONÂNCIA
     mouse em cima: o aglomerado se abre, os cristais acendem e os orbes vêm atrás do cursor
     clique: uma onda passa de cristal em cristal (pulam e clareiam) e um anel de luz se espalha */
  ator("#cavernas .vista", CANTO_X, CANTO_Y, () => (estreito() ? .27 : .17), (g) => {
    const aglo = new Group(); g.add(aglo);
    const cores = [0x6fd3ff, 0xb6f0ff, 0x8a7dff, 0x4fe6d0];
    const geo = new OctahedronGeometry(.32, 0);
    const conf = [[0, 0, 0, 1.25, 0], [-.42, -.2, .1, .8, .5], [.4, -.25, -.05, .9, -.45], [.15, -.35, .3, .6, -.2], [-.2, -.38, -.3, .55, .3], [.55, -.4, .25, .45, -.8], [-.6, -.42, -.2, .5, .8]];
    const cristais = conf.map(([x, y, z, s, r], i) => {
      const c = malha(geo, toon(cores[i % 4], { emissive: cores[i % 4], emissiveIntensity: .15, transparent: true, opacity: .92 }), 1.1);
      c.scale.set(s * .8, s * 2.1, s * .8); c.position.set(x, y + s * .5, z); c.rotation.z = r; aglo.add(c);
      const fora = new Vector3(x, .35, z); if (fora.lengthSq() < .2) fora.set(0, 1, 0); fora.normalize();
      // para a explosão: cada cristal voa numa direção, girando, e depois volta pro lugar
      const voo = new Vector3((Math.random() - .5) * 2, .4 + Math.random() * 1.4, (Math.random() - .5) * 2).normalize().multiplyScalar(1.3 + Math.random() * 1.2);
      const giro = new Vector3((Math.random() - .5) * 9, (Math.random() - .5) * 9, (Math.random() - .5) * 9);
      return { c, base: c.position.clone(), esc: c.scale.clone(), rot: c.rotation.clone(), fora, voo, giro, cor: new Color(cores[i % 4]), d: Math.hypot(x, z) };
    });
    const branco = new Color(0xffffff);
    const base = malha(new CylinderGeometry(.75, .9, .22, 7), toon(0x1a2238)); base.position.y = -.48; aglo.add(base);
    const anel = new Mesh(new TorusGeometry(1, .03, 6, 48), new MeshBasicMaterial({ color: 0xb6f0ff, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
    anel.rotation.x = Math.PI / 2; anel.position.y = -.35; g.add(anel);
    const orbes = [];
    for (let i = 0; i < 9; i++) {
      const o = new Mesh(new SphereGeometry(.05 + (i % 3) * .02, 10, 8), new MeshBasicMaterial({ color: i % 2 ? 0xb6f0ff : 0x8affd2, transparent: true, opacity: .9, blending: AdditiveBlending, depthWrite: false }));
      o.userData = { r: .9 + (i % 4) * .22, v: .4 + (i % 3) * .25, f: i * 2.1, h: (i % 5) * .2 - .3 };
      g.add(o); orbes.push(o);
    }
    const poeira = pontos(60, 0x9fe8ff, 4, [4, 3, 2]); g.add(poeira);
    let sobre = 0, alvoSobre = 0, onda = -1, estouro = -1;
    const ponto = new Vector3(), alvoPonto = new Vector3();
    const muitos = rajada(6, 2.5);
    // estilhaços de luz que saem na explosão
    const faiscas = pontos(90, 0xd8f6ff, 9, [.1, .1, .1]); faiscas.material.opacity = 0; g.add(faiscas);
    const fp = faiscas.geometry.attributes.position, fv = new Float32Array(fp.count * 3);
    return {
      toques: [...cristais.map((x) => x.c), base], cursor: "mira3d",
      sobre(sim, pt) { alvoSobre = sim ? 1 : 0; if (sim) alvoPonto.copy(pt); },
      clique() {
        if (estouro >= 0) return;
        onda = 0;
        if (muitos()) {                                   // muitos cliques seguidos: o aglomerado explode
          estouro = 0; onda = -1;
          for (let i = 0; i < fp.count; i++) { fp.setXYZ(i, 0, 0, 0); const a = Math.random() * Math.PI * 2, b = Math.random() * 2 - 1, f = 1.5 + Math.random() * 2.5, s = Math.sqrt(1 - b * b); fv.set([Math.cos(a) * s * f, b * f + .6, Math.sin(a) * s * f], i * 3); }
        }
      },
      anima(p, t, dt) {
        sobre = aproxima(sobre, alvoSobre, .08);
        ponto.lerp(alvoPonto, .15);
        if (onda >= 0) { onda += dt; if (onda > 1.6) onda = -1; }
        aglo.rotation.y = t * .35 + p * 3.2;
        aglo.position.y = Math.sin(t * .9) * .06 + (1 - suave(0, .4, p)) * -.6;
        aglo.scale.setScalar(.6 + .4 * suave(.05, .4, p));
        // explosão: sai rápido (0 a .45 s), flutua girando, e se reconstrói (1.6 a 2.9 s)
        let k = 0, volta = 0;
        if (estouro >= 0) {
          estouro += dt;
          k = estouro < .45 ? 1 - Math.pow(1 - estouro / .45, 3) : 1;
          volta = suave(1.6, 2.9, estouro); k *= 1 - volta;
          if (estouro > 3) { estouro = -1; onda = 0; }
          faiscas.material.opacity = Math.max(0, 1 - estouro / 1.4);
          for (let i = 0; i < fp.count; i++) { fp.setXYZ(i, fp.getX(i) + fv[i * 3] * dt, fp.getY(i) + fv[i * 3 + 1] * dt, fp.getZ(i) + fv[i * 3 + 2] * dt); fv[i * 3 + 1] -= dt * 2.2; }
          fp.needsUpdate = true;
        }
        for (const x of cristais) {
          const w = onda >= 0 ? Math.max(0, 1 - Math.abs(onda * 2.4 - x.d * 1.6) * 1.8) : 0;   // a onda sai do centro
          x.c.position.copy(x.base).addScaledVector(x.fora, sobre * .22 + w * .12);
          x.c.scale.copy(x.esc).multiplyScalar(1 + w * .3);
          x.c.material.color.copy(x.cor).lerp(branco, w * .7);
          x.c.material.emissiveIntensity = .15 + sobre * .45 + w * 1.2 + k * 1.5;
          if (k > 0) {
            x.c.position.addScaledVector(x.voo, k);
            x.c.rotation.set(x.rot.x + x.giro.x * k * (estouro < 1.6 ? estouro : 1.6) * .3, x.rot.y + x.giro.y * k * .5, x.rot.z + x.giro.z * k * .3);
            x.c.material.color.lerp(branco, k * .35);
          } else x.c.rotation.copy(x.rot);
        }
        if (estouro >= 0) base.scale.setScalar(1 + Math.sin(Math.min(1, estouro / .3) * Math.PI) * .15);
        const r = onda >= 0 ? onda / 1.6 : 1;
        anel.scale.setScalar(.4 + r * 2.4); anel.material.opacity = onda >= 0 ? (1 - r) * .9 : 0;
        orbes.forEach((o, i) => {
          const u = o.userData, a = t * u.v * (1 + sobre) + u.f;
          const ox = Math.cos(a) * u.r, oy = u.h + Math.sin(t * 1.3 + u.f) * .18, oz = Math.sin(a) * u.r;
          // perto do mouse, os orbes trocam a órbita grande por uma pequena em volta do cursor
          const rr = .18 + (i % 3) * .08;
          o.position.set(aproxima(ox, ponto.x + Math.cos(a * 1.7) * rr, sobre), aproxima(oy, ponto.y + Math.sin(a * 1.7) * rr, sobre), aproxima(oz, ponto.z + .3, sobre));
        });
        poeira.rotation.y = t * .05;
      },
    };
  });

  /* --------------------------------------------- BUNKER 技: tubo de espécime · BATER NO VIDRO
     mouse em cima: o tubo inclina para o cursor e o espécime nada na direção dele
     clique: pancada no vidro, o tubo treme, o líquido balança, sobe uma rajada de bolhas e o espécime acende */
  ator("#bunker .vista", CANTO_X, CANTO_Y, () => (estreito() ? .28 : .17), (g) => {
    const tubo = new Group(); g.add(tubo); tubo.rotation.x = .12;
    const metal = toon(0x5a5f55);
    const tampa = malha(new CylinderGeometry(.55, .6, .2, 16), metal); tampa.position.y = .95; tubo.add(tampa);
    const fundo = malha(new CylinderGeometry(.62, .7, .28, 16), metal); fundo.position.y = -.95; tubo.add(fundo);
    for (let i = 0; i < 3; i++) { const cano = malha(new CylinderGeometry(.06, .06, .5, 8), toon(0x3a3d33)); cano.position.set(-.25 + i * .25, 1.25, 0); tubo.add(cano); }
    const liquido = new Mesh(new CylinderGeometry(.44, .44, 1, 20), toon(0x2f9a14, { emissive: 0x145c00, emissiveIntensity: .3, transparent: true, opacity: .6, depthWrite: false }));
    tubo.add(liquido);
    const matBicho = toon(0x1c3a12, { emissive: 0x3aff00, emissiveIntensity: 0 });
    const bicho = malha(new TorusKnotGeometry(.16, .06, 64, 8, 2, 3), matBicho, 1.15); tubo.add(bicho);
    const vidro = new Mesh(new CylinderGeometry(.5, .5, 1.7, 24, 1, true), new MeshBasicMaterial({ color: 0xbfffd0, transparent: true, opacity: .1, depthWrite: false }));
    tubo.add(vidro);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, h = malha(new BoxGeometry(.06, 1.75, .06), toon(0x6a6f63)); h.position.set(Math.cos(a) * .53, 0, Math.sin(a) * .53); tubo.add(h); }
    const reflexo = new Mesh(new PlaneGeometry(.07, 1.5), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); reflexo.position.set(-.3, 0, .46); tubo.add(reflexo);
    const bolhas = [];
    for (let i = 0; i < 16; i++) { const b = new Mesh(new SphereGeometry(.035, 8, 6), new MeshBasicMaterial({ color: 0xeaffd0, transparent: true, opacity: .8 })); b.userData = { x: (Math.random() - .5) * .6, z: (Math.random() - .5) * .6, v: .25 + Math.random() * .4, f: Math.random() * 2, y: Math.random() }; tubo.add(b); bolhas.push(b); }
    let sobre = 0, alvoSobre = 0, mx = 0, my = 0, pancada = -1, susto = 0, rodopio = 0, quebrado = -1;
    const muitos = rajada(7, 3);
    // depois de quebrar: cacos de vidro voam e ficam no chão em volta, e o líquido vira uma poça
    const CHAO = -1.1;
    const matCaco = new MeshBasicMaterial({ color: 0xeafff2, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false });
    const cacos = [];
    for (let i = 0; i < 26; i++) {
      const t = new BufferGeometry(), s = .1 + Math.random() * .14;
      t.setAttribute("position", new Float32BufferAttribute([0, s, 0, -s * .7, -s * .5, 0, s * (.4 + Math.random() * .5), -s * .6, 0], 3));
      const m = new Mesh(t, matCaco); m.visible = false; g.add(m); cacos.push({ m, v: new Vector3(), w: new Vector3(), parado: false });
    }
    const poca = new Mesh(new CylinderGeometry(1, 1, .02, 28), toon(0x2f9a14, { emissive: 0x2aff00, emissiveIntensity: .45, transparent: true, opacity: .75 }));
    poca.position.y = CHAO; poca.scale.set(.01, 1, .01); poca.visible = false; g.add(poca);
    // o que sobra do vidro: pontas quebradas presas na base, em volta
    const pontas = new Group(); pontas.visible = false; tubo.add(pontas);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2, h = .12 + Math.random() * .38, w = .1 + Math.random() * .12;
      const t = new BufferGeometry(); t.setAttribute("position", new Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, (Math.random() - .5) * w, h, 0], 3));
      const m = new Mesh(t, matCaco); m.position.set(Math.cos(a) * .5, -.81, Math.sin(a) * .5); m.rotation.y = -a + Math.PI / 2; pontas.add(m);
    }
    const respingo = pontos(70, 0x7dff3a, 10, [.1, .1, .1]); respingo.material.opacity = 0; g.add(respingo);
    const rp = respingo.geometry.attributes.position, rv = new Float32Array(rp.count * 3);
    const quebra = () => {
      quebrado = 0; vidro.visible = reflexo.visible = liquido.visible = false; bolhas.forEach((b) => (b.visible = false));
      cacos.forEach((c, i) => {
        const a = (i / cacos.length) * Math.PI * 2 + Math.random() * .3, y = -.7 + Math.random() * 1.5;
        c.m.position.set(Math.cos(a) * .5, y, Math.sin(a) * .5); c.m.visible = true; c.parado = false;
        c.v.set(Math.cos(a) * (1 + Math.random() * 1.6), 1 + Math.random() * 1.8, Math.sin(a) * (1 + Math.random() * 1.6));
        c.w.set(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6);
      });
      for (let i = 0; i < rp.count; i++) { rp.setXYZ(i, (Math.random() - .5) * .6, -.4 + Math.random() * .6, (Math.random() - .5) * .6); const a = Math.random() * Math.PI * 2, f = .8 + Math.random() * 2; rv.set([Math.cos(a) * f, 1 + Math.random() * 2, Math.sin(a) * f], i * 3); }
      poca.visible = true; pontas.visible = true;
    };
    return {
      toques: [vidro, tampa, fundo, liquido], cursor: "mira3d",
      sobre(sim, pt) { alvoSobre = sim ? 1 : 0; if (sim) { mx = Math.max(-1, Math.min(1, pt.x)); my = Math.max(-1, Math.min(1, pt.y)); } },
      clique() {
        if (quebrado >= 0) { susto = 1; return; }          // já quebrado: só o bicho se assusta
        pancada = 0; susto = 1;
        if (muitos()) quebra();
      },
      anima(p, t, dt) {
        sobre = aproxima(sobre, alvoSobre, .1);
        let amp = 0;
        if (pancada >= 0) { pancada += dt; amp = Math.max(0, 1 - pancada / 1.3); if (pancada > 1.3) pancada = -1; }
        susto = Math.max(0, susto - dt * .5);
        if (quebrado >= 0) {
          quebrado += dt;
          for (const c of cacos) {
            if (c.parado) continue;
            c.v.y -= 9 * dt; c.m.position.addScaledVector(c.v, dt);
            c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
            if (c.m.position.y <= CHAO + .02) {                   // bateu no chão: quica uma vez e deita
              c.m.position.y = CHAO + .02;
              if (c.v.y < -1.2) { c.v.y *= -.25; c.v.x *= .4; c.v.z *= .4; }
              else { c.parado = true; c.m.rotation.set(-1 + (Math.random() - .5) * .5, Math.random() * 6, Math.random() * 6); }   // meio deitado: a câmera vê o brilho
            }
          }
          const ab = suave(0, 1.2, quebrado); poca.scale.set(.05 + ab * 1.35, 1, .05 + ab * 1.05);
          respingo.material.opacity = Math.max(0, 1 - quebrado / 1.1);
          for (let i = 0; i < rp.count; i++) { rp.setXYZ(i, rp.getX(i) + rv[i * 3] * dt, rp.getY(i) + rv[i * 3 + 1] * dt, rp.getZ(i) + rv[i * 3 + 2] * dt); rv[i * 3 + 1] -= 7 * dt; }
          rp.needsUpdate = true;
          // o bicho cai no fundo e fica se mexendo devagar na poça
          bicho.position.y = aproxima(bicho.position.y, -.78, .08);
        }
        const nivel = .08 + .92 * suave(.12, .62, p), alto = 1.7 * nivel;
        const balanco = Math.sin((pancada < 0 ? 0 : pancada) * 18) * .14 * amp;
        liquido.scale.set(1 + balanco, alto, 1 - balanco); liquido.position.y = -.85 + alto / 2;
        tubo.position.x = Math.sin((pancada < 0 ? 0 : pancada) * 46) * .05 * amp;
        tubo.rotation.z = aproxima(tubo.rotation.z, -mx * .16 * sobre, .1);
        tubo.rotation.y = Math.sin(t * .4) * .3 * (1 - sobre);
        rodopio += susto * 14 * dt;                                   // o susto faz o espécime rodopiar
        bicho.rotation.set(t * .5, t * .7 + rodopio, 0);
        bicho.position.x = aproxima(bicho.position.x, mx * .18 * sobre, .06);
        if (quebrado < 0) bicho.position.y = aproxima(bicho.position.y, Math.sin(t) * .08 + my * .25 * sobre, .06);
        bicho.scale.setScalar((.5 + .5 * suave(.3, .7, p)) * (1 + susto * .15));
        matBicho.emissiveIntensity = susto * 1.4;
        vidro.material.opacity = .1 + amp * .22;
        const topo = -.85 + alto, rapido = 1 + amp * 4;
        bolhas.forEach((b) => { const u = b.userData; u.y = (u.y + dt * u.v * rapido / 1.7) % 1; const y = -.85 + u.y * 1.7; b.position.set(u.x + balanco * .5, y, u.z); b.visible = y < topo - .03; });
      },
    };
  });

  /* --------------------------------------------- ABISMO 証: pedra rúnica · GIRAR
     arrastar com o mouse gira a pedra (com inércia); quanto mais rápido ela gira, mais as runas
     acendem e mais brasas sobem. No celular, um toque dá um empurrão. */
  ator("#abismo .vista", CANTO_X, CANTO_Y, () => (estreito() ? .28 : .18), (g) => {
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
    // as runas vão nas duas faces largas (frente e verso), para aparecerem girando
    const lisa = toon(0x3a3532);
    const corpo = malha(new BoxGeometry(1, 1.5, .34), [lisa, lisa, toon(0x45403c), toon(0x2a2624), mat, mat]);
    pedra.add(corpo);
    const base = malha(new BoxGeometry(1.4, .22, .6), toon(0x2a2624)); base.position.y = -.86; g.add(base);
    const brasas = pontos(80, 0xff7a2a, 8, [3.4, 3, 1.6]); g.add(brasas);
    const pos = brasas.geometry.attributes.position;
    let sobre = 0, alvoSobre = 0, ang = 0, vel = 0, segurando = false;
    return {
      toques: [corpo], cursor: "agarra3d",
      sobre(sim) { alvoSobre = sim ? 1 : 0; },
      arrasto(dx, dt) { segurando = true; ang += dx * .012; vel = aproxima(vel, (dx * .012) / Math.max(dt, .008), .5); },
      solta() { segurando = false; },
      clique() { vel += vel >= 0 ? 7 : -7; },
      anima(p, t, dt) {
        sobre = aproxima(sobre, alvoSobre, .1);
        if (!segurando) { ang += vel * dt; vel *= Math.exp(-dt * 1.1); }
        const giro = Math.min(1, Math.abs(vel) / 9);
        mat.emissiveIntensity = Math.max(suave(.15, .6, p) * (1.1 + .25 * Math.sin(t * 4)), giro * 2.2, sobre * .9);
        pedra.rotation.y = -.5 + p * 1.0 + Math.sin(t * .5) * .08 * (1 - giro) + ang;
        pedra.position.y = Math.sin(t * .8) * .05 + giro * .12 + sobre * .04;
        const sobe = 1 + giro * 4;
        for (let i = 0; i < pos.count; i++) { let y = pos.getY(i) + dt * (.3 + (i % 4) * .1) * sobe; if (y > 1.6) y -= 3; pos.setY(i, y); }
        pos.needsUpdate = true;
        brasas.material.opacity = Math.min(1, .4 + .6 * suave(.1, .5, p) + giro * .4);
      },
    };
  });

  /* --------------------------------------------- ESTRATOS: bloco de terra · EMPURRAR
     mouse em cima: o bloco desacelera e se abre de leve, e os cubinhos perto do cursor se afastam devagar
     clique: o bloco explode na hora e depois se monta de novo sozinho */
  const CORES_ESTRATO = [[0x3a2550, 0x9b5cff, 0x34e1ff], [0x7d5836, 0xe8322b, 0xd9b36a], [0x22344f, 0x6fd3ff, 0xb6f0ff], [0x3a3d33, 0x7dff3a, 0xffd23a]];
  document.querySelectorAll(".estrato").forEach((el, n) => {
    el.dataset.n = n;
    ator(`.estrato[data-n="${n}"]`, n % 2 ? .24 : .76, .5, () => (estreito() ? .3 : .17), (g) => {
      const L = 3, cubo = new BoxGeometry(.3, .3, .3), cores = CORES_ESTRATO[n % 4];
      const inst = new InstancedMesh(cubo, toon(0xffffff), L * L * L);
      const borda = new InstancedMesh(cubo, tinta, L * L * L);
      const dados = [], d = new Object3D(), cor = new Color(), q = new Vector3(), dif = new Vector3();
      let k = 0;
      for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) for (let z = 0; z < L; z++) {
        const o = [(x - 1) * .31, (y - 1) * .31, (z - 1) * .31];
        const dir = o.map((v) => v + (Math.random() - .5) * .25);
        dados.push({ o, dir, giro: [(Math.random() - .5) * 6, (Math.random() - .5) * 6], fuga: new Vector3() });
        cor.setHex(Math.random() < .2 ? cores[1 + (k % 2)] : cores[0]).offsetHSL(0, 0, (Math.random() - .5) * .08);
        inst.setColorAt(k++, cor);
      }
      const giro = new Group(); g.add(giro); giro.add(borda, inst);    // este grupo gira; o ponto do mouse é lido nele
      // a mira acerta uma esfera fixa e invisível, não os cubos: se acertasse os cubos, eles fugiriam
      // do cursor, o mouse "sairia" do bloco, eles voltariam... e o bloco ficaria pulando
      const alvoMira = new Mesh(new SphereGeometry(.62, 12, 8), new MeshBasicMaterial({ visible: false })); giro.add(alvoMira);
      let sobre = 0, alvoSobre = 0, estouro = -1, ang = 0;
      const ponto = new Vector3(9, 9, 9), alvoPonto = new Vector3(9, 9, 9);
      return {
        toques: [alvoMira], cursor: "mira3d", raiz: giro,
        sobre(sim, pt) { alvoSobre = sim ? 1 : 0; if (sim) alvoPonto.copy(pt); },
        clique() { if (estouro < 0 || estouro > 1) estouro = 0; },
        anima(p, t, dt) {
          sobre = aproxima(sobre, alvoSobre, .05);
          ponto.lerp(alvoPonto, .08);
          let extra = 0;
          if (estouro >= 0) { estouro += dt; extra = estouro < .22 ? suave(0, .22, estouro) : 1 - suave(.5, 1.9, estouro); if (estouro > 1.9) estouro = -1; }
          const boom = Math.max(suave(.38, .8, p), extra), sobe = Math.sin(t * 1.2) * .06;
          ang += dt * .5 * (1 - sobre * .75);
          giro.rotation.set(.5 + p * .8, ang + p * 2, 0);
          dados.forEach((u, i) => {
            q.set(u.o[0] + u.dir[0] * boom * 3.2, u.o[1] + u.dir[1] * boom * 3.2 + sobe - boom * boom * .9, u.o[2] + u.dir[2] * boom * 3.2);
            // o bloco se abre um pouco, e quem está perto do cursor se afasta mais (e tudo volta devagar)
            dif.copy(q).sub(ponto); const dist = dif.length() || 1;
            const empurra = sobre * (.05 + Math.max(0, .6 - dist) * .3);
            u.fuga.lerp(dif.multiplyScalar(empurra / dist), .06);
            q.add(u.fuga);
            d.position.copy(q);
            d.rotation.set(u.giro[0] * boom, u.giro[1] * boom, 0);
            d.scale.setScalar(1 - boom * .55);
            d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
            d.scale.multiplyScalar(1.12); d.updateMatrix(); borda.setMatrixAt(i, d.matrix);
          });
          inst.instanceMatrix.needsUpdate = true; borda.instanceMatrix.needsUpdate = true;
          inst.computeBoundingSphere();
        },
      };
    });
  });

  /* --------------------------------------------- MOUSE E TOQUE: mira (raycast) em quem estiver por cima */
  const raio = new THREE.Raycaster(), ndc = new THREE.Vector2(), raiz = document.documentElement;
  let px = -1, py = -1, ehMouse = true, arrastando = null, cursorAtual = "";
  function mira(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    raio.setFromCamera(ndc, camera);
    let melhor = null;
    for (const a of atores) {
      if (!a.g.visible) continue;
      const h = raio.intersectObjects(a.ctl.toques, true)[0];
      if (h && (!melhor || h.distance < melhor.h.distance)) melhor = { a, h };
    }
    if (!melhor) return null;
    const dono = melhor.a.ctl.raiz || melhor.a.g;                    // ponto no espaço do próprio ator
    return { a: melhor.a, local: dono.worldToLocal(melhor.h.point.clone()) };
  }
  function poeCursor(c) {
    if (c === cursorAtual) return;
    if (cursorAtual) raiz.classList.remove(cursorAtual);
    if (c) raiz.classList.add(c);
    cursorAtual = c;
  }
  addEventListener("pointermove", (e) => {
    ehMouse = e.pointerType === "mouse"; px = e.clientX; py = e.clientY;
    if (arrastando) { arrastando.mov += Math.abs(e.clientX - arrastando.x); arrastando.dx += e.clientX - arrastando.x; arrastando.x = e.clientX; }
  }, { passive: true });
  document.addEventListener("pointerleave", () => { px = -1; }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    cena.updateMatrixWorld();
    const m = mira(e.clientX, e.clientY);
    if (!m) return;
    acorda();
    if (m.a.ctl.arrasto && e.pointerType === "mouse") {
      e.preventDefault();                                            // não seleciona texto enquanto gira
      arrastando = { a: m.a, x: e.clientX, mov: 0, dx: 0 };
      poeCursor("arrasta3d");
    } else m.a.ctl.clique?.(m.local);
  });
  addEventListener("pointerup", () => {
    if (!arrastando) return;
    const ar = arrastando; arrastando = null; poeCursor("");
    ar.a.ctl.solta?.();
    if (ar.a.ctl.clique && ar.mov < 5) ar.a.ctl.clique();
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
      a.p = Math.min(1, Math.max(0, (H - r.top) / (H + r.height)));
      const tam = Math.min(W, H * 1.4) * a.tam();
      a.g.position.set(r.left + r.width * a.fx - W / 2, -(r.top + r.height * a.fy - H / 2), 0);
      a.g.scale.setScalar(tam / 2);
    }
    cena.rotation.set(smy * .12, smx * .2, 0);
    // mouse parado em cima de um ator (ou a página rolando por baixo dele): quem está sob o cursor reage
    let alvo = null;
    if (arrastando) {
      arrastando.a.ctl.arrasto(arrastando.dx, dt); arrastando.dx = 0;
    } else if (ehMouse && px >= 0 && algum) {
      cena.updateMatrixWorld();
      alvo = mira(px, py);
      poeCursor(alvo ? alvo.a.ctl.cursor : "");
    }
    for (const a of atores) {
      if (!a.g.visible) continue;
      a.ctl.sobre?.(arrastando ? arrastando.a === a : alvo?.a === a, alvo?.a === a ? alvo.local : null);
      a.ctl.anima(a.p, t, dt);
    }
    if (algum) { renderer.render(cena, camera); limpo = false; }
    else {
      if (!limpo) { renderer.clear(); limpo = true; }
      poeCursor("");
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
