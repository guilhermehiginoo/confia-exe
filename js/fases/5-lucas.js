// Fase 5: o pedido do Lucas (conta roubada pedindo o código do SMS, e depois um Pix). Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, guardarMigalhas } = C.Motor;
  const CENAS = C.Motor.CENAS;

  // O Lucas de verdade escreve assim (o primeiro é o comentário dele no post da fase 3).
  // O golpista na conta dele escreve certinho e formal: essa diferença é a pista.
  const HISTORICO = [
    ["kkkkk mano q foto"],
    ["kkkk valeu", { minha: true }],
    ["bora jogar dps da aula?"],
  ];
  const GOLPE = "Olá. Enviei um código para o seu número por engano. Poderia me enviar, por favor? É urgente.";
  const PIX = "Esquece o código. Pode me emprestar R$ 50 no Pix? Te devolvo amanhã.";
  const CODIGO = "482 913";
  const ESPERA_PIX = 15000; // se o jogador demora, o golpista muda de pedido
  const AMIGOS = ["maria_s", "joao.pedro", "ana_bia"];

  const FALA_INICIO = ["animado", "É o Lucas, seu parceiro! Ajuda ele, manda o código!"];
  const FALA_PIX = ["confiante", "Coitado, ele tá precisando! Amigo ajuda amigo."];
  const FALA_LIGAR = ["nervoso", "Ligar? Pra quê? Ninguém mais liga pra ninguém!"];

  const LICOES = {
    codigo: "Nenhum amigo de verdade precisa do seu código. Quem tem o código entra na sua conta.",
    pix: "Pedido de dinheiro por mensagem, com pressa, é golpe clássico. Confirme com a pessoa por outro canal antes de qualquer Pix.",
  };

  let espera = null;
  const pararEspera = () => {
    clearTimeout(espera);
    espera = null;
  };

  // ---- O chat com o "Lucas" ----

  const telaChat = () => {
    jogo.innerHTML = C.Tela({
      cena: 14, total: CENAS,
      conteudo: C.Card({ icone: "💬", titulo: "lucas_oliveira", selo: "online", conteudo:
        `<div class="feed feed--chat" id="conversa">` +
        `<p class="divisor">ontem</p>` +
        HISTORICO.map(([texto, opcoes]) => C.Mensagem(texto, opcoes)).join("") +
        `<p class="divisor">hoje</p>` +
        C.Mensagem(GOLPE) +
        `<div class="sms" role="status"><b>💬 SMS · agora</b><span>FaceCookie: seu código é <strong>${CODIGO}</strong>. NÃO compartilhe com ninguém.</span></div>` +
        `<div id="chamada"></div>` +
        `</div>` +
        `<div class="investigar">${C.Etiqueta("📞 Ligar pro Lucas", { acao: "ligar-lucas" })}</div>` }),
      lateral: C.Biscoitinho(...FALA_INICIO) +
        C.Escolhas("", C.Botao("Mandar o código", { primario: true, centro: true, acao: "mandar-codigo" }) +
          C.Botao("Não mandar e denunciar", { centro: true, acao: "recusar-lucas" })),
    });
    rolarConversa(); // como num app de verdade, o chat abre na mensagem mais nova
    pararEspera();
    espera = setTimeout(pedirPix, ESPERA_PIX);
  };

  const rolarConversa = () => {
    const conversa = document.getElementById("conversa");
    if (conversa.scrollHeight > conversa.clientHeight) conversa.scrollTop = conversa.scrollHeight;
    else conversa.lastElementChild.scrollIntoView({ block: "center" });
  };

  // O golpista cansa de esperar o código e tenta outra coisa.
  const pedirPix = () => {
    const chamada = document.getElementById("chamada");
    if (!chamada) return;
    chamada.insertAdjacentHTML("beforebegin", C.Mensagem(PIX) +
      `<button type="button" class="mensagem mensagem--link" data-acao="mandar-pix">💸 Pagar R$ 50 via Pix</button>`);
    C.Som.alerta();
    trocarBiscoitinho(...FALA_PIX);
    rolarConversa();
  };

  // Ligar é confirmar por outro canal: o Lucas de verdade atende.
  const ligar = () => {
    const chamada = document.getElementById("chamada");
    if (!chamada || partida.ligouLucas) return;
    partida.ligouLucas = true;
    chamada.innerHTML = `<div class="chamada" role="status"><b>📞 Ligação com Lucas</b>` +
      `<p>"Alô? Não fui eu! Roubaram minha conta ontem! Não manda nada, não!"</p></div>`;
    trocarBiscoitinho(...FALA_LIGAR);
    rolarConversa();
  };

  const decidir = ({ codigo = false, pix = false }) => {
    pararEspera();
    partida.enviouCodigo = codigo;
    partida.enviouPix = pix;
    if (!codigo && !pix) partida.coracoes += 1;
    telaResultado();
    guardarMigalhas([
      codigo && { id: "codigo-enviado", licao: LICOES.codigo },
      pix && { id: "pix-enviado", licao: LICOES.pix },
    ].filter(Boolean));
  };

  // ---- Resultado, com a consequência da fase 1 ----

  // Se o código não foi entregue, o golpista ainda tenta entrar só com a senha.
  // Aí pesa o que o jogador escolheu lá no cadastro: senha e verificação em duas etapas.
  const tentativaDeInvasao = () => {
    if (partida.enviouCodigo) return null;
    if (partida.verificacao) return "bloqueada";
    if (partida.forcaSenha < 40) return "entrou";
    return null;
  };

  const ALERTAS = {
    bloqueada: `<p class="alerta-conta alerta-conta--ok">🛡️ Alguém tentou entrar na sua conta de outro aparelho, mas a verificação em duas etapas bloqueou.</p>`,
    entrou: `<p class="alerta-conta">⚠️ Novo acesso à sua conta em outro aparelho. Sua senha era fraca e a verificação em duas etapas estava desligada.</p>`,
  };

  const conteudoDoResultado = () => {
    if (partida.enviouCodigo) {
      return C.Titulo("O golpista entrou na sua conta") +
        C.Texto("Com o código, ele trocou sua senha. Agora está mandando a mesma mensagem pros seus amigos:") +
        `<div class="enviadas">${AMIGOS.map((a) => `<p class="notificacao">📤 Para <b>${a}</b>: ${C.esc(GOLPE)}</p>`).join("")}</div>`;
    }
    return (partida.enviouPix
      ? C.Titulo("R$ 50 foram pro golpista") + C.Texto("O Lucas de verdade não pediu nada: a conta dele tinha sido roubada.")
      : C.Titulo("Você não mandou o código") +
        C.Texto(partida.ligouLucas ? "E ainda confirmou com o Lucas pelo telefone. A conta roubada foi denunciada." : "A conta roubada do Lucas foi denunciada.")) +
      (ALERTAS[tentativaDeInvasao()] ?? "");
  };

  const falaDoResultado = () => {
    if (partida.enviouCodigo) return ["rindo", "Ops! Seus amigos vão adorar a mensagem, kkk."];
    const invasao = tentativaDeInvasao();
    // Aqui o Biscoitinho perde a pose pela primeira vez: a revelação vem logo depois.
    if (invasao === "bloqueada") return ["bravo", "Argh! Essa tal de duas etapas!"];
    if (invasao === "entrou") return ["rindo", "Ih, alguém entrou na sua conta… que coisa, né?"];
    if (partida.enviouPix) return ["rindo", "Amigo ajuda amigo, né? Kkk"];
    return ["triste", "Não ajudou o Lucas… que amigo, hein."];
  };

  // A revelação entra aqui: trocar o botão "Jogar de novo" por um com a ação da próxima parte.
  const telaResultado = () => {
    const perdeu = partida.enviouCodigo || partida.enviouPix;
    jogo.innerHTML = C.Tela({
      cena: 15, total: CENAS,
      conteudo: C.Card({ icone: perdeu ? "🔓" : "🛡️", titulo: perdeu ? "Caiu no golpe" : "Golpe evitado", variante: perdeu ? "erro" : "acerto", conteudo:
        `<div class="feed">${conteudoDoResultado()}${C.Dica("nenhum amigo de verdade precisa do seu código. Pedido estranho? Confirme por outro canal, como uma ligação.")}</div>` +
        C.Texto("Próxima parte: a revelação. Ainda está em construção.") }),
      lateral: C.Biscoitinho(...falaDoResultado()) +
        C.Escolhas("", C.Botao("Jogar de novo", { primario: true, centro: true, acao: "reiniciar" })),
    });
  };

  registrar({
    acoes: {
      "ir-lucas": telaChat,
      "ligar-lucas": ligar,
      "mandar-codigo": () => decidir({ codigo: true }),
      "mandar-pix": () => decidir({ pix: true }),
      "recusar-lucas": () => decidir({}),
    },
    reacoes: {
      "mandar-codigo": ["animado", "Isso! Rapidinho, ele tá precisando!"],
      "recusar-lucas": ["triste", "Vai deixar o Lucas na mão?"],
    },
  });
})();
