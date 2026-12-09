/* Skills 技: teclado, painel da tecnologia e "e também" (usa os ajudantes do comum.js) */
(() => {
  "use strict";
  const { D, $, esc, urlSegura, conta, vigia, ve, poucoMovimento, trabalho } = window.P;

  const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  // o que não virou tecla aparece como "e também" embaixo do teclado
  const nomesTeclas = (D.teclado || []).map((t) => t.nome.toLowerCase());
  const extras = D.conhecimentos.flatMap((g) => g.itens).filter((s) => !nomesTeclas.some((n) => s.toLowerCase().includes(n)));
  $("#lista-skills").innerHTML = extras.length
    ? `<div><h3>e também</h3><div class="chips">${extras.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`
    : "";

  /* ===================================================== TECLADO 3D */
  const TEC = {
    csharp: "csharp/csharp-original", dotnet: "dotnetcore/dotnetcore-original", java: "java/java-original",
    spring: "spring/spring-original", python: "python/python-original", powershell: "powershell/powershell-original",
    js: "javascript/javascript-original", ts: "typescript/typescript-original", react: "react/react-original",
    angular: "angular/angular-original", html: "html5/html5-original", css: "css3/css3-original",
    node: "nodejs/nodejs-original", mysql: "mysql/mysql-original", postgres: "postgresql/postgresql-original",
    mongo: "mongodb/mongodb-original", git: "git/git-original", github: "github/github-original",
    docker: "docker/docker-original", linux: "linux/linux-original", windows: "windows11/windows11-original",
    postman: "postman/postman-original", swagger: "swagger/swagger-original", vscode: "vscode/vscode-original",
  };
  const teclado = $("#teclado"), tecNome = $("#tec-nome"), tecNivel = $("#tec-nivel");
  teclado.innerHTML = (D.teclado || []).map((t, i) => {
    const arq = TEC[t.logo] || "";
    const dia = t.nivel === "dia a dia";
    const glifo = arq
      // tenta a versão monocromática (letras vazadas); se não existir, a colorida; senão, as letras
      ? `<img src="${DEV}${arq.replace(/-original$/, "-plain")}.svg" data-original="${DEV}${arq}.svg" data-txt="${esc(t.nome).slice(0, 3)}" alt="" loading="lazy" onerror="if(this.dataset.original){this.src=this.dataset.original;this.dataset.original=''}else{this.replaceWith(Object.assign(document.createElement('b'),{textContent:this.dataset.txt}))}">`
      : `<b>${esc(t.nome).slice(0, 3)}</b>`;
    return `<button type="button" class="tecla c${i % 6} ${dia ? "dia" : "dev"}" data-i="${i}" aria-label="${esc(t.nome)}: ${esc(t.nivel)}">${glifo}<i class="led"></i></button>`;
  }).join("");
  const teclas = [...teclado.children];
  let tecMexendo = 0;
  function aperta(i, mostrar = true) {
    const b = teclas[i], t = D.teclado[i]; if (!b) return;
    b.classList.add("on");
    if (mostrar) {
      tecNome.textContent = t.nome;
      tecNivel.textContent = t.nivel; tecNivel.className = "tec-nivel " + (t.nivel === "dia a dia" ? "dia" : "dev");
    }
  }
  const solta = (i) => teclas[i]?.classList.remove("on");
  teclado.addEventListener("pointerover", (e) => { const b = e.target.closest(".tecla"); if (b && e.pointerType === "mouse") { tecMexendo = Date.now(); aperta(+b.dataset.i); } });
  teclado.addEventListener("pointerout", (e) => { const b = e.target.closest(".tecla"); if (b && e.pointerType === "mouse") solta(+b.dataset.i); });
  teclado.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".tecla"); if (!b) return;
    tecMexendo = Date.now(); aperta(+b.dataset.i);
    if (e.pointerType !== "mouse") setTimeout(() => solta(+b.dataset.i), 260);
  });
  /* ----- painel embaixo do teclado: junta tudo sobre a tecnologia */
  const painel = $("#tec-painel");
  const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const menciona = (texto, nome) => new RegExp(`(^|[^\\w.#])${escRe(nome)}(?![\\w#])`, "i").test(texto);
  // certificados que também valem para uma tecla (ex.: o curso de HTML e CSS conta para CSS)
  const CERT_EXTRA = { css: ["html"], spring: ["java"], github: ["git"], mysql: ["dotnet"], swagger: ["dotnet"], postman: ["dotnet"] };
  let tecAberta = -1;
  function abrePainel(i) {
    const t = D.teclado[i], b = teclas[i];
    if (tecAberta === i) { fechaPainel(); return; }
    tecAberta = i;
    teclas.forEach((x, k) => x.classList.toggle("sel", k === i));
    const logosCert = [t.logo, ...(CERT_EXTRA[t.logo] || [])];
    const certs = D.certificados.filter((c) => logosCert.includes(c.logo) || menciona(c.titulo, t.nome));
    const projs = [...D.projetosFaculdade, ...D.projetosPessoais, ...trabalho].filter((p) => (p.tags || []).some((g) => g.toLowerCase() === t.nome.toLowerCase()) || menciona(p.descricao, t.nome));
    const exp = (D.experiencia || []).flatMap((e) => e.itens.filter((x) => menciona(x, t.nome)).map((x) => ({ x, onde: e.empresa })));
    const dia = t.nivel === "dia a dia";
    const bloco = (titulo, n, corpo) => corpo ? `<div class="tp-bloco"><h4>${titulo}${n ? ` <span>${n}</span>` : ""}</h4>${corpo}</div>` : "";
    painel.innerHTML = `
      <div class="tp-topo">
        <span class="tp-icone">${b.querySelector("img") ? `<img src="${b.querySelector("img").src}" alt="">` : `<b>${esc(t.nome).slice(0, 3)}</b>`}</span>
        <div><h3>${esc(t.nome)}</h3><span class="tec-nivel ${dia ? "dia" : "dev"}">${esc(t.nivel)}</span></div>
        <button type="button" class="tp-fechar" aria-label="Fechar">×</button>
      </div>
      ${t.resumo ? `<p class="tp-resumo">${esc(t.resumo)}</p>` : ""}
      <div class="tp-grade">
        ${bloco("estudei", "", (t.topicos || []).length ? `<div class="chips">${t.topicos.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : "")}
        ${bloco("na prática", "", exp.length ? `<ul>${exp.map((e) => `<li>${esc(e.x)} <em>@ ${esc(e.onde)}</em></li>`).join("")}</ul>` : "")}
        ${bloco("certificados", certs.length, certs.length ? `<ul>${certs.map((c) => { const l = urlSegura(c.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(c.titulo)} ↗</a>` : esc(c.titulo)} <em>${esc(c.emissor)} · ${esc(c.ano)}</em></li>`; }).join("")}</ul>` : "")}
        ${bloco("projetos", projs.length, projs.length ? `<ul>${projs.map((p) => { const l = p.empresa ? "" : urlSegura(p.repo || p.link); return `<li>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(p.titulo)} ↗</a>` : esc(p.titulo)} <em>${esc(p.descricao)}</em></li>`; }).join("")}</ul>` : "")}
      </div>`;
    painel.hidden = false;
    painel.classList.remove("abrindo"); void painel.offsetWidth; painel.classList.add("abrindo");
    painel.querySelector(".tp-fechar").addEventListener("click", fechaPainel);
    const r = painel.getBoundingClientRect();
    if (r.top > innerHeight - 120) painel.scrollIntoView({ behavior: "smooth", block: "start" });
    conta(`tecla-${t.nome}`, "Abriu painel do teclado");
  }
  function fechaPainel() {
    tecAberta = -1; painel.hidden = true; teclas.forEach((x) => x.classList.remove("sel"));
  }
  teclado.addEventListener("click", (e) => { const b = e.target.closest(".tecla"); if (b) abrePainel(+b.dataset.i); });
  // inclina o teclado acompanhando o mouse
  const cena = $(".tec-cena");
  let rafTec = 0, tecX = 0;
  cena.addEventListener("pointermove", (e) => {
    tecX = e.clientX;
    if (rafTec) return;
    rafTec = requestAnimationFrame(() => {
      rafTec = 0;
      const r = cena.getBoundingClientRect();
      cena.style.setProperty("--ty", `${((tecX - r.left) / r.width - .5) * 10}deg`);
    });
  });
  cena.addEventListener("pointerleave", () => cena.style.setProperty("--ty", "0deg"));
  // quando ninguém mexe, o teclado "digita" sozinho
  vigia.observe($("#skills"));
  if (!poucoMovimento) setInterval(() => {
    if (!ve("skills") || Date.now() - tecMexendo < 4000 || !teclas.length) return;
    const i = (Math.random() * teclas.length) | 0;
    aperta(i, Math.random() < .35); setTimeout(() => solta(i), 180);
  }, 420);
})();
