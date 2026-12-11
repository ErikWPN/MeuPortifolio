/* ==========================================================
   comum.js · o que todas as páginas têm
   - ajudantes (window.P): dados, escape, toast, modais, contador de visitas
   - topo (marca a página atual), rodapé com contatos, menu 9 pontos
   - QR, vCard, terminal (Ctrl+K ou 5 toques no logo), matrix
   - transição entre páginas: pincelada + kanji da página de destino
   - revelar ao rolar
   ========================================================== */
(() => {
  "use strict";
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const veioDoNFC = new URLSearchParams(location.search).has("nfc");
  const poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const urlSite = (D.contato.site || (location.origin + location.pathname)).trim();
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const urlSegura = (u) => /^(https?:|mailto:|tel:)/i.test(u || "") ? u : "";
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const formacao = [D.curso, D.faculdade].filter(Boolean).join(" · ");
  const trabalho = D.projetosTrabalho || [];

  // as páginas do site (ordem do menu)
  const PAGINAS = [
    { arq: "index.html", id: "inicio", kanji: "鬼", nome: "início", cor: "#9b5cff", ancora: "superficie" },
    { arq: "sobre.html", id: "sobre", kanji: "道", nome: "sobre", cor: "#c8281e", ancora: "terra" },
    { arq: "projetos.html", id: "projetos", kanji: "魂", nome: "projetos", cor: "#3aa0ff", ancora: "cavernas" },
    { arq: "skills.html", id: "skills", kanji: "技", nome: "skills", cor: "#7dff3a", ancora: "bunker" },
    { arq: "certificados.html", id: "certificados", kanji: "証", nome: "certificados", cor: "#b3161b", ancora: "abismo" },
  ];
  // a secreta fica fora do menu, mas usa a mesma transição (vermelha e preta)
  const URA = { arq: "ura.html", id: "ura", kanji: "裏", nome: "裏", cor: "#e8322b" };
  const TODAS = [...PAGINAS, URA];
  // portal torii (desenho nosso): aparece no rodapé quando acha os 8 segredos
  const TORII = `<svg viewBox="0 0 64 56" aria-hidden="true"><g fill="#e8322b" stroke="#000" stroke-width="2.4" stroke-linejoin="round"><path d="M14 16h7v38h-7zM43 16h7v38h-7z"/><path d="M7 24h50v6H7z"/><path d="M2 7Q32 1 62 7l-2 7Q32 9 4 14z"/><path d="M9 14h46v5H9z"/><path d="M29 19h6v5h-6z"/></g></svg>`;
  const pagina = document.body.dataset.pagina || "inicio";
  // v4 "Descida": tudo numa página só; ir a uma "página" é descer até o mundo dela
  const unica = document.body.classList.contains("descida");
  const arqDe = (href) => { try { const u = new URL(href, location.href); return u.origin === location.origin ? (u.pathname.split("/").pop() || "index.html") : null; } catch { return null; } };

  // enfeites automáticos só andam quando estão na tela
  const naTela = {};
  const vigia = new IntersectionObserver((ents) => ents.forEach((e) => { naTela[e.target.id] = e.isIntersecting; }));
  const ve = (id) => naTela[id] && !document.hidden;

  // carregador único do gerador de QR (o crachá 3D usa o mesmo)
  let qrPromessa = null;
  const carregaQR = () => qrPromessa || (qrPromessa = window.qrcode ? Promise.resolve() : new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
    s.onload = ok; s.onerror = () => { qrPromessa = null; erro(new Error("QR indisponível")); };
    document.head.appendChild(s);
  }));

  /* ===================================================== PEÇAS COMUNS (injetadas) */
  document.title = pagina === "inicio" ? `${D.nome} · portfólio` : `${TODAS.find((p) => p.id === pagina)?.nome || ""} · ${D.nomeCurto || D.nome}`;
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="rodape" id="contato">
    <p class="chamada">bora trocar ideia?</p>
    <div class="redes">${D.redes.map((r) => {
      const u = urlSegura(r.url), mostra = u.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, "").replace(/\/$/, "");
      return `<a class="rede" href="${esc(u)}" target="_blank" rel="noopener"><span class="ic">${esc(r.icone)}</span><span>${esc(r.nome)}<small>${esc(mostra)}</small></span></a>`;
    }).join("")}</div>
    ${document.getElementById("fundo") ? "" : `<div class="muro-mini" id="muro-mini" aria-hidden="true"><span>muro livre: toque para pixar</span></div>`}
    <p>psst… aperte <kbd>Ctrl</kbd>+<kbd>K</kbd> ou toque 5× no logo.</p>
    <div class="segredo-linha">
      <span class="selo" id="selo" title="segredos achados"><b>鬼</b><span id="selo-n">0/8</span></span>
      <a class="torii" id="torii" href="ura.html" hidden aria-label="Entrar no lado B">${TORII}</a>
    </div>
    <p class="mini">© ${new Date().getFullYear()} ${esc(D.nome)}</p>
  </footer>
  <div class="umbrella" id="umbrella" hidden aria-live="assertive"></div>
  <div class="modal" id="modal-qr" hidden>
    <div class="modal-caixa">
      <button class="fechar" data-fecha type="button" aria-label="Fechar">×</button>
      <p class="modal-tit">sem NFC? aponta a câmera:</p>
      <div id="qr" class="qr"></div>
      <p class="mini" id="qr-url"></p>
      <button class="btn ciano" id="btn-share" type="button">Compartilhar link</button>
    </div>
  </div>
  <div class="modal" id="modal-term" hidden>
    <div class="terminal">
      <div class="term-barra"><span class="b r" data-fecha></span><span class="b a"></span><span class="b v"></span><em id="term-titulo">bash</em></div>
      <div class="term-corpo" id="term-corpo"></div>
      <form class="term-linha" id="term-form" autocomplete="off">
        <label id="term-prompt" for="term-in"></label>
        <input id="term-in" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="send">
      </form>
    </div>
  </div>
  <button class="disco" id="disco" type="button" aria-pressed="false" aria-label="Tocar música" title="música"><i></i></button>
  <nav class="menu9" id="menu9" aria-label="Menu rápido"><div class="menu9-grade" id="menu9-grade"></div></nav>
  <canvas id="matrix" aria-hidden="true"></canvas>
  <div id="toast" role="status"></div>
  <div id="trans" aria-hidden="true"><i></i><i></i><i></i><b></b></div>`);

  // topo: WPN desenhado e página atual marcada
  if (window.WPN) document.querySelectorAll(".wpn-svg").forEach((s) => { s.setAttribute("viewBox", `0 0 ${WPN.w} ${WPN.h}`); s.innerHTML = `<path d="${WPN.d}"/>`; });
  document.querySelectorAll(".topo nav a").forEach((a) => { if (arqDe(a.href) === (PAGINAS.find((p) => p.id === pagina)?.arq)) a.setAttribute("aria-current", "page"); });

  /* ===================================================== TRANSIÇÃO ENTRE PÁGINAS */
  const trans = $("#trans");
  const pintaTrans = (p) => { trans.style.setProperty("--cor", p.cor); trans.querySelector("b").textContent = p.kanji; };
  // chegou de outra página: começa coberto e revela
  const veio = sessionStorage.getItem("trans");
  if (veio) {
    sessionStorage.removeItem("trans");
    const p = TODAS.find((x) => x.id === veio);
    if (p && !poucoMovimento) {
      pintaTrans(p);
      trans.classList.add("cobre", "parado");
      requestAnimationFrame(() => requestAnimationFrame(() => { trans.classList.remove("parado"); trans.classList.replace("cobre", "revela"); }));
      setTimeout(() => trans.classList.remove("revela"), 900);
    }
  }
  function vaiPara(arq) {
    const p = TODAS.find((x) => x.arq === arq);
    if (!p || poucoMovimento) { location.href = arq; return; }
    sessionStorage.setItem("trans", p.id);
    pintaTrans(p);
    trans.classList.remove("revela"); trans.classList.add("cobre");
    setTimeout(() => { location.href = arq; }, 430);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const arq = arqDe(a.href);
    if (!arq || !TODAS.some((p) => p.arq === arq) || a.getAttribute("href").startsWith("#")) return;
    if (arq === (TODAS.find((p) => p.id === pagina)?.arq)) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); return; }
    e.preventDefault(); vaiPara(arq);
  });
  // voltar pelo navegador com a página guardada em cache: tira a cobertura
  addEventListener("pageshow", (e) => { if (e.persisted) trans.classList.remove("cobre", "revela"); });

  /* ===================================================== TOAST / MODAIS */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ===================================================== SEGREDOS (8 easter eggs, guardados só neste navegador) */
  const EGGS = [
    { id: "gogogo",   nome: "ゴゴゴ",              pista: "superfície: às vezes o melhor é ficar parado" },
    { id: "mascara",  nome: "máscara rachada",     pista: "superfície: o crachá não gosta de ficar virando" },
    { id: "enso",     nome: "ensō",                pista: "terra (120 m): o sol vermelho tem algo a dizer" },
    { id: "chamas",   nome: "chamas azuis",        pista: "cavernas (600 m): nem toda borboleta é só enfeite" },
    { id: "rabisco",  nome: "rostinho rabiscado",  pista: "bunker (1500 m): o escudo vazio é tímido, insista" },
    { id: "runas",    nome: "anel fechado",        pista: "abismo (3000 m): as runas pedem uma ordem" },
    { id: "metsu",    nome: "滅",                  pista: "lá no rodapé: pixe o muro até sair o kanji" },
    { id: "umbrella", nome: "guarda-chuva",        pista: "terminal: um laboratório guarda um guarda-chuva" },
  ];
  const lerAchados = () => { try { return JSON.parse(localStorage.getItem("eggs") || "[]").filter((id) => EGGS.some((e) => e.id === id)); } catch { return []; } };
  let achados = lerAchados();
  const completo = () => achados.length >= EGGS.length;
  function atualizaSelo(novo) {
    const selo = $("#selo"); if (!selo) return;
    $("#selo-n").textContent = `${achados.length}/${EGGS.length}`;
    selo.classList.toggle("tem", achados.length > 0);
    $("#torii").hidden = !completo();
    if (novo) { selo.classList.remove("carimba"); void selo.offsetWidth; selo.classList.add("carimba"); }
  }
  function achou(id) {
    const egg = EGGS.find((e) => e.id === id);
    if (!egg || achados.includes(id)) return false;
    achados = [...new Set([...lerAchados(), id])];
    try { localStorage.setItem("eggs", JSON.stringify(achados)); } catch { /* modo privado: vale só nesta visita */ }
    atualizaSelo(true);
    toast(completo() ? "8/8! o portal 裏 abriu no rodapé" : `segredo ${achados.length}/${EGGS.length}: ${egg.nome}`);
    conta(`egg-${id}`, "Easter egg");
    return true;
  }
  // outra aba achou algo: acompanha
  addEventListener("storage", (e) => { if (e.key === "eggs") { achados = lerAchados(); atualizaSelo(); } });

  // #7 nas páginas sem muro de fundo: um muro pequeno no rodapé (1 em 6 sai 滅)
  const TAGS = ["ERIK", "WPN", "鬼", "♛", "✦"];
  function pixaMini(e) {
    const muro = e.currentTarget, r = muro.getBoundingClientRect();
    const metsu = Math.random() < 1 / 6;
    const t = document.createElement("b");
    t.className = "tag-mini" + (metsu ? " metsu" : "");
    t.textContent = metsu ? "滅" : TAGS[(Math.random() * TAGS.length) | 0];
    t.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--g:${((Math.random() - .5) * 24).toFixed(0)}deg`;
    muro.appendChild(t);
    const tags = muro.querySelectorAll(".tag-mini");
    if (tags.length > 9) tags[0].remove();
    if (metsu) achou("metsu");
  }

  // #8 comando umbrella: guarda-chuva (imagem do Erik em arte/umbrella.webp; sem ela, um ☂ comum) + alerta de mentira
  function umbrella() {
    const u = $("#umbrella");
    u.innerHTML = `<span class="guarda" aria-hidden="true">☂</span>
      <p><b>ALERTA</b> vazamento no laboratório do subsolo. Mantenha a calma e não morda ninguém.</p>`;
    const img = new Image();
    img.onload = () => { img.className = "guarda"; img.alt = ""; u.querySelector(".guarda")?.replaceWith(img); };
    img.src = "arte/umbrella.webp";
    u.hidden = false;
    u.classList.remove("abre"); void u.offsetWidth; u.classList.add("abre");
    clearTimeout(umbrella.t);
    umbrella.t = setTimeout(() => { u.hidden = true; }, 4200);
    achou("umbrella");
  }
  function abre(sel) { $(sel).hidden = false; document.body.classList.add("travado"); }
  function fecha(m) { m.hidden = true; if (!document.querySelector(".modal:not([hidden])")) document.body.classList.remove("travado"); }
  document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m || e.target.hasAttribute("data-fecha")) fecha(m); }));
  atualizaSelo();
  $("#muro-mini")?.addEventListener("click", pixaMini);
  $("#umbrella").addEventListener("click", () => { $("#umbrella").hidden = true; });

  /* ===================================================== vCARD */
  function vcard() {
    const partes = D.nome.trim().split(/\s+/);
    const nome = partes.shift(), sobrenome = partes.join(" ");
    const v = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const linhas = [
      "BEGIN:VCARD", "VERSION:3.0",
      `N:${v(sobrenome)};${v(nome)};;;`, `FN:${v(D.nome)}`, `TITLE:${v(D.cargo)}`,
      D.contato.telefone && `TEL;TYPE=CELL:${D.contato.telefone.replace(/[^\d+]/g, "")}`,
      D.contato.email && `EMAIL;TYPE=INTERNET:${D.contato.email}`,
      `URL:${urlSite}`,
      ...D.redes.filter((r) => /^https?:/.test(r.url)).map((r) => `X-SOCIALPROFILE;TYPE=${v(r.nome.toLowerCase())}:${r.url}`),
      `NOTE:${v(formacao)}`, "END:VCARD",
    ].filter(Boolean);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([linhas.join("\r\n")], { type: "text/vcard;charset=utf-8" }));
    a.download = `${D.nome.replace(/\s+/g, "_")}.vcf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Contato salvo"); conta("salvou-contato", "Salvou contato");
  }

  /* ===================================================== QR */
  let qrPronto = false;
  function abreQR() {
    abre("#modal-qr");
    $("#qr-url").textContent = urlSite;
    if (qrPronto) return;
    $("#qr").textContent = "gerando…";
    carregaQR().then(() => {
      const q = window.qrcode(0, "M"); q.addData(urlSite); q.make();
      $("#qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      qrPronto = true;
    }, () => { $("#qr").textContent = "sem internet para gerar o QR"; });
  }
  $("#btn-share").addEventListener("click", async () => {
    if (navigator.share) { try { await navigator.share({ title: D.nome, url: urlSite }); } catch {} }
    else { await navigator.clipboard?.writeText(urlSite); toast("Link copiado"); }
  });

  /* ===================================================== MENU 9 PONTOS */
  const IC = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    pasta: '<path d="M3 6.5h6l2 2.5h10v10.5H3z"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    medalha: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    casa: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/>',
    term: '<path d="M4 6l6 6-6 6M12 18h8"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18v2M18 14h2"/>',
    add: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6 7-6s7 2 7 6M19 7v6M16 10h6"/>',
  };
  const ir = (arq) => () => { const a = document.createElement("a"); a.href = arq; document.body.appendChild(a); a.click(); a.remove(); };
  const irPag = (id) => () => {
    const p = TODAS.find((x) => x.id === id); if (!p) return;
    if (unica && p.ancora) { if (window.Descida) window.Descida.vai(p.ancora); else location.hash = p.ancora; return; }
    ir(p.ancora ? `index.html#${p.ancora}` : p.arq)();
  };
  const itens9 = [
    ["user", "sobre", irPag("sobre")], ["pasta", "projetos", irPag("projetos")], ["code", "skills", irPag("skills")],
    ["medalha", "certificados", irPag("certificados")], ["x", "fechar", null], ["casa", "início", irPag("inicio")],
    ["term", "terminal", () => abreTerminal()], ["qr", "QR code", () => abreQR()], ["add", "salvar contato", () => vcard()],
  ];
  const menu9 = $("#menu9"), grade9 = $("#menu9-grade");
  grade9.innerHTML = itens9.map(([ic, nome], i) => {
    const x = (i % 3) - 1, y = Math.floor(i / 3) - 1;
    return `<button type="button" class="${ic === "x" ? "centro" : ""}" style="--x:${x};--y:${y};--i:${i}" aria-label="${nome}" data-i="${i}"><svg viewBox="0 0 24 24">${IC[ic]}</svg></button>`;
  }).join("");
  const dica = document.createElement("span"); dica.className = "dica"; menu9.appendChild(dica);
  // fechado, os 9 pontinhos são só o ícone: o próprio menu recebe o foco/toque (alvo grande) e os botões ficam inertes
  function menu9Abre(sim) {
    menu9.classList.toggle("aberto", sim); menu9.setAttribute("aria-expanded", sim);
    grade9.inert = !sim; menu9.tabIndex = sim ? -1 : 0;
    if (!sim) dica.classList.remove("on"); else grade9.querySelector("button")?.focus({ preventScroll: true });
  }
  grade9.inert = true; menu9.tabIndex = 0;
  menu9.addEventListener("keydown", (e) => {
    if (!menu9.classList.contains("aberto") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); menu9Abre(true); }
    if (e.key === "Escape" && menu9.classList.contains("aberto")) { menu9Abre(false); menu9.focus(); }
  });
  menu9.addEventListener("click", (e) => {
    if (!menu9.classList.contains("aberto")) { menu9Abre(true); return; }
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const [, nome, acao] = itens9[+b.dataset.i];
    menu9Abre(false);
    if (acao) { acao(); conta(`menu-${nome}`, "Menu 9 pontos"); }
  });
  grade9.addEventListener("pointerover", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b || !menu9.classList.contains("aberto")) return;
    dica.textContent = itens9[+b.dataset.i][1]; dica.classList.add("on");
  });
  document.addEventListener("click", (e) => { if (!menu9.contains(e.target)) menu9Abre(false); });

  /* ===================================================== MÚSICA (musica.js só carrega quando precisa) */
  const disco = $("#disco");
  let musicaPromessa = null;
  const carregaMusica = () => musicaPromessa || (musicaPromessa = new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = "musica.js"; s.onload = ok; s.onerror = () => { musicaPromessa = null; erro(new Error("música indisponível")); };
    document.head.appendChild(s);
  }));
  document.addEventListener("musica", (e) => {
    disco.classList.toggle("girando", e.detail);
    disco.setAttribute("aria-pressed", String(e.detail));
    disco.setAttribute("aria-label", e.detail ? "Desligar música" : "Tocar música");
  });
  async function alternaMusica() {
    try { await carregaMusica(); } catch { toast("não deu para carregar a música"); return; }
    if (window.Musica.tocando) window.Musica.para();
    else { const ok = await window.Musica.toca(); if (ok) conta("musica-ligada", "Música"); }
  }
  disco.addEventListener("click", alternaMusica);
  // ligou numa página: continua na próxima (o navegador pode pedir um toque antes de soar)
  if (sessionStorage.getItem("musica") === "on") carregaMusica().then(async () => {
    if (await window.Musica.toca()) return;
    const tenta = (e) => {
      ["pointerdown", "keydown"].forEach((ev) => removeEventListener(ev, tenta, true));
      if (!disco.contains(e.target) && sessionStorage.getItem("musica") === "on") window.Musica.toca();
    };
    ["pointerdown", "keydown"].forEach((ev) => addEventListener(ev, tenta, true));
  }).catch(() => {});

  /* ===================================================== TERMINAL */
  const corpo = $("#term-corpo"), inp = $("#term-in");
  const prompt = `${D.usuario}@portfolio:~$`;
  $("#term-prompt").textContent = prompt;
  $("#term-titulo").textContent = `${D.usuario}@portfolio — bash`;
  const hist = []; let hi = 0, termIniciado = false;
  const out = (html, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight; };
  const lista = (arr) => arr.map((p) => `  <span class="ok">▸</span> ${esc(p.titulo)} <span class="fraco">[${esc((p.tags || []).join(", "))}]</span>${urlSegura(p.repo || p.link) ? ` <a href="${esc(p.repo || p.link)}" target="_blank" rel="noopener">↗</a>` : ""}`).join("\n");
  const cd = (alvo) => {
    const p = (completo() ? TODAS : PAGINAS).find((x) => x.id === alvo || x.nome === alvo || (alvo === "~" && x.id === "inicio"));
    if (!p) { out(`cd: página não encontrada: ${esc(alvo)} — tente <span class="ok">ls</span>`, "erro"); return; }
    fecha($("#modal-term")); irPag(p.id)();
  };
  const cmds = {
    help: () => out(`comandos disponíveis:
  <span class="ok">ls</span>           mundos do site
  <span class="ok">cd</span> <span class="fraco">mundo</span>      descer até um mundo (ex.: cd projetos)
  <span class="ok">sobre</span>        quem sou eu
  <span class="ok">experiencia</span>  onde trabalhei
  <span class="ok">projetos</span>     todos os projetos
  <span class="ok">skills</span>       conhecimentos
  <span class="ok">certificados</span> certificados
  <span class="ok">redes</span>        redes sociais
  <span class="ok">contato</span>      salvar meu contato (vCard)
  <span class="ok">qr</span>           mostrar QR code
  <span class="ok">intro</span>        rever a introdução
  <span class="ok">segredos</span>     quantos easter eggs você achou
  <span class="ok">musica</span>       liga ou desliga a trilha
  <span class="ok">matrix</span>       ...
  <span class="ok">clear</span>        limpar  ·  <span class="ok">exit</span> sair`),
    whoami: () => out(`${esc(D.nome)} — ${esc(D.cargo)}`, "info"),
    sobre: () => out(`<span class="info">${esc(D.nome)}</span>\n${esc(D.cargo)} · ${esc(formacao)}\n📍 ${esc(D.cidade)}\n\n${esc(D.bio)}`),
    projetos: () => { cmds.faculdade(); cmds.pessoais(); cmds.trabalho(); },
    trabalho: () => out(`<span class="info">~/projetos/trabalho</span>\n${trabalho.map((p) => `  <span class="ok">▸</span> ${esc(p.titulo)} <span class="fraco">@ ${esc(p.empresa)}</span>`).join("\n")}`),
    experiencia: () => out((D.experiencia || []).map((e) => `<span class="info">${esc(e.cargo)} @ ${esc(e.empresa)}</span> <span class="fraco">(${esc(e.periodo)})</span>\n${e.itens.map((t) => "  ▸ " + esc(t)).join("\n")}`).join("\n\n")),
    faculdade: () => out(`<span class="info">~/projetos/faculdade</span>\n${lista(D.projetosFaculdade)}`),
    pessoais: () => out(`<span class="info">~/projetos/pessoais</span>\n${lista(D.projetosPessoais)}`),
    skills: () => out(D.conhecimentos.map((g) => `<span class="info">${esc(g.grupo)}</span>\n  ${g.itens.map(esc).join("  ·  ")}`).join("\n")),
    certificados: () => out(D.certificados.map((c) => `  <span class="ok">✔</span> ${esc(c.ano)}  ${esc(c.titulo)} <span class="fraco">— ${esc(c.emissor)}</span>`).join("\n")),
    redes: () => out(D.redes.map((r) => `  ${esc(r.nome.padEnd(10))} <a href="${esc(urlSegura(r.url))}" target="_blank" rel="noopener">${esc(r.url.replace(/^(https?:\/\/(www\.)?|mailto:)/, ""))}</a>`).join("\n")),
    contato: () => { out("gerando vCard…", "ok"); vcard(); },
    qr: () => { fecha($("#modal-term")); abreQR(); },
    intro: () => {
      fecha($("#modal-term"));
      if (window.Abertura) window.Abertura.roda(true);
      else { sessionStorage.setItem("querIntro", "1"); ir("index.html")(); }
    },
    matrix: () => { out("wake up, neo…", "ok"); matrix(); },
    clear: () => { corpo.innerHTML = ""; },
    exit: () => fecha($("#modal-term")),
    sudo: () => out("permissão negada: este incidente será reportado 🚨", "erro"),
    ls: () => out((completo() ? TODAS : PAGINAS).map((p) => `  <span class="ok">${p.kanji}</span> ${p.id}${(unica ? p.ancora === window.Descida?.bioma : p.id === pagina) ? ' <span class="fraco">← você está aqui</span>' : ""}`).join("\n"), "info"),
    cd: (arg) => cd(arg || "~"),
    pwd: () => out(`~/${pagina === "inicio" ? "" : pagina}`),
    date: () => out(new Date().toLocaleString("pt-BR")),
    segredos: () => out(`<span class="info">鬼 ${achados.length}/${EGGS.length} segredos</span>\n` + EGGS.map((e) => achados.includes(e.id)
      ? `  <span class="ok">✔</span> ${esc(e.nome)}`
      : `  <span class="fraco">?  ${esc(e.pista)}</span>`).join("\n")
      + (completo() ? '\n\no portal está aberto: <span class="ok">cd ura</span>' : "")),
    musica: () => { out("alternando a trilha… 🎧", "ok"); alternaMusica(); },
    umbrella: () => { out("abrindo protocolo do laboratório…", "erro"); fecha($("#modal-term")); umbrella(); },
    ping: () => out("PING portfolio: 64 bytes, tempo=0.42ms — tô aqui 👋", "ok"),
  };
  const apelidos = { ajuda: "help", "?": "help", cls: "clear", sair: "exit", quit: "exit", about: "sobre", exp: "experiencia", "experiência": "experiencia", certs: "certificados", social: "redes", vcard: "contato" };
  function executa(linha) {
    const c = linha.trim().toLowerCase();
    out(`<span class="ok">${esc(prompt)}</span> ${esc(linha)}`);
    if (!c) return;
    hist.push(linha); hi = hist.length;
    const [cab, ...resto] = c.split(/\s+/);
    const nome = apelidos[c] || apelidos[cab] || cab;
    const f = cmds[nome];
    f ? f(resto.join(" ")) : out(`comando não encontrado: ${esc(c)} — digite <span class="ok">help</span>`, "erro");
    conta(`terminal-${f ? nome : "desconhecido"}`, "Terminal");
  }
  $("#term-form").addEventListener("submit", (e) => { e.preventDefault(); executa(inp.value); inp.value = ""; });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; e.preventDefault(); }
    if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(cmds).filter((k) => k.startsWith(inp.value)); if (m.length === 1) inp.value = m[0]; else if (m.length) out(m.join("  "), "fraco"); }
  });
  function abreTerminal() {
    abre("#modal-term");
    if (!termIniciado) {
      termIniciado = true;
      out(`<span class="ok">portfolio-os</span> v4.0 descida  ·  ${new Date().toLocaleDateString("pt-BR")}\nVocê achou o terminal secreto 🕵️  Digite <span class="ok">help</span> para começar.\n`);
      conta("terminal-aberto", "Abriu terminal");
    }
    setTimeout(() => inp.focus(), 50);
  }
  addEventListener("keydown", (e) => {
    const atalho = e.key === "`" || (e.key === "Dead" && e.code === "BracketLeft" && e.shiftKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k");
    if (atalho && $("#modal-term").hidden) { e.preventDefault(); abreTerminal(); }
    if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(fecha);
  });
  let toques = 0, tq, longo = 0, foiLongo = false;
  // toque longo no logo: rever a abertura completa (no Início roda aqui; nas outras páginas vai para lá)
  const logo = $("#logo");
  logo?.addEventListener("pointerdown", () => {
    foiLongo = false; clearTimeout(longo);
    longo = setTimeout(() => {
      foiLongo = true; toques = 0;
      if (window.Abertura) window.Abertura.roda(true);
      else { sessionStorage.setItem("querIntro", "1"); ir("index.html")(); }
    }, 700);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => logo?.addEventListener(ev, () => clearTimeout(longo)));
  logo?.addEventListener("contextmenu", (e) => e.preventDefault());
  logo?.addEventListener("click", (e) => {
    if (foiLongo) { foiLongo = false; e.preventDefault(); return; }
    toques++; clearTimeout(tq); tq = setTimeout(() => (toques = 0), 1500);
    if (toques >= 5) { toques = 0; e.preventDefault(); abreTerminal(); }
  });

  /* ===================================================== MATRIX */
  function matrix() {
    const m = $("#matrix"), c = m.getContext("2d");
    m.width = innerWidth; m.height = innerHeight;
    const tam = 16, cols = Math.ceil(m.width / tam), y = Array(cols).fill(0).map(() => Math.random() * -50);
    const ch = "アイウエオカキクケコサシスセソ01ABCDEF<>/{}";
    m.classList.add("on"); fecha($("#modal-term"));
    const fim = performance.now() + 5000;
    (function f(t) {
      c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(0, 0, m.width, m.height);
      c.fillStyle = "#00ffa3"; c.font = `${tam}px monospace`;
      y.forEach((v, i) => { c.fillText(ch[(Math.random() * ch.length) | 0], i * tam, v * tam); y[i] = v * tam > m.height && Math.random() > .97 ? 0 : v + 1; });
      if (t < fim) requestAnimationFrame(f);
      else { m.classList.remove("on"); setTimeout(() => c.clearRect(0, 0, m.width, m.height), 700); }
    })(performance.now());
  }

  /* ===================================================== REVELAR AO ROLAR */
  const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visivel");
    e.target.querySelectorAll("[data-conta]").forEach((b) => {
      const alvo = +b.dataset.conta, ini = performance.now();
      (function f(t) { const p = Math.min(1, (t - ini) / 1200); b.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(ini);
    });
    obs.unobserve(e.target);
  }), { threshold: 0.15 });
  const observaRevela = () => document.querySelectorAll(".revela:not(.visivel)").forEach((s) => obs.observe(s));

  /* ===================================================== CONTADOR (GoatCounter) */
  function conta(caminho, titulo) {
    if (window.goatcounter?.count) window.goatcounter.count({ path: caminho, title: titulo, event: true });
  }
  if (D.goatcounter && /^[a-z0-9-]+$/i.test(D.goatcounter) && !/^(localhost|127\.|file)/.test(location.hostname || "file")) {
    const s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${D.goatcounter}.goatcounter.com/count`;
    s.onload = () => { if (veioDoNFC) conta("toque-nfc", "Toque no NFC"); };
    document.head.appendChild(s);
  }

  // usado pelos scripts de cada página (paginas/*.js) e pelo crachá 3D
  window.urlSite = urlSite;
  window.carregaQR = carregaQR;
  window.P = { achou, achados: () => [...achados], completo, D, $, esc, urlSegura, dorme, toast, abre, fecha, conta, vcard, abreQR, abreTerminal, vigia, ve, poucoMovimento, veioDoNFC, urlSite, trabalho, formacao, PAGINAS, pagina, observaRevela };
  addEventListener("DOMContentLoaded", observaRevela);
})();
