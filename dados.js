/* =====================================================================
   SEUS DADOS — é só editar este arquivo. O resto do site se monta sozinho.
   Dica: mantenha as aspas e as vírgulas. Para remover um item, apague
   o bloco { ... } inteiro dele.
   ===================================================================== */
window.PORTFOLIO = {
  nome: "Erik Wesley Pereira do Nascimento",
  nomeCurto: "Erik Wesley",           // usado em destaque (topo e intro)
  usuario: "erik",                    // aparece no terminal: erik@portfolio:~$
  cargo: "Analista de TI N2",
  foto: "",                           // foto do crachá, ex.: "img/foto.jpg" (vazio = moldura "sua foto")
  curso: "Ciência da Computação",
  faculdade: "UniFecaf",               // nome da faculdade (vazio = não aparece)
  cidade: "São Paulo, SP",
  frases: [                           // frases que se revezam embaixo do nome
    "Futuro Engenheiro de Software",
    "Full Stack Developer em formação",
    "Java • C# • .NET • React",
    "Analista de TI N2",
  ],
  bio: "Analista de TI N2 na Lojas Torra, onde desenvolvo ferramentas internas e automações em C#/.NET, Java (Spring Boot), Python e PowerShell que eliminam tarefas repetitivas do suporte. Sou ponto de escalonamento técnico do N1 e curso Ciência da Computação na UniFecaf (conclusão em 2027), com foco em desenvolvimento de software.",

  contato: {
    telefone: "+55 11 91617-0602",
    email: "erikwesley16@gmail.com",
    site: "https://erik-wpn-portfolio.vercel.app/",  // endereço final do site (o mesmo da tag NFC)
  },

  // icone: in | gh | ig | wa | @ | yt | x | (qualquer texto curto)
  redes: [
    { nome: "LinkedIn",  icone: "in", url: "https://www.linkedin.com/in/erik-wpn/" },
    { nome: "GitHub",    icone: "gh", url: "https://github.com/ErikWPN" },
    { nome: "Instagram", icone: "ig", url: "https://www.instagram.com/wpnyne/" },
    { nome: "WhatsApp",  icone: "wa", url: "https://wa.me/5511916170602" },
    { nome: "E-mail",    icone: "@",  url: "mailto:erikwesley16@gmail.com" },
  ],

  // Experiência profissional (mais recente primeiro)
  experiencia: [
    {
      cargo: "Analista de TI N2", empresa: "Lojas Torra", periodo: "2024 – atual",
      itens: [
        "Desenvolvo ferramentas internas, sistemas e scripts de ponta a ponta em C#, .NET, Java (Spring Boot), Python, JavaScript e PowerShell.",
        "Ponto focal técnico e de escalonamento do N1, com mentoria e apoio em incidentes complexos.",
        "Conduzo tecnicamente projetos da área: solução em código, documentação e processos.",
        "Sustento sistemas de varejo (Linx, SAP, Zanthus, PDA, Callflex), redes e dispositivos via MDM.",
        "Time ágil: backlog técnico, conformidades e homologação de entregas de fornecedores.",
      ],
    },
    {
      cargo: "Estagiário de TI", empresa: "Brico Bread", periodo: "abr – set 2024",
      itens: [
        "Soluções low-code para RH e estoque.",
        "Parametrização do sistema TOTVS.",
        "Projetos de segurança da informação e compliance.",
      ],
    },
  ],

  projetosFaculdade: [
    {
      titulo: "G.E.R.A.L.D.O., robô hospitalar autônomo",
      descricao: "Projeto integrador da IMR ExpoTech 2026: robô simulado no Gazebo que leva medicamentos da farmácia aos leitos, desvia de obstáculos e atualiza o estoque, com API e painel web para pedir e acompanhar as entregas.",
      tags: ["ROS 2", "FastAPI", "React", "Blender"],
      link: "",
      repo: "https://github.com/VCPC-UniFECAF/geraldo",
    },
    {
      titulo: "Fitbrother",
      descricao: "App de nutrição com IA: a pessoa fala ou escreve o que comeu, no app ou no WhatsApp, e a IA identifica os alimentos e calcula os macros, com sequência de dias e ranking entre amigos.",
      tags: ["React Native", "TypeScript", "Supabase", "IA"],
      link: "https://fitbrother-iota.vercel.app",
      repo: "https://github.com/FitBrother/fitbrother",
    },
    {
      titulo: "Otimização de traçado na F1",
      descricao: "Simulação em Python da melhor linha de corrida em Interlagos, Mônaco, Silverstone e Spa, com mapas de calor, animação da volta e um site para comparar os traçados.",
      tags: ["Python", "Otimização", "Simulação"],
      link: "https://f1-optimization.vercel.app",
      repo: "https://github.com/VCPC-UniFECAF/f1_optimization",
    },
    {
      titulo: "Firedash",
      descricao: "Dashboard de análise do mercado de ações feito em equipe, com landing page, protótipo no Figma e gestão no Jira com Scrum.",
      tags: ["Python", "Pandas", "Streamlit"],
      link: "",
      repo: "https://github.com/VCPC-UniFECAF/firedash",
    },
    {
      titulo: "ExpoFlix",
      descricao: "App de cinema para celular: catálogo de filmes consumindo uma API, feito na disciplina de desenvolvimento mobile.",
      tags: ["React Native", "Expo", "TypeScript"],
      link: "",
      repo: "https://github.com/ErikWPN/expoFlix---MobileDevelopment",
    },
    {
      titulo: "Jogo de plataforma",
      descricao: "Jogo de plataforma 2D feito na Godot para a disciplina de desenvolvimento de jogos: fases, sprites e scripts próprios.",
      tags: ["Godot", "GDScript"],
      link: "",
      repo: "https://github.com/ErikWPN/platform-GameDevelopmente",
    },
    {
      titulo: "Estudo de caso SolarWinds",
      descricao: "Trabalho de testes de intrusão analisando o ataque à cadeia de suprimentos da SolarWinds, em cinco entregas.",
      tags: ["Segurança", "Pentest"],
      link: "",
      repo: "https://github.com/VCPC-UniFECAF/pentest",
    },
  ],

  projetosPessoais: [
    {
      titulo: "TI para Leigos: site e reservas",
      descricao: "Site da minha mentoria para quem quer entrar na TI: escolha da turma, reserva com Pix e acompanhamento, e um painel para confirmar pagamentos e gerenciar as turmas.",
      tags: ["Java", "Spring Boot", "React", "PostgreSQL"],
      link: "",
      repo: "https://github.com/ErikWPN/Projeto-Aula",
    },
    {
      titulo: "GameHub",
      descricao: "API REST de uma loja de jogos com busca e filtros por gênero e plataforma, e uma vitrine em JavaScript puro com destaques, filtros e detalhes de cada jogo.",
      tags: ["Java", "Spring Boot", "JavaScript"],
      link: "",
      repo: "https://github.com/ErikWPN/SpringbootAPI-Java.lab",
    },
    {
      titulo: "Capivara Shop",
      descricao: "Loja virtual de ursinhos de capivara com login, cadastro de clientes e produtos, API em FastAPI e banco SQLite.",
      tags: ["Python", "FastAPI", "SQLite"],
      link: "",
      repo: "https://github.com/ErikWPN/Projeto-python-FastAPI",
    },
    {
      titulo: "API de filmes",
      descricao: "API em ASP.NET com Entity Framework para cadastrar e consultar filmes, com migrations e DTOs.",
      tags: ["C#", ".NET", "Entity Framework"],
      link: "",
      repo: "https://github.com/ErikWPN/CSharp.lab-API-para-Filmes",
    },
    {
      titulo: "Consulta de CEP",
      descricao: "Programa em Java que consulta um CEP numa API externa e devolve o endereço, tratando CEP inválido ou inexistente.",
      tags: ["Java", "API REST", "JSON"],
      link: "",
      repo: "https://github.com/ErikWPN/java-lab-api-cep",
    },
    {
      titulo: "SoundVibe",
      descricao: "Programa de console em C# para registrar bandas, dar notas e ver a média de cada uma, feito enquanto aprendia a linguagem e o .NET.",
      tags: ["C#", ".NET"],
      link: "",
      repo: "https://github.com/ErikWPN/csharp.lanb",
    },
    {
      titulo: "Java Lab",
      descricao: "Laboratório de estudos em Java: orientação a objetos, coleções, arquivos e pequenos sistemas.",
      tags: ["Java", "POO"],
      link: "",
      repo: "https://github.com/ErikWPN/java-lab",
    },
    {
      titulo: "Primeiro app em Next.js",
      descricao: "Ponto de partida em Next.js e TypeScript, publicado na Vercel.",
      tags: ["Next.js", "TypeScript"],
      link: "https://nextjs-boilerplate-taupe-theta-80.vercel.app",
      repo: "https://github.com/ErikWPN/nextjs-boilerplate",
    },
    {
      titulo: "Este cartão NFC",
      descricao: "Você encostou o celular e chegou aqui. Site estático, intro animada e terminal escondido.",
      tags: ["HTML", "CSS", "JS", "NFC"],
      link: "",
      repo: "https://github.com/ErikWPN/MeuPortifolio",
    },
  ],

  // Projetos de trabalho: aparecem sem botão de acesso, só para você explicar o que fez.
  // status (opcional) aparece como selo no card, ex.: "em desenvolvimento"
  projetosTrabalho: [
    {
      empresa: "Lojas Torra",
      titulo: "Servidor de imagens para formatação de máquinas via PXE",
      descricao: "Servidor Linux que faz boot pela rede (PXE) e aplica imagens do Windows, com painel web em Python para os técnicos escolherem a imagem, acompanharem e formatarem várias máquinas em lote.",
      tags: ["Linux", "Python", "PXE"],
    },
    {
      empresa: "Lojas Torra",
      titulo: "Portal web de TI com intranet dos técnicos",
      descricao: "Portal que roda dentro do servidor de imagens, com áreas por perfil de acesso: intranet dos técnicos, manutenção do servidor e ferramentas do dia a dia.",
      tags: ["Python", "React", "MySQL"],
    },
    {
      empresa: "Lojas Torra",
      titulo: "Provisionamento pós-imagem do Windows 11",
      descricao: "Aplicação .NET que roda depois do restore da imagem e instala os softwares e configura a máquina sozinha, com os instaladores embutidos num único executável e log de cada etapa.",
      tags: [".NET", "C#", "Windows 11"],
    },
    {
      empresa: "Lojas Torra",
      titulo: "Cliente desktop do Office web com WebView2",
      descricao: "Aplicativo que abre o Office web como programa instalado para usuários sem licença desktop e envia os arquivos para a nuvem via API REST, já que a sincronização do OneDrive é bloqueada por política.",
      tags: [".NET", "API REST", "WebView2"],
      status: "em desenvolvimento",
    },
    {
      empresa: "Lojas Torra",
      titulo: "Limpeza automática do inventário no OCS Inventory",
      descricao: "Rotina mensal no banco MariaDB, rodando num servidor Linux, que identifica máquinas fora de uso e as arquiva em duas fases, mantendo o inventário e os relatórios confiáveis.",
      tags: ["MariaDB", "SQL", "Linux"],
    },
    {
      empresa: "Lojas Torra",
      titulo: "Sistema de laudos técnicos",
      descricao: "Sistema em Python para os técnicos emitirem laudos padronizados dos equipamentos que passam pela manutenção.",
      tags: ["Python"],
    },
    {
      empresa: "Lojas Torra",
      titulo: "Checklist de visita técnica às lojas",
      descricao: "Formulário low-code no Microsoft Forms com seções por departamento e um fluxo completo no Power Automate, com funções, que gera o relatório em PDF e envia por e-mail.",
      tags: ["Low-code", "Microsoft Forms", "Power Automate"],
    },
    {
      empresa: "Brico Bread",
      titulo: "Aplicações low-code para RH e estoque",
      descricao: "Apps e fluxos low-code que digitalizaram processos que antes eram em papel ou planilha nos setores de RH e estoque.",
      tags: ["Power Apps", "Power Automate", "Microsoft Forms"],
    },
    {
      empresa: "Brico Bread",
      titulo: "Parametrização do ERP TOTVS Datasul",
      descricao: "Configuração de cadastros, parâmetros e regras do ERP TOTVS Datasul para os processos da empresa.",
      tags: ["TOTVS Datasul", "ERP"],
    },
    {
      empresa: "Brico Bread",
      titulo: "Segurança da informação e compliance",
      descricao: "Apoio em projetos de segurança da informação e adequação a normas de compliance.",
      tags: ["Segurança da informação", "Compliance"],
    },
  ],

  conhecimentos: [
    { grupo: "Back-end",            itens: ["C#", ".NET / ASP.NET Core", "Java", "Spring Boot", "Python", "APIs REST", "Entity Framework"] },
    { grupo: "Front-end",           itens: ["JavaScript", "TypeScript", "React", "Angular", "HTML", "CSS"] },
    { grupo: "Dados",               itens: ["SQL", "MySQL", "PostgreSQL", "MongoDB"] },
    { grupo: "DevOps & Ferramentas", itens: ["Git", "Docker", "CI/CD", "TDD", "Node.js", "Swagger", "Postman"] },
    { grupo: "Infra & Operação",    itens: ["PowerShell", "Redes", "MDM", "ITSM", "Scrum / Kanban", "Integração entre sistemas"] },
  ],

  // Teclado 3D da seção de conhecimentos. nivel: "dia a dia" ou "em desenvolvimento".
  // logo: csharp dotnet java spring python powershell js ts react angular html css node mysql postgres mongo git github docker linux windows postman swagger vscode
  // resumo e topicos aparecem no painel que abre ao tocar na tecla (rascunho: revise!)
  teclado: [
    { nome: "C#", logo: "csharp", nivel: "dia a dia",
      resumo: "Linguagem principal das ferramentas internas que desenvolvo na Torra.",
      topicos: ["Orientação a objetos", "Primeira aplicação console", "Integração com .NET"] },
    { nome: ".NET", logo: "dotnet", nivel: "dia a dia",
      resumo: "Construo APIs e ferramentas com ASP.NET Core, do banco de dados à documentação.",
      topicos: ["ASP.NET Core Web API", "Entity Framework Core", "AutoMapper e DTOs", "MySQL", "Swagger", "Testes com Postman"] },
    { nome: "Java", logo: "java", nivel: "dia a dia",
      resumo: "Uso Java com Spring Boot no dia a dia; foi a linguagem em que mais estudei.",
      topicos: ["Orientação a objetos", "Listas, coleções e ordenação", "Consumo de API", "Tratamento de exceções", "Gravação em arquivos", "Estruturas de controle", "Java com IA"] },
    { nome: "Spring Boot", logo: "spring", nivel: "dia a dia",
      resumo: "Framework Java que uso para criar serviços e APIs REST.",
      topicos: ["APIs REST", "Injeção de dependência", "Integração entre sistemas"] },
    { nome: "Python", logo: "python", nivel: "dia a dia",
      resumo: "Scripts e ferramentas internas que automatizam rotinas da operação de TI.",
      topicos: ["Automação de rotinas", "Scripts de apoio ao suporte"] },
    { nome: "PowerShell", logo: "powershell", nivel: "dia a dia",
      resumo: "Automação de Windows e administração remota de máquinas da rede.",
      topicos: ["Sintaxe e scripts .ps1", "Políticas de execução e profiles", "Sessões remotas", "Jobs em segundo plano", "Administração remota"] },
    { nome: "JavaScript", logo: "js", nivel: "dia a dia",
      resumo: "Front-end das ferramentas web internas e deste portfólio.",
      topicos: ["DOM e eventos", "Consumo de APIs", "Animações"] },
    { nome: "TypeScript", logo: "ts", nivel: "em desenvolvimento",
      resumo: "Estudando para levar tipagem aos projetos em JavaScript e React.",
      topicos: ["Tipos e interfaces"] },
    { nome: "React", logo: "react", nivel: "em desenvolvimento",
      resumo: "Cursando a carreira de Front-end React na Alura.",
      topicos: ["Ambiente de desenvolvimento", "Componentes", "Carreira front-end"] },
    { nome: "Angular", logo: "angular", nivel: "em desenvolvimento",
      resumo: "Em estudo, como alternativa ao React em projetos corporativos.",
      topicos: ["Componentes", "Estrutura de projeto"] },
    { nome: "HTML", logo: "html", nivel: "dia a dia",
      resumo: "Base de toda página que construo, inclusive este site.",
      topicos: ["HTML semântico", "Boas práticas de layout", "Publicação de sites"] },
    { nome: "CSS", logo: "css", nivel: "dia a dia",
      resumo: "Layouts responsivos e animações (o teclado 3D é CSS puro).",
      topicos: ["Layout com Flexbox e Grid", "Responsividade", "Animações e 3D"] },
    { nome: "Node.js", logo: "node", nivel: "em desenvolvimento",
      resumo: "Em estudo, para back-end em JavaScript.",
      topicos: ["Runtime e npm"] },
    { nome: "MySQL", logo: "mysql", nivel: "em desenvolvimento",
      resumo: "Banco usado nos projetos de API em .NET.",
      topicos: ["Modelagem relacional", "Consultas SQL"] },
    { nome: "PostgreSQL", logo: "postgres", nivel: "em desenvolvimento",
      resumo: "Em estudo, como banco relacional para novos projetos.",
      topicos: ["SQL"] },
    { nome: "MongoDB", logo: "mongo", nivel: "em desenvolvimento",
      resumo: "Em estudo: banco de documentos (NoSQL).",
      topicos: ["Documentos e coleções"] },
    { nome: "Git", logo: "git", nivel: "em desenvolvimento",
      resumo: "Versiono meus projetos e estudos com Git.",
      topicos: ["Commits e branches", "Versionamento de código"] },
    { nome: "GitHub", logo: "github", nivel: "em desenvolvimento",
      resumo: "Onde publico meus códigos, como o Java Lab.",
      topicos: ["Repositórios", "GitHub Pages"] },
    { nome: "Docker", logo: "docker", nivel: "em desenvolvimento",
      resumo: "Em estudo, para empacotar e subir aplicações.",
      topicos: ["Containers e imagens"] },
    { nome: "Linux", logo: "linux", nivel: "dia a dia",
      resumo: "Sustento servidores Linux usados na operação de TI.",
      topicos: ["Linha de comando", "Serviços e servidores"] },
    { nome: "Windows", logo: "windows", nivel: "dia a dia",
      resumo: "Suporte e automação do parque Windows das lojas.",
      topicos: ["Administração", "Automação com PowerShell"] },
    { nome: "Postman", logo: "postman", nivel: "dia a dia",
      resumo: "Testo e valido endpoints das APIs que desenvolvo.",
      topicos: ["Testes de endpoints", "Coleções de requisições"] },
    { nome: "Swagger", logo: "swagger", nivel: "dia a dia",
      resumo: "Documento as APIs que crio para outros times usarem.",
      topicos: ["Documentação interativa de APIs"] },
    { nome: "VS Code", logo: "vscode", nivel: "dia a dia",
      resumo: "Meu editor do dia a dia.",
      topicos: ["Extensões", "Depuração"] },
  ],

  // logo: java | powershell | react | html | css | js | dotnet | csharp | python | sql | git | linux | web | evento
  certificados: [
    { titulo: "PowerShell parte 2: Sessões, Jobs e Administração Remota", logo: "powershell", emissor: "Alura", ano: "set/2026", link: "https://cursos.alura.com.br/certificate/58264e08-e60b-45ae-a162-e5b57ef96871" },
    { titulo: "PowerShell parte 1: a linguagem de scripting moderna", logo: "powershell", emissor: "Alura", ano: "jan/2026", link: "https://cursos.alura.com.br/certificate/113850ef-0e87-4443-a62c-3a308b13db84" },
    { titulo: "Java: consumindo API, arquivos e lidando com erros", logo: "java", emissor: "Alura", ano: "jan/2026", link: "https://cursos.alura.com.br/certificate/66374a0b-e16b-49c8-b055-8391647ec920" },
    { titulo: "HTTP: entendendo a web por baixo dos panos", logo: "web", emissor: "Alura", ano: "dez/2025", link: "https://cursos.alura.com.br/certificate/5826a66d-2e0c-4ab5-b31b-71e0695813fd" },
    { titulo: "Front-end React: boas-vindas e primeiros passos", logo: "react", emissor: "Alura", ano: "nov/2025", link: "https://cursos.alura.com.br/certificate/903fffa1-5bad-4728-9937-262fede99847" },
    { titulo: "Internet: entendendo os fundamentos da web", logo: "web", emissor: "Alura", ano: "nov/2025", link: "https://cursos.alura.com.br/certificate/ecf0c24b-c406-405d-b249-315effe656e2" },
    { titulo: "HTML e CSS: ambiente, estrutura e estilo", logo: "html", emissor: "Alura", ano: "nov/2025", link: "https://cursos.alura.com.br/certificate/b0c67f42-e161-478c-a682-3e63b145a62b" },
    { titulo: "Java: trabalhando com listas e coleções", logo: "java", emissor: "Alura", ano: "jul/2025", link: "https://cursos.alura.com.br/certificate/0e02c480-1cf8-4706-8efd-c8ce0394fd52" },
    { titulo: "Java: aplicando orientação a objetos", logo: "java", emissor: "Alura", ano: "jul/2025", link: "https://cursos.alura.com.br/certificate/4611bff4-7c3b-42e9-a913-22e6c3b5596d" },
    { titulo: ".NET 6: criando um projeto de Web API", logo: "dotnet", emissor: "Alura", ano: "jul/2025", link: "https://cursos.alura.com.br/certificate/8558654d-b5b8-4a23-931c-9fb513dc96db" },
    { titulo: "Java: criando a sua primeira aplicação", logo: "java", emissor: "Alura", ano: "jun/2025", link: "https://cursos.alura.com.br/certificate/5efff21b-9ae6-4df5-9328-d29e7bcc9b78" },
    { titulo: "Versionamento de código com Git e GitHub", logo: "git", emissor: "DIO", ano: "jun/2025", link: "https://hermes.dio.me/certificates/A9ZZVAGQ.pdf" },
    { titulo: "Estruturas de controle em Java", logo: "java", emissor: "DIO", ano: "jun/2025", link: "https://hermes.dio.me/certificates/QMKZOZDN.pdf" },
    { titulo: "Fundamentos da linguagem de programação em Java", logo: "java", emissor: "DIO", ano: "jun/2025", link: "https://hermes.dio.me/certificates/TA4GY55L.pdf" },
    { titulo: "Introdução ao Java e seu ambiente de desenvolvimento", logo: "java", emissor: "DIO", ano: "jun/2025", link: "https://hermes.dio.me/certificates/KQUAKZSG.pdf" },
    { titulo: "Java e IA para iniciantes", logo: "java", emissor: "NTT DATA · DIO", ano: "jun/2025", link: "https://www.dio.me/certificate/JPVGM57X" },
    { titulo: "Febraban Tech — participação", logo: "evento", emissor: "Febraban Tech", ano: "jun/2025", link: "" },
    { titulo: "Fundamentos do Dynamic Project Management Method (DPMM)", logo: "evento", emissor: "TIexames", ano: "mai/2025", link: "" },
    { titulo: "C#: criando sua primeira aplicação", logo: "csharp", emissor: "Alura", ano: "jul/2024", link: "https://cursos.alura.com.br/user/erik-wpn/course/csharp-criando-primeira-aplicacao/certificate" },
    { titulo: "C#: aplicando a orientação a objetos", logo: "csharp", emissor: "Alura", ano: "jun/2024", link: "https://cursos.alura.com.br/certificate/erik-wpn/csharp-aplicando-orientacao-objetos" },
  ],

  // Contador de visitas (GoatCounter, grátis). Crie a conta em goatcounter.com
  // e coloque aqui só o código escolhido. Ex.: "seunome" (de seunome.goatcounter.com).
  // Vazio = contador desligado.
  goatcounter: "",

  // ===== 裏 multiverso: a página secreta (ura.html), aberta depois dos 7 easter eggs
  ura: {
    // recado seu para quem achou tudo (PENDENTE: escreva o seu)
    recado: "Se você chegou até aqui, achou os 7 segredos. Esse é o meu multiverso: o que eu assisto, ouço e o que me inspira a criar.",
    animes: ["Bleach", "Naruto", "Attack on Titan", "JoJo's Bizarre Adventure", "Dr. Stone", "Hunter x Hunter"],
    discos: [
      { titulo: "Utopia", artista: "Travis Scott" },
      { titulo: "Astroworld", artista: "Travis Scott" },
    ],
    playlist: "https://open.spotify.com/playlist/5GhL974VXznEXoIGTvA09V",
    // fotos: até 6, em WebP de até 120 KB, dentro de arte/ura/. Ex.: { src: "arte/ura/show.webp", legenda: "show" }
    fotos: [],
  },

  // trilha do botão toca-discos. Vazio = lo-fi gerado pelo próprio site (sem arquivo, sem direitos de terceiros).
  // Para usar um beat seu: coloque o arquivo em arte/ (mp3/ogg/opus, de 1 a 2 MB) e escreva o caminho. Ex.: "arte/meu-beat.mp3"
  musica: "",

  // segredo #3 (sol da página Sobre): citação mostrada com o crédito
  // PENDENTE: cole aqui a fala completa do Gin Ichimaru que você escolheu
  citacao: { texto: "Se você fosse uma cobra amanhã, e começasse a devorar humanos, e com essa mesma boca que você usa para devorar os humanos, você me dissesse, \u201cEu te amo\u201d… Será que eu poderia dizer \u201cEu te amo\u201d, da mesma forma que digo hoje?", autor: "Gin Ichimaru, Bleach" },
};
