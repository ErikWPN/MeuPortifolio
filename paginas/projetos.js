/* Projetos 魂: abas e cards (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const { D, $, esc, urlSegura, trabalho } = window.P;

  function cards(lista, deTrabalho = false) {
    const html = lista.map((p, i) => {
      const link = deTrabalho ? "" : urlSegura(p.link), repo = deTrabalho ? "" : urlSegura(p.repo);
      const alvo = link || repo;
      const cta = deTrabalho ? "" : alvo
        ? `<a class="cta btn violeta" href="${esc(alvo)}" target="_blank" rel="noopener">${link ? "Abrir projeto" : "Ver código"}</a>`
        : `<span class="cta vazio">em breve</span>`;
      return `<article class="card" style="animation-delay:${i * 70}ms">
        <div class="pasta">${p.empresa ? `<span class="empresa-tag">${esc(p.empresa)}</span>` : ""}${p.status ? `<span class="status-tag">${esc(p.status)}</span>` : ""}</div>
        <div class="links">
          ${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener" title="Código">&lt;/&gt;</a>` : ""}
          ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" title="Abrir">↗</a>` : ""}
        </div>
        <h3>${esc(p.titulo)}</h3>
        <p>${esc(p.descricao)}</p>
        <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${cta}
      </article>`;
    }).join("");
    $("#cards").innerHTML = html;
  }
  cards(D.projetosFaculdade);
  document.querySelectorAll(".aba").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((x) => x.classList.toggle("ativa", x === b));
    const aba = b.dataset.aba;
    cards(aba === "faculdade" ? D.projetosFaculdade : aba === "pessoais" ? D.projetosPessoais : trabalho, aba === "trabalho");
  }));
})();
