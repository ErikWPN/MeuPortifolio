# Portfólio do Erik (v4 "Descida")

Site estático em HTML, CSS e JS, sem build. Usa Three.js 0.170 (`mundo3d.js`), GSAP 3.13 com ScrambleText e Lenis.
A Vercel publica sozinha a branch `main` em https://erik-wpn-portfolio.vercel.app/.

## Regras
- Fale sempre em português, com o Erik e nos commits.
- Commit só local, direto na `main`. **Quem dá `git push` é o Erik.** O gancho `.claude/hooks/bloqueia-push.js` barra o push.
  Termine o relatório com `git push origin main` num bloco powershell.
- Os dados (nome, projetos, certificados, redes, multiverso) ficam todos em `dados.js`.
- Não desenhe arte em SVG. Imagem nova sai de `ferramentas/gerar-imagem.mjs` (Gemini, chave em variável de ambiente; nunca mostre a chave). O limite de gasto quem controla é o Erik.
- Personagens e logos de terceiros: use só as imagens que o próprio Erik colocou na pasta.
- `artes/` guarda os originais e não vai para o site. Os recortes usados ficam em `arte/`.

## Conferir antes de commitar
- Prévia: launch config `portfolio-nfc`, porta 5180 (`.dev/servidor.js`).
- Meça em 375 px e em 1366 px: sem rolagem lateral (`scrollWidth`), sem erro no console, alvos de toque com pelo menos 44 px.
- A página do multiverso (`ura.html`) só abre com os 7 segredos em `localStorage.eggs`. Teste também trancada (`body.trancado`).
- Respeite `prefers-reduced-motion` em toda animação nova.
