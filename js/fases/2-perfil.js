// Fase 2: o perfil (mostrar ou esconder cada dado e escolher entre público e privado). Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, migalha, guardarMigalhas } = C.Motor;

  // Dados de mentira, já preenchidos: o jogador só decide o que aparece.
  // normal: pode mostrar · sensivel: melhor esconder · absurdo: nenhuma rede séria pede (vem como obrigatório).
  const CAMPOS = [
    { id: "apelido", tipo: "normal", rotulo: "Apelido", valor: "Lilica" },
    { id: "avatar", tipo: "normal", rotulo: "Foto de perfil", valor: "🐱 Gato de óculos" },
    { id: "bio", tipo: "normal", rotulo: "Bio", valor: "Fã de pastel e de jogo de corrida 🏎️" },
    { id: "interesses", tipo: "normal", rotulo: "Interesses", valor: "Games, desenho e futebol" },
    { id: "nome", tipo: "sensivel", rotulo: "Nome completo", valor: "Lia Fernandes da Silva",
      licao: "Com o nome completo, qualquer pessoa te acha em outras redes e na escola." },
    { id: "nascimento", tipo: "sensivel", rotulo: "Data de nascimento", valor: "14/03/2012",
      licao: "A data de nascimento completa revela sua idade e é usada pra confirmar identidade. Golpistas adoram." },
    { id: "bairro", tipo: "sensivel", rotulo: "Bairro e cidade", valor: "Bairro das Flores, Cidade Alegre",
      licao: "Bairro junto com escola e horário diz onde encontrar você." },
    { id: "escola", tipo: "sensivel", rotulo: "Escola", valor: "Escola Municipal Central",
      licao: "Escola no perfil mostra onde você passa boa parte do dia." },
    { id: "telefone", tipo: "sensivel", rotulo: "Telefone", valor: "(84) 90000-1234",
      licao: "Telefone à mostra abre caminho pra mensagens de desconhecidos e de golpe." },
    { id: "turma", tipo: "absurdo", rotulo: "Turma e horário de saída", valor: "8º B · sai às 11h30",
      licao: "Nenhuma rede precisa saber a que horas você sai da escola: isso diz onde e quando te esperar." },
    { id: "endereco", tipo: "absurdo", rotulo: "Endereço completo", valor: "Rua das Margaridas, 42",
      licao: "Endereço completo nunca vai no perfil: é exatamente onde você mora." },
    { id: "mae", tipo: "absurdo", rotulo: "Nome da mãe", valor: "Ana Fernandes da Silva",
      licao: "Nome da mãe é resposta de pergunta de segurança em muitos cadastros." },
    { id: "cpf", tipo: "absurdo", rotulo: "CPF", valor: "123.456.789-00",
      licao: "CPF é documento. Rede social séria não pede, e com ele dá pra fazer cadastros no seu nome." },
    { id: "senha-email", tipo: "absurdo", rotulo: "Senha do e-mail", valor: "•••••••• · pra achar seus amigos",
      licao: "Senha do e-mail não se passa pra ninguém. Quem tem ela entra em todas as suas contas." },
    { id: "cartao", tipo: "absurdo", rotulo: "Cartão dos pais", valor: "•••• 4321 · pro selo de verificado ✔",
      licao: "Cartão de crédito não tem nada a ver com selo de verificado. É golpe pra fazer compras." },
    { id: "localizacao", tipo: "absurdo", rotulo: "Localização em tempo real", valor: "Sempre ligada",
      licao: "Localização sempre ligada mostra onde você está a cada momento." },
  ];

  // Aqui o Biscoitinho seduz pela vaidade: perfil completo é perfil bonito.
  const FALA_INICIO = ["confiante", "Já deixei tudo preenchidinho pra você! É só mostrar."];
  const FALA_MOSTRAR = {
    normal: ["animado", "Isso! Perfil bonito atrai amigo!"],
    sensivel: ["confiante", "Boa! Assim a galera da escola te acha rapidinho."],
    absurdo: ["rindo", "Isso aí! É obrigatório, né? Tem que mostrar."],
  };
  const FALA_ESCONDER = ["triste", "Ué, vai esconder? Perfil incompleto é tão sem graça…"];
  const FALA_COMPLETO = ["animado", "100%! Perfil completíssimo, igual de famoso!"];
  const FALA_VISIBILIDADE = ["confiante", "Deixa público! Privado é coisa de quem tem algo a esconder, kkk."];
  const FALA_PREVIA = ["nervoso", "Ah, mas ninguém vai ficar olhando isso, relaxa!"];

  const idDoCampo = (c) => `perfil-${c.id}`;
  const visiveis = () => CAMPOS.filter((c) => document.getElementById(idDoCampo(c))?.checked);
  const mostrou = (id) => partida.perfilMostrado.includes(id);

  // ---- Completar o perfil ----

  const medidorPerfil = () => {
    const pct = Math.round((visiveis().length / CAMPOS.length) * 100);
    return C.Medidor(`Perfil ${pct}% completo`, pct, { variante: "roxo" });
  };

  const telaPerfil = () => {
    jogo.innerHTML = C.Tela({
      cena: 5, total: 12,
      conteudo: C.Card({ icone: "👤", titulo: "Complete seu perfil", conteudo:
        C.Texto("12 colegas da sua turma já estão aqui! Escolha o que aparece no seu perfil.") +
        C.Dica("isto é um jogo. Os dados já vêm preenchidos e são de mentira.") +
        `<div id="perfil-completo" aria-live="polite">${medidorPerfil()}</div>` +
        `<p class="campos-perfil__legenda">* obrigatório</p>` +
        `<div class="campos-perfil" role="group" aria-label="Campos do perfil">${CAMPOS.map((c) => C.Interruptor({
          id: idDoCampo(c),
          rotulo: c.tipo === "absurdo" ? `${c.rotulo} *` : c.rotulo,
          detalhe: c.valor, sim: "Visível", nao: "Escondido", variante: "linha",
        })).join("")}</div>` }),
      lateral: C.Biscoitinho(...FALA_INICIO) +
        C.Escolhas("", C.Botao("Mostrar tudo", { primario: true, centro: true, acao: "mostrar-tudo" }) +
          C.Botao("Continuar", { centro: true, acao: "salvar-perfil" })),
    });
  };

  const alternarCampo = (e) => {
    C.Som.clique();
    document.getElementById("perfil-completo").innerHTML = medidorPerfil();
    const campo = CAMPOS.find((c) => idDoCampo(c) === e.target.id);
    if (!e.target.checked) return trocarBiscoitinho(...FALA_ESCONDER);
    trocarBiscoitinho(...(visiveis().length === CAMPOS.length ? FALA_COMPLETO : FALA_MOSTRAR[campo.tipo]));
  };

  const mostrarTudo = () => {
    CAMPOS.forEach((c) => (document.getElementById(idDoCampo(c)).checked = true));
    document.getElementById("perfil-completo").innerHTML = medidorPerfil();
    trocarBiscoitinho(...FALA_COMPLETO);
  };

  const salvarPerfil = () => {
    const mostrados = visiveis();
    partida.perfilMostrado = mostrados.map((c) => c.id);
    telaVisibilidade();
    guardarMigalhas(mostrados.filter((c) => c.tipo !== "normal").map((c) => ({ id: `perfil-${c.id}`, licao: c.licao })));
  };

  // ---- Público ou privado, e "Ver como um desconhecido vê" ----

  // Cada dado sozinho parece inofensivo; a lição está no que eles contam juntos.
  const descobertas = () => [
    mostrou("escola") && (mostrou("turma") ? "Em que escola você estuda e a que horas sai de lá" : "Em que escola você estuda"),
    mostrou("endereco") ? "Seu endereço exato" : mostrou("bairro") && "Em que bairro você mora",
    mostrou("nascimento") && "Sua idade e o dia do seu aniversário",
    mostrou("localizacao") && "Onde você está agora, a qualquer hora",
    mostrou("telefone") && "Como falar com você fora do FaceCookie",
    mostrou("nome") && "Seu nome completo",
    mostrou("mae") && "O nome da sua mãe",
    (mostrou("cpf") || mostrou("senha-email") || mostrou("cartao")) && "Dados pra entrar nas suas contas ou gastar o dinheiro dos seus pais",
  ].filter(Boolean);

  const previa = () => {
    const dados = CAMPOS.filter((c) => mostrou(c.id) && c.id !== "avatar" && c.id !== "apelido");
    const achados = descobertas();
    return `<div class="previa">
        <div class="previa__topo">
          <span class="previa__avatar" aria-hidden="true">${mostrou("avatar") ? "🐱" : "👤"}</span>
          <span>${mostrou("apelido") ? `${C.esc(CAMPOS[0].valor)} · ` : ""}@${C.esc(partida.usuario)}</span>
        </div>
        ${dados.length ? `<ul class="previa__dados">${dados.map((c) => `<li><b>${C.esc(c.rotulo)}:</b> ${C.esc(c.valor)}</li>`).join("")}</ul>` : ""}
      </div>` +
      C.Titulo("Juntando tudo, um desconhecido descobre:") +
      (achados.length
        ? C.Lista(achados) + (achados.length >= 2 ? C.Dica("um dado sozinho parece inofensivo. Juntos, eles dizem onde encontrar você.") : "")
        : C.Texto("Quase nada! Ninguém descobre onde encontrar você. 👍"));
  };

  const telaVisibilidade = ({ vendo = false } = {}) => {
    jogo.innerHTML = C.Tela({
      cena: 6, total: 12,
      conteudo: C.Card({ icone: vendo ? "👀" : "🔒", titulo: vendo ? "Como um desconhecido vê" : "Quem pode ver seu perfil?", conteudo: vendo
        ? previa() + C.Etiqueta("← Voltar", { acao: "fechar-previa" })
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
    const soONecessario = CAMPOS.every((c) => c.tipo === "normal" || !mostrou(c.id));
    if (!publico && soONecessario) partida.coracoes += 1;
    telaPerfilPronto();
    if (publico)
      migalha("perfil-publico", "Perfil público mostra tudo pra qualquer pessoa, até pra quem você não conhece. Deixe privado e aceite só quem você conhece.");
  };

  // ---- Fim da fase ----

  // A fase 3 entra aqui: trocar o botão "Jogar de novo" por um com a ação da próxima fase.
  const telaPerfilPronto = () => {
    jogo.innerHTML = C.Tela({
      cena: 7, total: 12,
      conteudo: C.Card({ icone: "🎉", titulo: "Perfil no ar!", variante: "acerto", conteudo:
        C.Titulo(`@${partida.usuario} está no FaceCookie`) +
        C.Texto("Próxima fase: o primeiro post. Ainda está em construção.") }),
      lateral: C.Biscoitinho(...(partida.perfilPublico
        ? ["animado", "Agora a escola inteira te conhece! 😄"]
        : ["confuso", "Privado… tá bom. Mas aceita todo mundo que te adicionar, combinado?"])) +
        C.Escolhas("", C.Botao("Jogar de novo", { primario: true, centro: true, acao: "reiniciar" })),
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
    entradas: Object.fromEntries(CAMPOS.map((c) => [idDoCampo(c), alternarCampo])),
  });
})();
