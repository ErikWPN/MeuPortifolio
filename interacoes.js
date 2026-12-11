/* ==========================================================
   interacoes.js · pequenos efeitos de mouse/toque (index e 裏)
   - kanji gigante: uma luz na cor do mundo acende onde o mouse passa (lanterna no traço)
   - títulos grandes: as letras perto do mouse sobem e giram; clicar faz a palavra pular em onda
   - rodapé: o cenário da rua anda devagar com a rolagem (parallax)
   ========================================================== */
(() => {
  "use strict";
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- KANJI: a luz segue o mouse (só nos que estão na tela) */
  const kanjis = [...document.querySelectorAll(".cabeca .kanji")];
  kanjis.forEach((k) => { k.dataset.k = k.textContent.trim(); });
  const luz = (x, y) => {
    for (const k of kanjis) {
      const r = k.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const perto = x > r.left - 80 && x < r.right + 80 && y > r.top - 80 && y < r.bottom + 80;
      if (!perto) { k.classList.remove("aceso"); continue; }   // longe: nem calcula a matriz
      // o kanji é girado e deslocado (parallax): leva o ponto da tela para dentro dele pela inversa da matriz
      const m = new DOMMatrixReadOnly(getComputedStyle(k).transform === "none" ? undefined : getComputedStyle(k).transform);
      const det = m.a * m.d - m.b * m.c || 1, dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      const lx = (m.d * dx - m.c * dy) / det + k.offsetWidth / 2, ly = (-m.b * dx + m.a * dy) / det + k.offsetHeight / 2;
      k.style.setProperty("--mx", `${lx.toFixed(0)}px`);
      k.style.setProperty("--my", `${ly.toFixed(0)}px`);
      k.classList.add("aceso");
    }
  };
  let ultimo = null, pedido = false;
  const pede = () => { if (!pedido && ultimo) { pedido = true; requestAnimationFrame(() => { pedido = false; luz(ultimo.x, ultimo.y); }); } };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; ultimo = { x: e.clientX, y: e.clientY }; pede(); }, { passive: true });
  addEventListener("scroll", pede, { passive: true });
  // no toque: um clarão onde o dedo encostou, que apaga sozinho
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    ultimo = { x: e.clientX, y: e.clientY }; luz(e.clientX, e.clientY);
    clearTimeout(pede.t); pede.t = setTimeout(() => { ultimo = null; kanjis.forEach((k) => k.classList.remove("aceso")); }, 900);
  }, { passive: true });

  /* ----- TÍTULOS: letras vivas. Só separa as letras no primeiro contato (depois do embaralhado do GSAP) */
  const titulos = [...document.querySelectorAll(".cabeca .tit, .cabeca h1")];
  const separa = (t) => {
    if (t.dataset.letras || t.querySelector("*")) return !!t.dataset.letras;   // ainda embaralhando: deixa quieto
    const txt = t.textContent;
    t.dataset.letras = "1";
    t.setAttribute("aria-label", txt);
    t.innerHTML = [...txt].map((c, i) => `<span class="letra" aria-hidden="true" style="--i:${i}">${c === " " ? "&nbsp;" : P.esc(c)}</span>`).join("");
    return true;
  };
  titulos.forEach((t) => {
    t.classList.add("tit-vivo");
    // o centro de cada letra é lido uma vez por passada do mouse (ler e escrever letra a letra recalcula o layout)
    let centros = null, px = 0, quadro = 0;
    const mexe = () => {
      quadro = 0;
      [...t.children].forEach((l, i) => {
        const [c, w] = centros[i], d = (px - c) / Math.max(40, w * 1.6);
        const f = Math.max(0, 1 - Math.abs(d));                               // 1 sob o mouse, 0 longe
        l.style.transform = `translateY(${(-f * 0.22).toFixed(3)}em) rotate(${(-d * f * 14).toFixed(1)}deg) scale(${(1 + f * .14).toFixed(3)})`;
        l.classList.toggle("quente", f > .45);
      });
    };
    t.addEventListener("pointermove", (e) => {
      if (parado || !separa(t)) return;
      const x0 = t.getBoundingClientRect().left;   // centros relativos ao título: rolar a página não os invalida
      centros ||= [...t.children].map((l) => { const r = l.getBoundingClientRect(); return [r.left - x0 + r.width / 2, r.width]; });
      px = e.clientX - x0;
      quadro ||= requestAnimationFrame(mexe);
    });
    t.addEventListener("pointerleave", () => { cancelAnimationFrame(quadro); quadro = 0; centros = null; for (const l of t.children) { l.style.transform = ""; l.classList.remove("quente"); } });
    t.addEventListener("click", () => {
      if (parado || !separa(t)) return;
      t.classList.remove("pula"); void t.offsetWidth; t.classList.add("pula");
    });
    t.addEventListener("animationend", (e) => { if (e.animationName === "letra-pula" && e.target === t.lastElementChild) t.classList.remove("pula"); });
  });

  /* ----- RODAPÉ: a rua do início volta no fim, com as camadas andando em velocidades diferentes */
  const rodape = document.querySelector("body.descida .rodape");
  // no toque fica parado no fim (mudar background-position repinta a tela inteira, pesado em celular fraco)
  if (rodape && (parado || !matchMedia("(pointer: fine)").matches)) rodape.style.setProperty("--p", 1);
  else if (rodape) {
    let pr = false;
    const anda = () => {
      pr = false;
      const r = rodape.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));   // 0 entrando, 1 no fim
      rodape.style.setProperty("--p", p.toFixed(3));
    };
    addEventListener("scroll", () => { if (!pr) { pr = true; requestAnimationFrame(anda); } }, { passive: true });
    anda();
  }
})();
