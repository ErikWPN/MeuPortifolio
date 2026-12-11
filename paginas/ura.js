/* 裏 lado B: só abre depois de todos os segredos (o estado fica no localStorage do comum.js) */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, urlSegura } = P;
  const U = D.ura || {};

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

  $("#btn-spotify")?.addEventListener("click", () => {
    $("#spotify").innerHTML = `<iframe title="Playlist do ${esc(D.nomeCurto || D.nome)} no Spotify" src="https://open.spotify.com/embed/playlist/${idPlaylist}?theme=0" width="100%" height="380" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
    P.conta("ura-playlist", "Abriu playlist");
  });
})();
