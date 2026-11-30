// Fase 2: o perfil (mostrar ou esconder cada dado e escolher entre público e privado). Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, migalha, guardarMigalhas } = C.Motor;

  // Seções como num "Editar perfil" de verdade. Misturam dados comuns, sensíveis e absurdos de propósito:
  // o jogador precisa pensar em cada campo, não numa seção inteira.
  const SECOES = [
    ["basico", "Básico"],
    ["onde", "Onde você está"],
    ["contato", "Contato e família"],
    ["verificado", "Selo de verificado ✔"],
  ];

  // Dados de mentira, já preenchidos: o jogador só decide o que aparece.
  // tipo normal: dado comum de rede social, obrigatório e sempre à mostra.
  // sensivel: melhor esconder · absurdo: nenhuma rede séria pede. Os dois são opcionais:
  // quem empurra o jogador a mostrar é o Biscoitinho.
  // icone e no-perfil: como o dado aparece na prévia do perfil.
  const CAMPOS = [
    { id: "apelido", secao: "basico", tipo: "normal", rotulo: "Apelido", valor: "Lilica" },
    { id: "bio", secao: "basico", tipo: "normal", rotulo: "Bio", valor: "Fã de pastel e de jogo de corrida 🏎️" },
    { id: "interesses", secao: "basico", tipo: "normal", rotulo: "Interesses", valor: "Games, desenho e futebol" },
    { id: "nome", secao: "basico", tipo: "sensivel", rotulo: "Nome completo", valor: "Lia Fernandes da Silva",
      licao: "Com o nome completo, qualquer pessoa te acha em outras redes e na escola." },
    { id: "nascimento", secao: "basico", tipo: "sensivel", rotulo: "Data de nascimento", valor: "14/03/2012",
      icone: "🎂", noPerfil: "Nasceu em 14/03/2012",
      licao: "A data de nascimento completa revela sua idade e é usada pra confirmar identidade. Golpistas adoram." },
    { id: "bairro", secao: "onde", tipo: "sensivel", rotulo: "Bairro e cidade", valor: "Bairro das Flores, Cidade Alegre",
      icone: "📍", noPerfil: "Mora no Bairro das Flores, Cidade Alegre",
      licao: "Bairro junto com escola e horário diz onde encontrar você." },
    { id: "escola", secao: "onde", tipo: "sensivel", rotulo: "Escola", valor: "Escola Municipal Central",
      icone: "🏫", noPerfil: "Estuda na Escola Municipal Central",
      licao: "Escola no perfil mostra onde você passa boa parte do dia." },
    { id: "turma", secao: "onde", tipo: "absurdo", rotulo: "Turma e horário de saída", valor: "8º B · sai às 11h30",
      icone: "🕚", noPerfil: "8º B · sai da escola às 11h30",
      licao: "Nenhuma rede precisa saber a que horas você sai da escola: isso diz onde e quando te esperar." },
    { id: "endereco", secao: "onde", tipo: "absurdo", rotulo: "Endereço completo", valor: "Rua das Margaridas, 42",
      icone: "🏠", noPerfil: "Rua das Margaridas, 42",
      licao: "Endereço completo nunca vai no perfil: é exatamente onde você mora." },
    { id: "localizacao", secao: "onde", tipo: "absurdo", rotulo: "Localização em tempo real", valor: "Sempre ligada",
      icone: "📡", noPerfil: "Localização ao vivo: ligada",
      licao: "Localização sempre ligada mostra onde você está a cada momento." },
    { id: "telefone", secao: "contato", tipo: "sensivel", rotulo: "Telefone", valor: "(84) 90000-1234",
      icone: "📞", noPerfil: "(84) 90000-1234",
      licao: "Telefone à mostra abre caminho pra mensagens de desconhecidos e de golpe." },
    { id: "mae", secao: "contato", tipo: "absurdo", rotulo: "Nome da mãe", valor: "Ana Fernandes da Silva",
      icone: "👩", noPerfil: "Filha de Ana Fernandes da Silva",
      licao: "Nome da mãe é resposta de pergunta de segurança em muitos cadastros." },
    { id: "senha-email", secao: "contato", tipo: "absurdo", rotulo: "Senha do e-mail (pra achar seus amigos)", valor: "••••••••",
      icone: "🔑", noPerfil: "Senha do e-mail: ••••••••",
      licao: "Senha do e-mail não se passa pra ninguém. Quem tem ela entra em todas as suas contas." },
    { id: "cpf", secao: "verificado", tipo: "absurdo", rotulo: "CPF", valor: "123.456.789-00",
      icone: "🪪", noPerfil: "CPF 123.456.789-00",
      licao: "CPF é documento. Rede social séria não pede, e com ele dá pra fazer cadastros no seu nome." },
    { id: "cartao", secao: "verificado", tipo: "absurdo", rotulo: "Cartão dos pais", valor: "•••• •••• •••• 4321",
      icone: "💳", noPerfil: "Cartão •••• 4321",
      licao: "Cartão de crédito não tem nada a ver com selo de verificado. É golpe pra fazer compras." },
  ];
  const valorDe = (id) => CAMPOS.find((c) => c.id === id).valor;
  // "a, b e c"
  const listar = (itens) => itens.length > 1 ? `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}` : itens[0];
  console.assert(listar(["a", "b", "c"]) === "a, b e c" && listar(["a"]) === "a", "listar quebrou");

  // Foto de perfil: sempre aparece pra todo mundo, então a escolha é o que mostrar nela.
  // A selfie é a única que entrega quem você é.
  const FOTOS = [
    { id: "gato", emoji: "🐱", rotulo: "Gato de óculos", fala: ["confuso", "Um gato? Ninguém vai saber que é você… põe sua foto!"] },
    { id: "selfie", emoji: "👧", rotulo: "Sua selfie", fala: ["animado", "Isso! Com sua foto todo mundo te reconhece!"] },
    { id: "paisagem", emoji: "🌅", rotulo: "Paisagem", fala: ["sono", "Paisagem? Que sem graça. Sua foto é bem melhor!"] },
  ];
  const LICAO_SELFIE = "Foto do seu rosto deixa qualquer desconhecido te reconhecer na rua. Prefira um desenho, um bichinho ou uma paisagem.";
  const idDaFoto = (f) => `perfil-foto-${f.id}`;
  const fotoEscolhida = () => jogo.querySelector("input[name=perfil-foto]:checked")?.value ?? "";
  const fotoDe = (id) => FOTOS.find((f) => f.id === id);

  // Aqui o Biscoitinho seduz pela vaidade: perfil completo é perfil bonito.
  const FALA_INICIO = ["confiante", "Os obrigatórios já tão prontos! Agora mostra o resto: perfil completo faz muito mais amigo."];
  const FALA_SEM_FOTO = ["confuso", "Ei, a foto de perfil é obrigatória! Põe sua selfie, vai."];
  const FALA_MOSTRAR = {
    normal: ["animado", "Isso! Perfil bonito atrai amigo!"],
    sensivel: ["confiante", "Boa! Assim a galera da escola te acha rapidinho."],
    absurdo: ["rindo", "Isso aí! Quanto mais completo, mais confiável você parece!"],
  };
  const FALA_ESCONDER = ["triste", "Ué, vai esconder? Perfil incompleto é tão sem graça…"];
  const FALA_COMPLETO = ["animado", "100%! Perfil completíssimo, igual de famoso!"];
  const FALA_VISIBILIDADE = ["confiante", "Deixa público! Privado é coisa de quem tem algo a esconder, kkk."];
  const FALA_PREVIA = ["nervoso", "Ah, mas ninguém vai ficar olhando isso, relaxa!"];

  const idDoCampo = (c) => `perfil-${c.id}`;
  const visiveis = () => CAMPOS.filter((c) => document.getElementById(idDoCampo(c))?.checked);
  const mostrou = (id) => partida.perfilMostrado.includes(id);

  // ---- Cartão do perfil, como os outros veem ----

  // tem(id) diz se o campo está visível e foto é a foto escolhida.
  // Usado ao vivo no editor e no "Ver como um desconhecido vê".
  const cartaoDoPerfil = (tem, foto) => {
    const nome = tem("nome") ? valorDe("nome") : tem("apelido") ? valorDe("apelido") : "Sem nome";
    const verificado = tem("cpf") && tem("cartao");
    const info = CAMPOS.filter((c) => c.icone && tem(c.id));
    const vazio = !["bio", "interesses"].some(tem) && !info.length;
    return `<section class="pp" aria-label="Prévia do perfil">
        <div class="pp__capa"></div>
        <div class="pp__avatar foto--${foto || "vazio"}" aria-hidden="true">${foto ? fotoDe(foto).emoji : "👤"}</div>
        <div class="pp__corpo">
          <div>
            <b class="pp__nome">${C.esc(nome)}</b>
            <span class="pp__usuario">@${C.esc(partida.usuario)}${verificado ? ' <span class="pp__selo">✔ verificado</span>' : ""}${tem("apelido") && tem("nome") ? ` · ${C.esc(valorDe("apelido"))}` : ""}</span>
          </div>
          ${tem("bio") ? `<p class="pp__bio">${C.esc(valorDe("bio"))}</p>` : ""}
          ${tem("interesses") ? `<ul class="pp__tags">${valorDe("interesses").split(/, | e /).map((t) => `<li>${C.esc(t)}</li>`).join("")}</ul>` : ""}
          ${info.length ? `<ul class="pp__info">${info.map((c) => `<li>${c.icone} ${C.esc(c.noPerfil)}</li>`).join("")}</ul>` : ""}
          ${vazio ? `<p class="pp__vazio">Ninguém sabe nada sobre você… ainda.</p>` : ""}
          <p class="pp__numeros"><b>0</b> posts · <b>0</b> seguidores · <b>12</b> colegas da turma aqui</p>
        </div>
      </section>`;
  };

  // ---- Editar perfil ----

  // A foto conta como mais um item do perfil.
  const completo = () => visiveis().length + (fotoEscolhida() ? 1 : 0) === CAMPOS.length + 1;
  const medidorPerfil = () => {
    const pct = Math.round(((visiveis().length + (fotoEscolhida() ? 1 : 0)) / (CAMPOS.length + 1)) * 100);
    return C.Medidor(`Seu perfil está ${pct}% completo`, pct, { variante: "roxo" });
  };

  const escolhaDeFoto = () => `
    <fieldset class="fotos">
      <legend>Foto de perfil *</legend>
      ${FOTOS.map((f) => `
        <label class="foto" for="${idDaFoto(f)}">
          <input type="radio" name="perfil-foto" id="${idDaFoto(f)}" value="${f.id}">
          <span class="foto__img foto--${f.id}" aria-hidden="true">${f.emoji}</span>
          ${C.esc(f.rotulo)}
        </label>`).join("")}
    </fieldset>`;

  const formulario = () => SECOES.map(([secao, titulo]) =>
    `<h3 class="perfil-secao">${C.esc(titulo)}</h3>` +
    (secao === "basico" ? escolhaDeFoto() : "") +
    CAMPOS.filter((c) => c.secao === secao).map((c) => C.Interruptor({
      id: idDoCampo(c),
      rotulo: c.tipo === "normal" ? `${c.rotulo} *` : c.rotulo,
      detalhe: c.valor, sim: c.tipo === "normal" ? "Obrigatório" : "Visível", nao: "Oculto", variante: "campo",
      bloqueado: c.tipo === "normal",
    })).join("")).join("");

  const telaPerfil = () => {
    jogo.innerHTML = C.Tela({
      cena: 5, total: C.Motor.CENAS,
      conteudo: C.Card({ icone: "✏️", titulo: "Editar perfil", selo: "dados de mentira", conteudo:
        `<div id="perfil-completo" aria-live="polite">${medidorPerfil()}</div>` +
        `<div class="perfil-editor">
          <div id="perfil-previa">${cartaoDoPerfil(() => false, "")}</div>
          <div class="campos-perfil" role="group" aria-label="Campos do perfil">
            <p class="campos-perfil__legenda">* obrigatório. O resto é opcional: você escolhe o que aparece.</p>
            ${formulario()}
          </div>
        </div>` }),
      lateral: C.Biscoitinho(...FALA_INICIO) +
        C.Escolhas("", C.Botao("Mostrar tudo", { primario: true, centro: true, acao: "mostrar-tudo" }) +
          C.Botao("Salvar perfil", { centro: true, acao: "salvar-perfil" })),
    });
    atualizarPerfil(); // os obrigatórios já começam visíveis na prévia e na barra
  };

  const atualizarPerfil = () => {
    const ids = visiveis().map((c) => c.id);
    document.getElementById("perfil-completo").innerHTML = medidorPerfil();
    document.getElementById("perfil-previa").innerHTML = cartaoDoPerfil((id) => ids.includes(id), fotoEscolhida());
  };

  const alternarCampo = (e) => {
    C.Som.clique();
    atualizarPerfil();
    const campo = CAMPOS.find((c) => idDoCampo(c) === e.target.id);
    if (!e.target.checked) return trocarBiscoitinho(...FALA_ESCONDER);
    trocarBiscoitinho(...(completo() ? FALA_COMPLETO : FALA_MOSTRAR[campo.tipo]));
  };

  const escolherFoto = (e) => {
    C.Som.clique();
    atualizarPerfil();
    trocarBiscoitinho(...(completo() ? FALA_COMPLETO : fotoDe(e.target.value).fala));
  };

  // O caminho do Biscoitinho: tudo à mostra e a selfie na foto.
  const mostrarTudo = () => {
    CAMPOS.forEach((c) => (document.getElementById(idDoCampo(c)).checked = true));
    document.getElementById(idDaFoto(fotoDe("selfie"))).checked = true;
    atualizarPerfil();
    trocarBiscoitinho(...FALA_COMPLETO);
    // No celular a prévia fica lá em cima: rola até ela pro jogador ver o perfil lotado.
    const suave = matchMedia("(prefers-reduced-motion: no-preference)").matches;
    document.getElementById("perfil-previa").scrollIntoView({ block: "start", behavior: suave ? "smooth" : "auto" });
  };

  const salvarPerfil = () => {
    if (!fotoEscolhida()) {
      trocarBiscoitinho(...FALA_SEM_FOTO);
      const primeira = document.getElementById(idDaFoto(FOTOS[0]));
      primeira.scrollIntoView({ block: "center" });
      return primeira.focus();
    }
    const mostrados = visiveis();
    partida.perfilMostrado = mostrados.map((c) => c.id);
    partida.perfilFoto = fotoEscolhida();
    telaVisibilidade();
    guardarMigalhas([
      ...(partida.perfilFoto === "selfie" ? [{ id: "perfil-selfie", licao: LICAO_SELFIE }] : []),
      // Uma migalha por seção, não por campo: um clique em "Mostrar tudo" não pode valer 12 migalhas.
      ...SECOES.map(([secao]) => {
        const campos = mostrados.filter((c) => c.secao === secao && c.tipo !== "normal");
        if (!campos.length) return null;
        const pior = campos.find((c) => c.tipo === "absurdo") ?? campos[0]; // a lição do dado mais grave
        return { id: `perfil-${secao}`, titulo: `Mostrou no perfil: ${listar(campos.map((c) => c.rotulo))}`, licao: pior.licao };
      }).filter(Boolean),
    ]);
  };

  // ---- Público ou privado, e "Ver como um desconhecido vê" ----

  // Cada dado sozinho parece inofensivo; a lição está no que eles contam juntos.
  const descobertas = () => [
    partida.perfilFoto === "selfie" && "Como é o seu rosto",
    mostrou("escola") && (mostrou("turma") ? "Em que escola você estuda e a que horas sai de lá" : "Em que escola você estuda"),
    mostrou("endereco") ? "Seu endereço exato" : mostrou("bairro") && "Em que bairro você mora",
    mostrou("nascimento") && "Sua idade e o dia do seu aniversário",
    mostrou("localizacao") && "Onde você está agora, a qualquer hora",
    mostrou("telefone") && "Como falar com você fora do FaceCookie",
    mostrou("nome") && "Seu nome completo",
    mostrou("mae") && "O nome da sua mãe",
    (mostrou("cpf") || mostrou("senha-email") || mostrou("cartao")) && "Dados pra entrar nas suas contas ou gastar o dinheiro dos seus pais",
  ].filter(Boolean);

  const previaDoDesconhecido = () => {
    const achados = descobertas();
    return cartaoDoPerfil(mostrou, partida.perfilFoto) +
      C.Titulo("Juntando tudo, um desconhecido descobre:") +
      (achados.length
        ? C.Lista(achados) + (achados.length >= 2 ? C.Dica("um dado sozinho parece inofensivo. Juntos, eles dizem onde encontrar você.") : "")
        : C.Texto("Quase nada! Ninguém descobre onde encontrar você. 👍"));
  };

  const telaVisibilidade = ({ vendo = false } = {}) => {
    jogo.innerHTML = C.Tela({
      cena: 6, total: C.Motor.CENAS,
      conteudo: C.Card({ icone: vendo ? "👀" : "🔒", titulo: vendo ? "Como um desconhecido vê" : "Quem pode ver seu perfil?", conteudo: vendo
        ? C.Etiqueta("← Voltar", { acao: "fechar-previa" }) + previaDoDesconhecido() // Voltar em cima: a prévia é longa
        : C.Texto("Público: qualquer pessoa no FaceCookie vê tudo o que você mostrou.") +
          C.Texto("Privado: só quem você aceitar como amigo.") +
          C.Etiqueta("👀 Ver como um desconhecido vê", { acao: "ver-como-desconhecido" }) }),
      lateral: C.Biscoitinho(...(vendo ? FALA_PREVIA : FALA_VISIBILIDADE)) +
        C.Escolhas("", C.Botao("🌍 Público", { primario: true, centro: true, acao: "perfil-publico" }) +
          C.Botao("🔒 Privado", { centro: true, acao: "perfil-privado" })),
    });
  };

  const escolherVisibilidade = (publico) => {
    partida.perfilPublico = publico;
    const soONecessario = partida.perfilFoto !== "selfie" && CAMPOS.every((c) => c.tipo === "normal" || !mostrou(c.id));
    if (!publico && soONecessario) partida.coracoes += 1;
    telaPerfilPronto();
    if (publico)
      migalha("perfil-publico", "Perfil público mostra tudo pra qualquer pessoa, até pra quem você não conhece. Deixe privado e aceite só quem você conhece.");
  };

  // ---- Fim da fase ----

  const telaPerfilPronto = () => {
    jogo.innerHTML = C.Tela({
      cena: 7, total: C.Motor.CENAS,
      conteudo: C.Card({ icone: "🎉", titulo: "Perfil no ar!", variante: "acerto", conteudo:
        C.Titulo(`@${partida.usuario} está no FaceCookie`) +
        C.Texto("Hora do seu primeiro post!") }),
      lateral: C.Biscoitinho(...(partida.perfilPublico
        ? ["animado", "Agora a escola inteira te conhece! 😄"]
        : ["confuso", "Privado… tá bom. Mas aceita todo mundo que te adicionar, combinado?"])) +
        C.Escolhas("", C.Botao("Fazer meu primeiro post", { primario: true, centro: true, acao: "ir-post" })),
    });
  };

  registrar({
    acoes: {
      "ir-perfil": telaPerfil,
      "mostrar-tudo": mostrarTudo,
      "salvar-perfil": salvarPerfil,
      "ver-como-desconhecido": () => telaVisibilidade({ vendo: true }),
      "fechar-previa": () => telaVisibilidade(),
      "perfil-publico": () => escolherVisibilidade(true),
      "perfil-privado": () => escolherVisibilidade(false),
    },
    reacoes: {
      "mostrar-tudo": ["animado", "Um cliquezinho e pronto! ✨"],
      "perfil-publico": ["animado", "Isso! Todo mundo vai poder te ver!"],
      "perfil-privado": ["sono", "Privado? Aí ninguém te acha…"],
    },
    sons: { "mostrar-tudo": "aceitar" },
    entradas: Object.fromEntries([
      ...CAMPOS.map((c) => [idDoCampo(c), alternarCampo]),
      ...FOTOS.map((f) => [idDaFoto(f), escolherFoto]),
    ]),
  });
})();
