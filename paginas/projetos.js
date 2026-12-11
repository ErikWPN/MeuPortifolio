/* Projetos 魂: abas e cards de missão (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const P = window.P;
  const { D, $, esc, urlSegura, trabalho } = P;
  let secreta = false;
  const cardSecreto = () => `<article class="missao secreta">
        <p class="contexto">segredo <span class="estado">${P.achados().length}/${P.totalSegredos}</span></p>
        <h2>Missão secreta</h2>
        <p>Achar os ${P.totalSegredos} segredos escondidos no site. Quem completa abre o portal 裏 no rodapé.</p>
        <ul class="reiatsu"><li>paciência</li><li>curiosidade</li></ul>
      </article>`;

  function missoes(lista, deTrabalho = false) {
    $("#cards").innerHTML = lista.map((p, i) => {
      const link = deTrabalho ? "" : urlSegura(p.link), repo = deTrabalho ? "" : urlSegura(p.repo);
      const acoes = deTrabalho ? "" : (link || repo)
        ? `${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Abrir projeto</a>` : ""}${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener">Ver código</a>` : ""}`
        : `<span class="breve">link em breve</span>`;
      const contexto = (p.empresa ? esc(p.empresa) : "") + (p.status ? ` <span class="estado">${esc(p.status)}</span>` : "");
      return `<article class="missao" style="--i:${i}">
        ${contexto ? `<p class="contexto">${contexto}</p>` : ""}
        <h2>${esc(p.titulo)}</h2>
        <p>${esc(p.descricao)}</p>
        <ul class="reiatsu">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        ${acoes ? `<div class="acoes-m">${acoes}</div>` : ""}
      </article>`;
    }).join("");
    if (secreta) $("#cards").insertAdjacentHTML("afterbegin", cardSecreto());
  }
  missoes(D.projetosFaculdade);
  document.querySelectorAll(".aba").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((x) => { x.classList.toggle("ativa", x === b); x.setAttribute("aria-selected", x === b); });
    const aba = b.dataset.aba;
    missoes(aba === "faculdade" ? D.projetosFaculdade : aba === "pessoais" ? D.projetosPessoais : trabalho, aba === "trabalho");
  }));

  /* ----- segredo #4: a borboleta tocada vira chama azul e revela a missão secreta */
  document.querySelectorAll(".borboleta").forEach((b) => b.addEventListener("click", () => {
    if (b.classList.contains("queima")) return;
    b.classList.add("queima");
    setTimeout(() => {
      P.achou("chamas");
      secreta = true;
      if (!$("#cards .secreta")) $("#cards").insertAdjacentHTML("afterbegin", cardSecreto());
    }, 700);
  }));
})();
