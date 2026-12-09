# Cartão de visita NFC + portfólio

## 1. Colocar seus dados
Edite só o **`dados.js`**: nome, bio, projetos, certificados, redes e telefone.
Para ver como ficou, abra o preview `portfolio-nfc` (Node, porta 5180).

> A pasta `.dev` só serve para testar no PC. Não precisa ir para o GitHub.

## 2. Publicar de graça no GitHub Pages
1. Crie uma conta em github.com, se ainda não tiver.
2. Crie um repositório chamado **exatamente** `SEUUSUARIO.github.io`, público.
3. Em **Add file → Upload files**, envie `index.html`, `style.css`, `app.js` e `dados.js`.
4. Em **Settings → Pages**, deixe a branch `main` com a pasta `/ (root)`.
5. Em 1 ou 2 minutos o site abre em `https://SEUUSUARIO.github.io/`.
6. Volte no `dados.js` e coloque esse endereço em `contato.site` (é o que vai no QR e no vCard).

## 3. Gravar a tag NFC
- **Compre:** um adesivo ou cartão **NTAG215** (ou NTAG213). Se for colar na capinha do celular, use um **anti-metal**.
- **Grave:** instale o app **NFC Tools** (Android ou iPhone) → *Escrever* → *Adicionar registro* → *URL* →
  `https://SEUUSUARIO.github.io/?nfc=1` → *Escrever* → encoste a tag.
- O `?nfc=1` faz a intro mostrar "tag detectada" e o aviso "conectado via NFC", e também separa no contador quem chegou pelo toque.
- **Trave a tag** depois de testar (NFC Tools → Outras → *Bloquear tag*) para ninguém regravar. Essa trava **não tem volta**.

> Hoje o celular sozinho não funciona como tag: o iPhone não permite e o Android tirou o "Android Beam". Por isso usamos o adesivo.
> iPhone lê tags sozinho a partir do XR. Android precisa estar com o NFC ligado.

## 4. QR de reserva
Para quem não tem NFC: abra o seu site → **QR code** e mostre a tela. Para o verso de um cartão impresso, tire um print desse QR.

## 5. Contador de visitas
1. Crie uma conta grátis em **goatcounter.com** e escolha um código (ex.: `seunome`).
2. Coloque esse código em `goatcounter:` no `dados.js` e publique de novo.
3. Veja os números em `https://seunome.goatcounter.com`. Aparecem separados:
   - **toque-nfc**: quem chegou encostando o celular
   - **salvou-contato**: quem salvou seu contato
   - **terminal-***: quem achou o terminal e o que digitou

O contador não roda no PC (localhost), só no site publicado.

## Easter eggs
- **Terminal:** botão `>_ terminal`, **Ctrl+K**, ou **5 toques no logo**.
  Comandos: `help`, `sobre`, `projetos`, `skills`, `certificados`, `redes`, `contato`, `qr`, `intro`, `matrix`, `sudo`...
- A intro aparece uma vez por visita. Quem chega pela tag NFC vê sempre.
