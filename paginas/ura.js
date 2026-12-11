/* 裏 multiverso: só abre depois de todos os segredos (o estado fica no localStorage do comum.js) */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, urlSegura } = P;
  const U = D.ura || {};

  /* ----- elenco: as referências espalhadas, cada uma com profundidade (v) e lugar na página (y em % da altura).
     Com o portal fechado elas aparecem só como silhueta. */
  const ELENCO = [
    { id: "ichigo-mascara", lado: "d", x: 4, y: 47, w: 13, v: .35, giro: 8, cel: 2, desce: -.12 },
    { id: "ichigo-dangai", lado: "e", x: -4, y: 14, w: 34, v: .55 },
    { id: "star-platinum", lado: "d", x: 2, y: 30, w: 30, v: .75, espirito: true, cel: 0 },
    { id: "jotaro", lado: "d", x: 12, y: 33, w: 17, v: .5, cel: 0, desce: .45 },
    { id: "levi", lado: "e", x: 2, y: 47, w: 26, v: .9, giro: -12, voa: true, cel: 1 },
    { id: "naruto-crianca", lado: "d", x: 0, y: 60, w: 25, v: .6, cel: 4, senao: 2, desce: .5 },
    { id: "naruto-hokage", lado: "e", x: 0, y: 70, w: 26, v: .45, cel: 3 },
    { id: "titan", lado: "d", x: -6, y: 84, w: 42, v: .3, sobe: true },
  ];
  const elenco = $("#ura-elenco");
  elenco.innerHTML = ELENCO.map((p) => `<figure class="ref ${p.lado} ${p.espirito ? "espirito" : ""} ${p.voa ? "voa" : ""} ${p.sobe ? "sobe" : ""}" data-v="${p.v}"${p.cel != null ? ` data-cel="${p.cel}" data-desce="${p.desce || 0}" data-senao="${p.senao ?? p.cel}"` : ""} style="--x:${p.x}%;--y:${p.y}%;--w:${p.w};--giro:${p.giro || 0}deg"><img src="arte/v7/${p.id}.webp" alt="" loading="lazy" decoding="async"></figure>`).join("");
  const refs = [...elenco.children];
  const fundo = [...document.querySelectorAll(".ura-fundo i")];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)");
  let mx = 0, my = 0, pedido = false;
  const move = () => {
    pedido = false;
    const H = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = scrollY / H;
    // fundo: as camadas descem devagar (a de trás quase parada) e seguem um pouco o mouse
    fundo.forEach((f, i) => { const k = [.04, .1, .18][i]; f.style.transform = `translate3d(${(-mx * k * 60).toFixed(1)}px, ${(-p * k * 600 - my * k * 30).toFixed(1)}px, 0) scale(${1.15 + k})`; });
    // elenco: quanto maior v, mais rápido passa (mais perto); o mouse empurra para o lado oposto.
    // Lê tudo antes de escrever, e pela posição sem transform (offsetTop), para o parallax não se realimentar
    const topo = elenco.getBoundingClientRect().top, meios = refs.map((r) => (topo + r.offsetTop + r.offsetHeight / 2 - innerHeight / 2) / innerHeight);
    refs.forEach((r, i) => {
      const v = +r.dataset.v, meio = meios[i];
      r.style.setProperty("--py", `${(meio * v * (celular.matches ? -50 : -120)).toFixed(1)}px`);
      r.style.setProperty("--mx", `${(-mx * v * 26).toFixed(1)}px`);
      r.style.setProperty("--my", `${(-my * v * 16).toFixed(1)}px`);
    });
  };
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(move); } };
  if (!quieto) {
    addEventListener("scroll", pede, { passive: true });
    addEventListener("resize", pede);
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; pede(); }, { passive: true });
  }
  move();
  // tocar num personagem: ele dá um tranco e acende
  refs.forEach((r) => r.addEventListener("click", () => { r.classList.remove("tranco"); void r.offsetWidth; r.classList.add("tranco"); }));

  if (!P.completo()) {
    $("#ura-n").textContent = `${P.achados().length}/${P.totalSegredos}`;
    $("#ura-fechado").hidden = false;
    $("#ura-sub").textContent = "Ainda não.";
    document.body.classList.add("trancado");
    return;
  }

  // id da playlist (o player do Spotify só carrega quando a pessoa pede)
  const idPlaylist = (String(U.playlist || "").match(/playlist\/([A-Za-z0-9]+)/) || [])[1];
  const fotos = (U.fotos || []).slice(0, 6).filter((f) => f && /^arte\/ura\/[\w.-]+\.(webp|jpg|png)$/i.test(f.src));

  $("#ura").innerHTML = `
    <article class="peca recado">
      <h2>recado</h2>
      <p>${esc(U.recado || "")}</p>
      <span class="assinatura">${esc(D.nomeCurto || D.nome)}</span>
    </article>

    <article class="peca animes">
      <h2>animes</h2>
      <ul>${(U.animes || []).map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
    </article>

    <article class="peca discos">
      <h2>no repeat</h2>
      <ul>${(U.discos || []).map((d) => `<li><span class="vinil" aria-hidden="true"></span><b>${esc(d.titulo)}</b><small>${esc(d.artista)}</small></li>`).join("")}</ul>
    </article>

    ${idPlaylist ? `<article class="peca playlist">
      <h2>playlist</h2>
      <p>O player do Spotify só carrega quando você tocar no botão.</p>
      <div id="spotify"><button class="btn ciano" type="button" id="btn-spotify">Carregar a playlist</button>
      <a href="${esc(urlSegura(U.playlist))}" target="_blank" rel="noopener">ou abrir no Spotify</a></div>
    </article>` : ""}

    ${fotos.length ? `<article class="peca fotos">
      <h2>fotos</h2>
      <div class="grade-fotos">${fotos.map((f) => `<figure><img src="${esc(f.src)}" alt="${esc(f.legenda || "")}" loading="lazy">${f.legenda ? `<figcaption>${esc(f.legenda)}</figcaption>` : ""}</figure>`).join("")}</div>
    </article>` : ""}`;
  $("#ura").hidden = false;

  /* celular: as etiquetas ficam estreitas, alternando de lado, e cada personagem vai para o espaço livre ao lado de uma */
  const encaixa = () => {
    const pecas = [...$("#ura").children], base = elenco.getBoundingClientRect().top;
    refs.forEach((r) => {
      if (r.dataset.cel == null) return;
      if (!celular.matches) { r.style.removeProperty("top"); r.classList.remove("ao-lado-e", "ao-lado-d"); return; }
      const i = Math.min(pecas[+r.dataset.cel] ? +r.dataset.cel : +r.dataset.senao, pecas.length - 1), c = pecas[i].getBoundingClientRect();
      r.style.top = `${Math.round(c.top - base + c.height * (+r.dataset.desce))}px`;
      r.classList.toggle("ao-lado-d", i % 2 === 0);   // etiqueta par fica à esquerda: personagem à direita
      r.classList.toggle("ao-lado-e", i % 2 === 1);
    });
    pede();
  };
  encaixa();
  celular.addEventListener("change", encaixa);
  addEventListener("resize", encaixa);
  addEventListener("load", encaixa);

  $("#btn-spotify")?.addEventListener("click", () => {
    $("#spotify").innerHTML = `<iframe title="Playlist do ${esc(D.nomeCurto || D.nome)} no Spotify" src="https://open.spotify.com/embed/playlist/${idPlaylist}?theme=0" width="100%" height="380" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
    P.conta("ura-playlist", "Abriu playlist");
  });
})();
