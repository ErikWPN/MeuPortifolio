/* Projetos 魂: abas e cards de missão (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const { D, $, esc, urlSegura, trabalho } = window.P;

  function missoes(lista, deTrabalho = false) {
    $("#cards").innerHTML = lista.map((p, i) => {
      const link = deTrabalho ? "" : urlSegura(p.link), repo = deTrabalho ? "" : urlSegura(p.repo);
      const acoes = deTrabalho ? "" : (link || repo)
        ? `${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Abrir projeto</a>` : ""}${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener">Ver código</a>` : ""}`
        : `<span class="breve">link em breve</span>`;
      const contexto = (p.empresa ? esc(p.empresa) : "") + (p.status ? ` <span class="estado">${esc(p.status)}</span>` : "");
      return `<article class="missao" style="--i:${i}">
        ${contexto ? `<p class="contexto">${contexto}</p>` : ""}
        <h3>${esc(p.titulo)}</h3>
        <p>${esc(p.descricao)}</p>
        <ul class="reiatsu">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        ${acoes ? `<div class="acoes-m">${acoes}</div>` : ""}
      </article>`;
    }).join("");
  }
  missoes(D.projetosFaculdade);
  document.querySelectorAll(".aba").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((x) => { x.classList.toggle("ativa", x === b); x.setAttribute("aria-selected", x === b); });
    const aba = b.dataset.aba;
    missoes(aba === "faculdade" ? D.projetosFaculdade : aba === "pessoais" ? D.projetosPessoais : trabalho, aba === "trabalho");
  }));
})();
