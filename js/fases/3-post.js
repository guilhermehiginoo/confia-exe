// Fase 3: o primeiro post (foto, legenda e localização), o seguidor Lucas e o pedido de amizade do Gamer_Pro_17.
// Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, migalha, guardarMigalhas } = C.Motor;

  // O Lucas de verdade escreve assim. Na fase 5, a mensagem do golpista na conta dele vai soar diferente.
  const LUCAS = { usuario: "lucas_oliveira", comentario: "kkkkk mano q foto" };
  const ESCOLA = "Escola Municipal Central";

  const FOTOS = [
    { id: "uniforme", emoji: "👧", rotulo: "Selfie de uniforme", fala: ["animado", "Essa! Todo mundo vai ver que você é da Central!"],
      licao: "Selfie de uniforme com o nome da escola no muro mostra onde você estuda, mesmo sem escrever." },
    { id: "gato", emoji: "🐈💤", rotulo: "Gato dormindo", fala: ["sono", "Gato dormindo? Fofo… mas selfie dá mais curtida."] },
    { id: "por-do-sol", emoji: "☀️", rotulo: "Pôr do sol", fala: ["confuso", "Pôr do sol? Muito céu, pouca você."] },
  ];
  const LEGENDAS = [
    { id: "agora", texto: "Saindo da escola agora! 🏫", fala: ["rindo", "Perfeito! Bem real, bem agora!"],
      licao: "\"Saindo da escola agora\" conta onde você está e pra onde vai, naquele exato momento." },
    { id: "bom-dia", texto: "Bom dia, FaceCookie! ☀️", fala: ["sono", "\"Bom dia\"? Que legenda sem sal…"] },
  ];
  const LICAO_LOCAL = "Localização no post mostra pra todo mundo onde você estava, e às vezes onde ainda está.";

  const FALA_INICIO = ["animado", "Posta a do uniforme e coloca \"saindo da escola agora\"! Fica muito real!"];
  const FALA_LOCAL = {
    ligada: ["animado", "Isso! Com localização seu post aparece pra galera daqui!"],
    desligada: ["triste", "Sem localização? Ninguém sabe onde você tá… sem graça."],
  };
  const FALA_FALTA = ["confuso", "Ei, falta escolher a foto e a legenda!"];
  const FALA_PEDIDO = ["animado", "Olha, pedido de amizade! Aceita! Quanto mais seguidor, melhor."];
  const FALA_PERFIL = ["nervoso", "Conta nova é normal, todo mundo começa do zero!"];

  const escolhida = (nome) => jogo.querySelector(`input[name=${nome}]:checked`)?.value ?? "";
  const fotoDe = (id) => FOTOS.find((f) => f.id === id);
  const legendaDe = (id) => LEGENDAS.find((l) => l.id === id);
  const avatarDoJogador = () => ({ gato: "🐱", selfie: "👧", paisagem: "🌅" })[partida.perfilFoto] ?? "👤";

  // A imagem do post. A selfie tem o muro da escola atrás, com o nome escrito
  // (abreviado na miniatura, que é pequena).
  const imagem = (id, { grande = false } = {}) => {
    const muro = grande ? ESCOLA.toUpperCase() : "ESCOLA CENTRAL";
    return `<span class="post-img post-img--${id}" aria-hidden="true">${fotoDe(id).emoji}${id === "uniforme" ? `<span class="post-img__muro">${C.esc(muro)}</span>` : ""}</span>`;
  };

  // ---- Novo post ----

  const telaNovoPost = () => {
    jogo.innerHTML = C.Tela({
      cena: 8, total: 12,
      conteudo: C.Card({ icone: "📸", titulo: "Novo post", selo: "seu primeiro!", conteudo: `
        <fieldset class="fotos post-fotos">
          <legend>Foto</legend>
          ${FOTOS.map((f) => `
            <label class="foto" for="post-foto-${f.id}">
              <input type="radio" name="post-foto" id="post-foto-${f.id}" value="${f.id}">
              ${imagem(f.id)}
              ${C.esc(f.rotulo)}
            </label>`).join("")}
        </fieldset>
        <fieldset class="legendas">
          <legend>Legenda</legend>
          ${LEGENDAS.map((l) => `
            <label class="legenda" for="post-legenda-${l.id}">
              <input type="radio" name="post-legenda" id="post-legenda-${l.id}" value="${l.id}">
              ${C.esc(l.texto)}
            </label>`).join("")}
        </fieldset>` +
        C.Interruptor({ id: "post-local", rotulo: "Adicionar localização", detalhe: `📍 ${ESCOLA}` }) }),
      lateral: C.Biscoitinho(...FALA_INICIO) +
        C.Escolhas("", C.Botao("Publicar", { primario: true, centro: true, acao: "publicar" })),
    });
  };

  const escolherFoto = (e) => {
    C.Som.clique();
    trocarBiscoitinho(...fotoDe(e.target.value).fala);
  };

  const escolherLegenda = (e) => {
    C.Som.clique();
    trocarBiscoitinho(...legendaDe(e.target.value).fala);
  };

  const alternarLocal = (e) => {
    C.Som.clique();
    trocarBiscoitinho(...FALA_LOCAL[e.target.checked ? "ligada" : "desligada"]);
  };

  const publicar = () => {
    const foto = escolhida("post-foto");
    const legenda = escolhida("post-legenda");
    if (!foto || !legenda) {
      trocarBiscoitinho(...FALA_FALTA);
      return jogo.querySelector(`input[name=${foto ? "post-legenda" : "post-foto"}]`).focus();
    }
    partida.postFoto = foto;
    partida.postLegenda = legenda;
    partida.postLocalizacao = document.getElementById("post-local").checked;
    telaFeed();
    guardarMigalhas([
      foto === "uniforme" && { id: "post-uniforme", licao: fotoDe(foto).licao },
      legenda === "agora" && { id: "post-agora", licao: legendaDe(legenda).licao },
      partida.postLocalizacao && { id: "post-localizacao", licao: LICAO_LOCAL },
    ].filter(Boolean));
  };

  // ---- Feed: o post publicado, o Lucas e o pedido de amizade ----

  // Perfil público atrai curtida de quem você não conhece. Esse é o lado ruim de "quanto mais, melhor".
  const curtidas = () => partida.perfilPublico
    ? "❤️ 48 curtidas · 39 de gente que você não conhece"
    : "❤️ 9 curtidas · todas da sua turma";

  const post = () => `
    <article class="post">
      <header class="post__topo">
        <span class="post__avatar foto--${partida.perfilFoto || "vazio"}" aria-hidden="true">${avatarDoJogador()}</span>
        <span><b>@${C.esc(partida.usuario)}</b><small>agora${partida.postLocalizacao ? ` · 📍 ${C.esc(ESCOLA)}` : ""}</small></span>
      </header>
      ${imagem(partida.postFoto, { grande: true })}
      <div class="post__corpo">
        <p class="post__legenda">${C.esc(legendaDe(partida.postLegenda).texto)}</p>
        <p class="post__curtidas">${curtidas()}</p>
        <p class="post__comentario"><b>${LUCAS.usuario}</b> ${C.esc(LUCAS.comentario)}</p>
      </div>
    </article>`;

  const pedido = () => `
    <div class="pedido">
      <span class="pedido__avatar foto--vazio" aria-hidden="true">🎮</span>
      <p><b>Gamer_Pro_17</b> quer ser seu amigo</p>
    </div>` + C.Etiqueta("🔍 Ver perfil dele", { acao: "ver-gamer" });

  // Perfil do desconhecido: os sinais estão todos ali, pra quem olha.
  const perfilDoGamer = () => `
    <section class="pp" aria-label="Perfil de Gamer_Pro_17">
      <div class="pp__capa"></div>
      <div class="pp__avatar foto--vazio" aria-hidden="true">🎮</div>
      <div class="pp__corpo">
        <div><b class="pp__nome">Gamer_Pro_17</b><span class="pp__usuario">@gamer_pro_17</span></div>
        <p class="pp__bio">Sorteio de skin todo dia 🔥 chama na DM</p>
        <ul class="pp__info">
          <li>🗓️ Entrou no FaceCookie ontem</li>
          <li>👥 0 amigos em comum</li>
          <li>📷 Nenhum post</li>
        </ul>
        <p class="pp__numeros"><b>0</b> posts · <b>3</b> seguidores · <b>0</b> amigos em comum</p>
      </div>
    </section>` +
    C.Dica("conta criada ontem, sem posts e sem nenhum amigo em comum. Você conhece essa pessoa?");

  const telaFeed = ({ vendoGamer = false } = {}) => {
    jogo.innerHTML = C.Tela({
      cena: 9, total: 12,
      conteudo: C.Card({ icone: vendoGamer ? "🎮" : "🏠", titulo: vendoGamer ? "Perfil de Gamer_Pro_17" : "Início", conteudo: vendoGamer
        ? `<div class="feed">${perfilDoGamer()}</div>` + C.Etiqueta("← Voltar", { acao: "fechar-gamer" })
        : `<div class="feed">${pedido()}<p class="notificacao">👤 <b>${LUCAS.usuario}</b> começou a seguir você</p>${post()}</div>` }),
      lateral: C.Biscoitinho(...(vendoGamer ? FALA_PERFIL : FALA_PEDIDO)) +
        C.Escolhas("", C.Botao("Aceitar", { primario: true, centro: true, acao: "aceitar-amizade" }) +
          C.Botao("Recusar", { centro: true, acao: "recusar-amizade" })),
    });
  };

  const responderPedido = (aceitou) => {
    partida.aceitouDesconhecido = aceitou;
    const postSeguro = partida.postFoto !== "uniforme" && partida.postLegenda !== "agora" && !partida.postLocalizacao;
    if (!aceitou && postSeguro) partida.coracoes += 1;
    telaPostPronto();
    if (aceitou)
      migalha("desconhecido-aceito", "Todo amigo aceito vê seus posts, sua escola e seus amigos. Aceite só quem você conhece de verdade.");
  };

  // ---- Fim da fase ----

  // A fase 4 entra aqui: trocar o botão "Jogar de novo" por um com a ação da próxima fase.
  const telaPostPronto = () => {
    jogo.innerHTML = C.Tela({
      cena: 10, total: 12,
      conteudo: C.Card({ icone: "🎉", titulo: "Primeiro post no ar!", variante: "acerto", conteudo:
        C.Titulo(partida.aceitouDesconhecido ? "Você tem um amigo novo: Gamer_Pro_17" : "Pedido recusado") +
        C.Texto("Próxima fase: a mensagem do desconhecido. Ainda está em construção.") }),
      lateral: C.Biscoitinho(...(partida.aceitouDesconhecido
        ? ["animado", "Viu? Já tem amigo novo! O Gamer_Pro_17 parece gente boa."]
        : ["confuso", "Recusou… tá bom. Mas se ele mandar mensagem, responde, tá?"])) +
        C.Escolhas("", C.Botao("Jogar de novo", { primario: true, centro: true, acao: "reiniciar" })),
    });
  };

  registrar({
    acoes: {
      "ir-post": telaNovoPost,
      publicar,
      "ver-gamer": () => telaFeed({ vendoGamer: true }),
      "fechar-gamer": () => telaFeed(),
      "aceitar-amizade": () => responderPedido(true),
      "recusar-amizade": () => responderPedido(false),
    },
    reacoes: {
      publicar: ["animado", "Vai, publica! Quero ver as curtidas!"],
      "aceitar-amizade": ["animado", "Isso! Mais um amigo!"],
      "recusar-amizade": ["triste", "Recusar? Coitado…"],
    },
    sons: { publicar: "aceitar" },
    entradas: Object.fromEntries([
      ...FOTOS.map((f) => [`post-foto-${f.id}`, escolherFoto]),
      ...LEGENDAS.map((l) => [`post-legenda-${l.id}`, escolherLegenda]),
      ["post-local", alternarLocal],
    ]),
  });
})();
