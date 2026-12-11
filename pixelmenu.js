/* ==========================================================
   pixelmenu.js · menu de 9 pontos e toca-discos com a pixel art de cada mundo
   - moldura detalhada do mundo atual (arte/v6/moldura-<mundo>.webp, recortada em 9 fatias pelo CSS)
   - dentro do menu, uma janelinha para o próprio cenário do mundo: as 3 camadas do parallax,
     cada uma andando um pouco com o mouse e com a rolagem (a de trás anda menos)
   - toca-discos: a mesma moldura e um vinil de pixel (arte/v6/disco.webp) com o rótulo na cor do mundo
   ========================================================== */
(() => {
  "use strict";
  const body = document.body, raiz = document.documentElement;
  const menu = document.getElementById("menu9"), disco = document.getElementById("disco");
  // na página única segue o mundo atual; no multiverso (裏) fica fixo no abismo, que é o cenário de lá
  const fixo = body.classList.contains("descida") ? "" : body.dataset.pagina === "ura" ? "abismo" : null;
  if (fixo === null || !menu) return;
  body.classList.add("pixelmenu");

  // o abismo usa as imagens "fundo-*"
  const ARQ = { superficie: "superficie", terra: "terra", cavernas: "cavernas", bunker: "bunker", abismo: "fundo" };
  const FORCA = [4, 9, 16];   // quanto cada camada anda (px) no máximo: fundo, meio, frente

  const janela = document.createElement("div");
  janela.className = "m9-janela"; janela.setAttribute("aria-hidden", "true");
  const camadas = [1, 2, 3].map((n) => { const c = document.createElement("i"); c.className = "m9-c" + n; janela.appendChild(c); return c; });
  menu.prepend(janela);

  if (disco) {
    const v = document.createElement("span");
    v.className = "disco-vinil"; v.setAttribute("aria-hidden", "true");
    disco.appendChild(v);
  }

  let atual = "";
  function aplica() {
    const m = fixo || (ARQ[body.dataset.bioma] ? body.dataset.bioma : "superficie");
    if (m === atual) return;
    atual = m;
    raiz.style.setProperty("--moldura", `url(arte/v6/moldura-${m}.webp)`);
    const nomes = ["fundo", "meio", "frente"];
    camadas.forEach((c, i) => { c.style.backgroundImage = `url(arte/v4/${ARQ[m]}-${i + 1}-${nomes[i]}.webp)`; });
  }
  aplica();
  new MutationObserver(aplica).observe(body, { attributes: true, attributeFilter: ["data-bioma"] });

  // parallax da janelinha: mouse (de -1 a 1 nos dois eixos) + quanto já desceu no mundo atual
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let mx = 0, my = 0, pedido = false;
  const anda = () => {
    pedido = false;
    const sec = fixo ? document.documentElement : document.getElementById(atual), r = sec?.getBoundingClientRect();
    const desce = r ? Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - (fixo ? innerHeight : 0)))) : 0;   // 0 no topo do mundo, 1 no fim
    camadas.forEach((c, i) => {
      const f = FORCA[i];
      c.style.transform = `translate3d(${(-mx * f).toFixed(1)}px, ${(-my * f * .6 - (desce - .5) * f * 1.4).toFixed(1)}px, 0)`;
    });
  };
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(anda); } };
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; pede(); }, { passive: true });
  addEventListener("scroll", pede, { passive: true });
  pede();
})();
