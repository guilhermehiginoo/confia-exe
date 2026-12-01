// Fase final: a batalha por turnos contra o Biscoitão, do primeiro ataque ao K.O. Roteiro em docs/FASES.md.
// Começa no botão do dossiê (6-final.js) e termina nas telas de fim de lá.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, ir, trocarBiscoitinho, depois, animar, cancelarPassos } = C.Motor;
  const { tituloDe, migalhasCom, vidaDoChefe, CORACOES_BASE } = C.Final;
  const CENAS = C.Motor.CENAS;
  const esc = C.esc;

  // ---- Ataques do Biscoitão ----
  // turbo: migalhas que deixam o ataque mais forte. Quem deu essa brecha leva 2 corações de dano.

  const ATAQUES = [
    {
      icone: "🔑", nome: "Senha Relâmpago", turbo: ["senha-fraca", "usuario-com-ano"],
      fala: "Vou adivinhar sua senha em um segundo!",
      falaTurbo: "Sua senha era fraquinha, eu ANOTEI! Essa vai doer em dobro!",
      pergunta: "Qual senha aguenta esse ataque?",
      opcoes: [
        { texto: "pastel-turbo-chuva-42!", certa: true, porque: "Longa, mistura letras, números e símbolos, e não tem nada sobre você." },
        { texto: "Lia@2012!", porque: "Tem símbolo, mas é nome com ano de nascimento: o primeiro chute de quem conhece você." },
        { texto: "Xk9#", porque: "Bem misturada, mas curta demais. Tamanho pesa mais que mistura." },
      ],
    },
    {
      icone: "📱", nome: "Invasão de Outro Aparelho", turbo: ["verificacao-desligada"],
      fala: "Descobri sua senha! Agora é só entrar…",
      falaTurbo: "Você desligou as duas etapas, lembra? Tô entrando!",
      pergunta: "Ele já tem a sua senha e está tentando entrar agora. O que barra ele?",
      opcoes: [
        { texto: "Verificação em duas etapas ligada", certa: true, porque: "Sem o código que chega no seu celular, a senha sozinha não abre a conta." },
        { texto: "Deixar o perfil privado", porque: "Privado esconde seus posts, mas não impede ninguém de entrar com a senha." },
        { texto: "Sair da conta no seu celular", porque: "Sair no seu celular não impede ele de entrar pelo celular dele." },
      ],
    },
    {
      icone: "📜", nome: "Termo Infinito", turbo: ["termos-sem-ler"],
      fala: "Assina aqui, aqui e aqui. Ninguém lê mesmo!",
      falaTurbo: "Você aceitou sem ler! Já é meu, por contrato!",
      pergunta: "Sem tempo pra ler 47 páginas. O que fazer?",
      opcoes: [
        { texto: "Procurar as palavras dados, compartilhar, localização e excluir", certa: true, porque: "É ali que ficam as cláusulas que mexem com você. Leva dois minutos." },
        { texto: "Aceitar: se o app é famoso, os termos são justos", porque: "App famoso também pede muito: as cláusulas sérias do jogo vieram de apps conhecidos." },
        { texto: "Ler só o primeiro parágrafo", porque: "O começo é enrolação. O que pesa fica escondido no meio." },
      ],
    },
    {
      icone: "🧩", nome: "Juntador de Pistas", turbo: ["perfil-"],
      fala: "Escola, bairro, aniversário… junto tudo e acho você!",
      falaTurbo: "Você me deu as peças no seu perfil! Quebra-cabeça montado!",
      pergunta: "Qual perfil dá menos pistas de onde te achar?",
      opcoes: [
        { texto: "Apelido, bio e interesses, com perfil privado", certa: true, porque: "Mostra quem você é sem dizer onde você está." },
        { texto: "Escola e bairro, mas sem foto", porque: "Escola e bairro juntos já dizem onde você está todo dia." },
        { texto: "Só cidade e aniversário, que é pouca coisa", porque: "Um dado puxa o outro: com uma foto ou um post, isso já identifica você." },
      ],
    },
    {
      icone: "📸", nome: "Foto Fofoqueira", turbo: ["post-", "perfil-selfie"],
      fala: "Uma foto me conta mais que mil palavras, hehe.",
      falaTurbo: "Aquele seu post me contou onde você estuda e a que horas sai!",
      pergunta: "Qual post é seguro?",
      opcoes: [
        { texto: "Foto do gato, sem localização", certa: true, porque: "Fofo e não entrega nada sobre onde você está." },
        { texto: "Selfie de uniforme, mas sem marcar a localização", porque: "O uniforme e o nome da escola no muro já dizem onde você estuda." },
        { texto: "Pôr do sol da janela, marcado \"em casa\"", porque: "A marcação conta onde você mora, mesmo numa foto bonita." },
      ],
    },
    {
      icone: "👻", nome: "Amigo Fantasma", turbo: ["desconhecido-aceito"],
      fala: "Me aceita? Sou gente boa, juro!",
      falaTurbo: "Você já aceitou um fantasma! Mais um não faz mal, né?",
      pergunta: "Conta criada ontem, sem amigos em comum, quer ser seu amigo:",
      opcoes: [
        { texto: "Recusar: só aceito quem conheço", certa: true, porque: "Todo amigo aceito vê seus posts, sua escola e seus amigos." },
        { texto: "Aceitar, já que meu perfil é privado", porque: "Privado esconde de quem NÃO é amigo. Aceitando, ele vira amigo e vê tudo." },
        { texto: "Aceitar se ele tiver muitos seguidores", porque: "Seguidor se compra. Conta com milhares de seguidores também pode ser falsa." },
      ],
    },
    {
      icone: "🔗", nome: "Link Relâmpago", turbo: ["clicou-link"],
      fala: "skin-gratis.xyz! Clica, clica, CLICA!",
      falaTurbo: "Você já clicou num link meu! Clica de novo!",
      pergunta: "Como saber se o link é golpe?",
      opcoes: [
        { texto: "Olhar o fim do endereço e abrir o site oficial por conta própria", certa: true, porque: "Golpe usa o nome do jogo num endereço estranho, como .xyz." },
        { texto: "Se um amigo mandou, é seguro", porque: "Contas são roubadas, lembra do Lucas? O link pode vir do golpista." },
        { texto: "Se tem cadeado 🔒, é seguro", porque: "O cadeado só protege a conexão. Site de golpe também tem." },
      ],
    },
    {
      icone: "🪟", nome: "Chuva de Janelinhas", turbo: ["spam-"],
      fala: "Seu celular tem 99 vírus! Clica em LIMPAR!",
      falaTurbo: "Você clicou nos meus pop-ups! Toma mais pop-up!",
      pergunta: "Um pop-up assim apareceu. E agora?",
      opcoes: [
        { texto: "Fechar a página sem clicar em nada", certa: true, porque: "Pop-up não se clica: se fecha. Sair da página resolve." },
        { texto: "Instalar o antivírus que o pop-up oferece", porque: "Antivírus de verdade não aparece em pop-up. Esse \"antivírus\" é o golpe." },
        { texto: "Clicar no X desenhado no anúncio", porque: "O X falso também é parte do anúncio." },
      ],
    },
    {
      icone: "🤗", nome: "Abraço de Amigo", turbo: ["codigo-enviado"],
      fala: "Oi, é o Lucas! Me passa o código rapidinho?",
      falaTurbo: "Você já me deu um código antes! Manda outro!",
      pergunta: "Um amigo pede o código que chegou no seu SMS:",
      opcoes: [
        { texto: "Ligar pra ele antes de qualquer coisa", certa: true, porque: "Confirmar por outro canal desmascara a conta roubada." },
        { texto: "Pedir pra ele provar por mensagem que é ele", porque: "Quem roubou a conta responde por mensagem fingindo ser ele." },
        { texto: "Mandar e trocar a senha logo depois", porque: "Com o código ele entra e troca a senha antes de você." },
      ],
    },
    {
      icone: "💸", nome: "Pix da Pressa", turbo: ["pix-enviado"],
      fala: "Me empresta 50 no Pix? É URGENTE!",
      falaTurbo: "Você já mandou um Pix! Manda mais, rapidinho!",
      pergunta: "Um amigo pede dinheiro por mensagem, com pressa:",
      opcoes: [
        { texto: "Confirmar com ele por ligação ou pessoalmente", certa: true, porque: "Pressa é a arma do golpe. Confirmar leva um minuto." },
        { texto: "Pedir pra ele mandar um áudio", porque: "Dá pra imitar a voz de alguém com programa. Ligue você pra ele." },
        { texto: "Mandar só R$ 10, pra ajudar um pouco", porque: "Valor pequeno também vai pro golpista, e ele volta pedindo mais." },
      ],
    },
  ];
  ATAQUES.forEach((a) => console.assert(a.opcoes.filter((o) => o.certa).length === 1, `Ataque com defesa certa errada: ${a.nome}`));

  const migalhaDoAtaque = (a) => migalhasCom(a.turbo)[0];

  const embaralhar = (lista) => {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };

  // ---- Batalha por turnos ----
  // A cada turno ele ataca e o jogador escolhe a defesa. Acertou: o ataque volta e ele perde 1 de vida.
  // Errou: o ataque acerta, o jogador perde corações e ele ataca de novo, sem a opção errada.

  const batalha = { vida: 0, vidaMax: 0, coracoes: 0, coracoesMax: 0, fila: [], turno: 0, opcoes: [], fim: false };

  // regras: na primeira luta, a arena abre com a explicação do dano antes do primeiro ataque.
  const iniciarBatalha = ({ regras = false } = {}) => {
    batalha.vidaMax = batalha.vida = vidaDoChefe(partida.migalhas.length);
    batalha.coracoesMax = batalha.coracoes = CORACOES_BASE + partida.coracoes;
    // Primeiro os ataques turbinados: ele bate onde você deu brecha.
    const turbinados = ATAQUES.filter(migalhaDoAtaque);
    batalha.fila = [...embaralhar(turbinados), ...embaralhar(ATAQUES.filter((a) => !migalhaDoAtaque(a)))].slice(0, batalha.vidaMax);
    batalha.turno = 0;
    if (regras) return telaRegras();
    telaTurno();
  };

  // Com a arena à vista: a explicação aponta pra barra de vida dele e pros seus corações.
  const telaRegras = () => telaBatalha({
    cena: 18,
    fala: "Vamos ver quanto você aguenta!",
    comando:
      `<p class="ataque__nome">⚔️ Como funciona a luta</p>` +
      `<ul class="regras">
        <li>🛡️ Ele ataca e você escolhe a defesa.</li>
        <li>✅ <b>Acertou:</b> o golpe volta e ele perde 1 de vida.</li>
        <li>❌ <b>Errou:</b> você perde 1 ❤️, ou 2 se o ataque usar uma migalha sua.</li>
        <li>🏆 Zerou a vida dele, você vence. Acabaram seus ❤️, ele vence.</li>
      </ul>` +
      C.Botao("⚔️ Começar a luta", { primario: true, centro: true, acao: "comecar-luta" }),
  });

  // ---- Arena: o Biscoitão em cima à direita, o jogador de costas embaixo à esquerda ----
  const JOGADOR = "assets/jogador/costas.svg";

  const infoChefe = () =>
    `<b class="arena__nome">🍪 Biscoitão</b>` +
    C.Medidor(`Vida ${batalha.vida}/${batalha.vidaMax}`, (batalha.vida / batalha.vidaMax) * 100, { variante: "chefe" });
  const infoJogador = () =>
    `<b class="arena__nome">@${esc(partida.usuario || "você")}</b>` +
    `<span class="arena__coracoes" role="img" aria-label="${batalha.coracoes} de ${batalha.coracoesMax} corações">${"❤️".repeat(batalha.coracoes)}${"🖤".repeat(batalha.coracoesMax - batalha.coracoes)}</span>`;

  // Tela cheia de jogo de turno: arena em cima, painel de comando embaixo.
  // comando: o que o jogador usa no turno (defesas ou o banner de cookies).
  const telaBatalha = ({ cena, fala, comando }) => {
    cancelarPassos();
    jogo.innerHTML = C.Tela({
      cena, total: CENAS,
      conteudo: `
        <div class="batalha">
          <div class="arena">
            <div class="arena__info arena__info--chefe">${infoChefe()}</div>
            <img class="biscoitinho__img arena__chefe" src="assets/biscoitinho/mal.png" alt="Biscoitinho, mal">
            <img class="arena__jogador" src="${JOGADOR}" alt="Você, de costas, com o celular erguido como escudo">
            <div class="arena__info arena__info--jogador">${infoJogador()}</div>
          </div>
          <div class="painel">
            <p class="fala fala--arena"><b>Biscoitinho:</b> ${esc(fala)}</p>
            <div class="painel__comando">${comando}</div>
            <div class="painel__resultado" aria-live="polite"></div>
          </div>
        </div>`,
    });
  };

  const arenaEl = () => jogo.querySelector(".arena");
  const chefe = () => jogo.querySelector(".arena__chefe");
  const jogador = () => jogo.querySelector(".arena__jogador");

  // A barra de vida é atualizada no lugar, pra descer com transição em vez de pular.
  const atualizarPlacar = () => {
    const rotulo = `Vida ${batalha.vida}/${batalha.vidaMax}`;
    const medidor = jogo.querySelector(".arena__info--chefe .medidor");
    const trilho = medidor.querySelector(".medidor__trilho");
    medidor.firstChild.textContent = rotulo;
    trilho.setAttribute("aria-label", rotulo);
    trilho.setAttribute("aria-valuenow", (batalha.vida / batalha.vidaMax) * 100);
    trilho.firstElementChild.style.width = `${(batalha.vida / batalha.vidaMax) * 100}%`;
    jogo.querySelector(".arena__info--jogador").innerHTML = infoJogador();
  };

  // Pontos da arena em px, a partir de onde as imagens estão de verdade (mudam com o tamanho da tela).
  const ponto = (el, fx = 0.5, fy = 0.5) => [el.offsetLeft + el.offsetWidth * fx, el.offsetTop + el.offsetHeight * fy];
  const mover = (el, [x, y]) => {
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
  };

  const soltar = (classe, html, [x, y], ms) => {
    arenaEl().insertAdjacentHTML("beforeend", `<span class="${classe}" aria-hidden="true" style="--x:${x}px;--y:${y}px">${html}</span>`);
    const el = arenaEl().lastElementChild;
    if (ms) depois(ms, () => el.remove());
    return el;
  };

  // Número de dano subindo do alvo.
  const dano = (alvo, texto) => soltar("dano", texto, ponto(alvo, 0.5, 0.15), 1100);

  // Nome do golpe grande no meio da arena.
  const anunciar = (html, { fica = false } = {}) => {
    arenaEl().querySelector(".anuncio")?.remove();
    const el = soltar(`anuncio${fica ? " anuncio--fica" : ""}`, html, [arenaEl().offsetWidth / 2, arenaEl().offsetHeight * 0.42]);
    if (!fica) depois(1400, () => el.remove());
  };

  // O ataque sai do Biscoitão e para na frente do jogador, esperando a defesa.
  const lancar = (icone, turbo = false) => {
    arenaEl().querySelector(".projetil")?.remove();
    const p = soltar(`projetil${turbo ? " projetil--turbo" : ""}`, icone, ponto(chefe(), 0.35, 0.5));
    void p.offsetWidth;
    p.classList.add("projetil--pronto");
    mover(p, ponto(jogador(), 1.3, 0.25)); // à frente e à direita, sem cobrir o personagem
    C.Som.lancar();
  };

  // Defendeu: o ataque volta e acerta ele.
  const rebater = (aoAcertar) => {
    const p = arenaEl().querySelector(".projetil");
    animar(jogador(), "investir");
    p?.classList.add("projetil--rebate");
    if (p) mover(p, ponto(chefe(), 0.5, 0.45));
    depois(380, () => {
      p?.remove();
      animar(chefe(), "levou-golpe");
      animar(arenaEl(), "tremendo");
      aoAcertar();
    });
  };

  // Não defendeu: o ataque acerta o jogador.
  const acertarJogador = (perdeu) => {
    const p = arenaEl().querySelector(".projetil");
    p?.classList.add("projetil--acerta");
    if (p) mover(p, ponto(jogador(), 0.5, 0.45));
    depois(300, () => {
      p?.remove();
      C.Som.apanhou();
      animar(jogador(), "apanhou");
      animar(arenaEl(), "tremendo");
      dano(jogador(), `-${perdeu} ❤️`);
      atualizarPlacar();
    });
  };

  // Enquanto ele ataca, os botões do turno ficam travados. A opção já errada continua travada.
  const travar = (sim) => {
    const botoes = jogo.querySelectorAll(".painel__comando button:not(.defesa--errada)");
    botoes.forEach((b) => { b.disabled = sim; });
    if (!sim) botoes[0]?.focus({ preventScroll: true });
  };

  // Ataque do Biscoitão: carrega, (na primeira vez) grita o nome do golpe e lança.
  const atacar = ({ icone, nome = "", turbo = false }) => {
    travar(true);
    animar(chefe(), "carregar");
    if (nome) anunciar(`${icone} ${esc(nome)}${turbo ? "<small>turbinado!</small>" : ""}`);
    depois(nome ? 800 : 450, () => lancar(icone, turbo));
    depois(nome ? 1300 : 950, () => travar(false));
  };

  const ataqueAtual = () => batalha.fila[batalha.turno];

  const telaTurno = () => {
    const a = ataqueAtual();
    const m = migalhaDoAtaque(a);
    batalha.opcoes = embaralhar(a.opcoes);
    batalha.fim = false;
    telaBatalha({
      cena: 18,
      fala: m ? a.falaTurbo : a.fala,
      comando:
        `<p class="ataque__nome"><span class="ataque__turno">Turno ${batalha.turno + 1}</span> <span aria-hidden="true">${a.icone}</span> ${esc(a.nome)}</p>` +
        (m ? `<p class="ataque__turbo">🍪 Turbinado com a sua migalha: <b>${esc(tituloDe(m))}</b>. Tira 2 corações!</p>` : "") +
        `<fieldset class="defesas"><legend>${esc(a.pergunta)}</legend>` +
        batalha.opcoes.map((o, i) => `<button type="button" class="defesa" data-acao="defender" data-i="${i}" disabled>${esc(o.texto)}</button>`).join("") +
        `</fieldset>`,
    });
    atacar({ icone: a.icone, nome: a.nome, turbo: Boolean(m) });
  };

  // No celular as defesas somem quando sai o resultado: a escolha aparece escrita nele.
  const escolha = (opcao) => `<span class="veredito__escolha">Sua defesa: ${esc(opcao.texto)}</span>`;

  const mostrarResultado = (html) => { jogo.querySelector(".painel__resultado").innerHTML = html; };

  const mostrarSeguir = (texto, acao) => {
    jogo.querySelector(".painel__resultado").insertAdjacentHTML("beforeend", C.Botao(texto, { primario: true, centro: true, acao }));
    jogo.querySelector(`[data-acao="${acao}"]`).focus();
  };

  const travarTudo = () => jogo.querySelectorAll(".painel__comando button, .painel__comando input").forEach((b) => { b.disabled = true; });

  const defender = (botao) => {
    if (batalha.fim) return;
    const a = ataqueAtual();
    const opcao = batalha.opcoes[+botao.dataset.i];
    if (opcao.certa) {
      batalha.fim = true;
      batalha.vida -= 1;
      botao.classList.add("defesa--certa");
      travarTudo();
      return rebater(() => {
        C.Som.acertou();
        dano(chefe(), "-1");
        atualizarPlacar();
        trocarBiscoitinho("golpe", batalha.vida > 0 ? "AI! Isso doeu! Mas eu tenho outros truques…" : "N-não… minha vida acabou?! Ainda tenho um último truque!");
        mostrarResultado(`<p class="veredito veredito--certo">${escolha(opcao)}<b>✅ Defendeu! O golpe voltou pra ele.</b> ${esc(opcao.porque)}</p>`);
        batalha.vida > 0 ? mostrarSeguir("Próximo turno →", "proximo-turno") : mostrarSeguir("⚔️ Golpe final →", "golpe-final");
      });
    }
    const perdeu = migalhaDoAtaque(a) ? 2 : 1;
    batalha.coracoes = Math.max(0, batalha.coracoes - perdeu);
    botao.classList.add("defesa--errada");
    travarTudo();
    acertarJogador(perdeu);
    mostrarResultado(`<p class="veredito">${escolha(opcao)}<b>💥 Menos ${perdeu} ${perdeu > 1 ? "corações" : "coração"}.</b> ${esc(opcao.porque)}</p>`);
    if (batalha.coracoes === 0) {
      batalha.fim = true;
      trocarBiscoitinho("mal", "Acabaram seus corações! Suas migalhas são MINHAS!");
      return depois(500, () => {
        jogador().classList.add("arena__jogador--caiu");
        mostrarSeguir("Continuar →", "fim-derrota");
      });
    }
    trocarBiscoitinho("mal", "Hahaha! Errou! Prepara que lá vem de novo!");
    depois(500, () => mostrarSeguir("🛡️ Defender de novo", "defender-de-novo"));
  };

  // Depois de errar, o jogador lê o porquê no seu tempo e só então ele ataca de novo.
  const defenderDeNovo = () => {
    const a = ataqueAtual();
    mostrarResultado("");
    trocarBiscoitinho("mal", "Lá vai de novo!");
    atacar({ icone: a.icone, turbo: Boolean(migalhaDoAtaque(a)) });
  };

  const proximoTurno = () => {
    batalha.turno += 1;
    telaTurno();
  };

  // ---- Golpe final: o banner de cookies ----
  // "Aceitar todos" cresce sem parar. Pra vencer: Personalizar, desligar o rastreamento e Salvar.

  const COOKIES = [
    { id: "cookie-necessarios", rotulo: "Necessários", detalhe: "Lembram seu login. Sem eles o site não funciona.", bloqueado: true },
    { id: "cookie-estatisticas", rotulo: "Estatísticas", detalhe: "Contam quantas pessoas visitam o site." },
    { id: "cookie-anuncios", rotulo: "Publicidade personalizada", detalhe: "Montam um perfil seu pra escolher anúncios.", rastreia: true },
    { id: "cookie-rastreio", rotulo: "Rastreamento entre sites", detalhe: "Seguem você em outros sites e apps. Sou eu!", rastreia: true },
  ];

  let aceites = 0;
  const telaBanner = () => {
    aceites = 0;
    telaBatalha({
      cena: 19,
      fala: "Último truque: um banner que não sai da frente! Aceita TODOS! Olha que botão bonito!",
      comando:
        `<div class="banner-cookies" role="group" aria-labelledby="banner-titulo">
          <p class="banner-cookies__titulo" id="banner-titulo">🍪 Me aceita?</p>
          <p class="banner-cookies__texto">A gente usa cookies pra deixar sua experiência incrível! 😇</p>
          <div class="banner-cookies__botoes">
            <button type="button" class="botao botao--primario banner-cookies__aceitar" data-acao="aceitar-cookies" disabled>Aceitar todos</button>
            <button type="button" class="banner-cookies__discreto" data-acao="personalizar-cookies" disabled>Personalizar</button>
          </div>
        </div>`,
    });
    atacar({ icone: "🍪", nome: "Banner sem fim" });
  };

  const aceitarCookies = () => {
    travarTudo(); // até o próximo ataque chegar: senão Personalizar abre e logo fica travado
    aceites += 1;
    batalha.coracoes = Math.max(0, batalha.coracoes - 1);
    acertarJogador(1);
    const aceitar = jogo.querySelector(".banner-cookies__aceitar");
    aceitar?.style.setProperty("--aceites", aceites); // cada clique ele fica maior
    mostrarResultado(`<p class="veredito"><b>💥 Menos 1 coração.</b> "Aceitar todos" liga até os cookies que seguem você de site em site. Procure Personalizar ou Rejeitar.</p>`);
    if (batalha.coracoes === 0) {
      travarTudo();
      trocarBiscoitinho("mal", "Aceitou TODOS! Agora sigo você em todo canto!");
      return depois(500, () => {
        jogador().classList.add("arena__jogador--caiu");
        mostrarSeguir("Continuar →", "fim-derrota");
      });
    }
    trocarBiscoitinho("mal", "Hahaha! Aceitou! Clica de novo, vai!");
    depois(600, () => atacar({ icone: "🍪" }));
  };

  const personalizarCookies = () => {
    jogo.querySelector(".banner-cookies").innerHTML =
      `<p class="banner-cookies__titulo" id="banner-titulo">🍪 Suas escolhas de cookies</p>` +
      COOKIES.map((c) => C.Interruptor({ ...c, sim: "Ligado", nao: "Desligado" })).join("") +
      `<button type="button" class="botao botao--primario" data-acao="salvar-cookies">Salvar escolhas</button>`;
    // Truque de banner de verdade: o que não é necessário já vem ligado.
    COOKIES.forEach((c) => { document.getElementById(c.id).checked = true; });
    document.getElementById("cookie-estatisticas").focus(); // "Personalizar" sumiu: o foco vai pra primeira chave
    mostrarResultado("");
    trocarBiscoitinho("mal", "Personalizar?! Ninguém mexe nisso… deixa tudo ligado!");
  };

  const salvarCookies = () => {
    const ligados = COOKIES.filter((c) => c.rastreia && document.getElementById(c.id).checked);
    if (ligados.length) {
      C.Som.alerta();
      trocarBiscoitinho("mal", "Hehe, ainda tô ligado aí!");
      return mostrarResultado(`<p class="veredito"><b>Quase!</b> Ainda está ligado: ${ligados.map((c) => esc(c.rotulo)).join(" e ")}. Desligue o que segue você.</p>`);
    }
    nocaute();
  };

  // ---- K.O.: o golpe volta, a arena treme, ele pisca, racha e vira farelo ----
  // Sem clarão na tela: só o Biscoitão pisca, devagar.

  const farelos = () => {
    const c = chefe();
    return Array.from({ length: 22 }, (_, i) => {
      const x = c.offsetLeft + c.offsetWidth * (0.1 + Math.random() * 0.8);
      const y = c.offsetTop + c.offsetHeight * (0.92 + Math.random() * 0.12);
      const t = 6 + Math.round(Math.random() * 12);
      return `<span class="farelo" aria-hidden="true" style="left:${x}px;top:${y}px;width:${t}px;height:${t}px;` +
        `--de:${-Math.round(c.offsetHeight * (0.3 + Math.random() * 0.6))}px;--gira:${Math.round(Math.random() * 540)}deg;animation-delay:${i * 30}ms"></span>`;
    }).join("");
  };

  const nocaute = () => {
    travarTudo();
    arenaEl().scrollIntoView({ block: "nearest" }); // o K.O. tem que estar na tela
    jogo.querySelector(".banner-cookies")?.classList.add("banner-cookies--fechado");
    mostrarResultado(`<p class="veredito veredito--certo"><b>✅ Rastreamento desligado!</b> O último truque dele não funcionou.</p>`);
    lancar("🍪");
    depois(500, () => rebater(() => {
      C.Som.acertou();
      dano(chefe(), "-∞");
      trocarBiscoitinho("golpe", "NÃÃÃO! Desligou o rastreamento?!");
    }));
    depois(1300, () => {
      C.Som.nocaute();
      trocarBiscoitinho("derrotado", "Eu… tô… rachando…");
      animar(arenaEl(), "tremendo");
      chefe().classList.add("arena__chefe--piscando");
    });
    depois(2700, () => {
      chefe().classList.add("arena__chefe--desmanchando");
      arenaEl().insertAdjacentHTML("beforeend", farelos());
      trocarBiscoitinho("derrotado", "Virei… farelo…");
    });
    depois(3300, () => anunciar("K.O.!", { fica: true }));
    depois(5200, () => ir("fim-vitoria"));
  };

  registrar({
    acoes: {
      "iniciar-batalha": () => iniciarBatalha({ regras: true }),
      "comecar-luta": () => telaTurno(),
      defender,
      "proximo-turno": proximoTurno,
      "defender-de-novo": defenderDeNovo,
      "golpe-final": telaBanner,
      "aceitar-cookies": aceitarCookies,
      "personalizar-cookies": personalizarCookies,
      "salvar-cookies": salvarCookies,
      // Revanche: mesma força dos dois lados, ataques embaralhados de novo.
      revanche: () => {
        C.Som.faixa("chefe");
        iniciarBatalha();
      },
    },
    reacoes: {
      "aceitar-cookies": ["mal", "ISSO! Clica! Clica!"],
      "personalizar-cookies": ["mal", "Aí não! Isso é chato, deixa pra lá!"],
    },
    entradas: {
      "cookie-rastreio": (e) => trocarBiscoitinho("mal", e.target.checked ? "Isso, deixa eu te seguir!" : "NÃO! Me liga de volta!"),
    },
  });
})();
