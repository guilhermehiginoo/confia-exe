// Motor do jogo: estado da partida, avisos, Biscoitinho, som e cliques. Cada fase se registra aqui.
(function () {
  const C = window.Confia;
  const jogo = document.getElementById("jogo");
  // Escolhas da partida, usadas depois no dossiê.
  const partida = {
    usuario: "", forcaSenha: 0, verificacao: false,
    leuTermos: false, aceitouTermos: false, leitorAtento: false, clausulasAchadas: [],
    perfilMostrado: [], perfilPublico: false, // ids dos campos que o jogador deixou visíveis
    perfilFoto: "", // gato, selfie ou paisagem
    postFoto: "", postLegenda: "", postLocalizacao: false, aceitouDesconhecido: false,
    clicouLink: false, bloqueouGamer: false, spamCliques: 0, entregouSenhaSpam: false, deuPermissaoSpam: false,
    ligouLucas: false, enviouCodigo: false, enviouPix: false,
    coracoes: 0, // 1 por fase bem resolvida, usados na batalha final
    migalhas: [],
  };

  // data-acao do botão: função chamada no clique. Recarregar a página zera a partida.
  const acoes = { reiniciar: () => location.reload() };
  const reacoes = {}; // data-acao do botão: [emoção, fala] quando o mouse passa por cima
  const sons = {}; // data-acao do botão: nome em C.Som que substitui o som de clique
  const entradas = {}; // id do campo: função chamada enquanto o jogador digita

  // Todas as fases dividem os mesmos nomes, então repetir um é erro.
  const juntar = (destino, novos = {}) =>
    Object.entries(novos).forEach(([nome, valor]) => {
      if (nome in destino) throw new Error(`Nome repetido entre fases: ${nome}`);
      destino[nome] = valor;
    });

  const registrar = (fase) => {
    juntar(acoes, fase.acoes);
    juntar(reacoes, fase.reacoes);
    juntar(sons, fase.sons);
    juntar(entradas, fase.entradas);
  };

  const ir = (acao) => acoes[acao]();

  // Pré-carrega as expressões pra troca ser instantânea, sem o Biscoitinho piscar.
  C.EMOCOES.forEach((e) => (new Image().src = `assets/biscoitinho/web/${e}.png`));

  // Troca só a imagem e a fala, no lugar: recriar o elemento faz a imagem sumir por um instante.
  const trocarBiscoitinho = (emocao, fala) => {
    const img = jogo.querySelector(".biscoitinho__img");
    const balao = jogo.querySelector(".fala");
    if (!img || !balao) return;
    img.src = `assets/biscoitinho/web/${emocao}.png`;
    img.alt = `Biscoitinho, ${emocao}`;
    balao.innerHTML = `<b>Biscoitinho:</b> ${C.esc(fala)}`;
  };

  // Escolha arriscada vira migalha. Na hora não explica nada: a lição vem no dossiê do final.
  const avisos = document.getElementById("avisos");
  const notificar = (aviso, som, ms = 5000) => {
    avisos.insertAdjacentHTML("beforeend", C.Aviso(aviso));
    const el = avisos.lastElementChild;
    som();
    setTimeout(() => el.remove(), ms);
  };
  // Várias migalhas de uma vez viram um aviso só.
  const guardarMigalhas = (novas) => {
    if (!novas.length) return;
    partida.migalhas.push(...novas);
    notificar({
      icone: "🍪", variante: "migalha",
      titulo: `+${novas.length} ${novas.length === 1 ? "migalha" : "migalhas"} (${partida.migalhas.length})`,
      texto: "Alguém guardou isso sobre você…",
    }, C.Som.alerta);
  };
  const migalha = (id, licao) => guardarMigalhas([{ id, licao }]);
  avisos.addEventListener("click", (e) => e.target.closest(".aviso__fechar")?.closest(".aviso").remove());

  // No PC, o Biscoitinho reage quando o mouse passa por cima de certos botões.
  let antesDoHover = null;
  jogo.addEventListener("mouseover", (e) => {
    const botao = e.target.closest("[data-acao]");
    const reacao = reacoes[botao?.dataset.acao];
    if (!reacao || antesDoHover || !matchMedia("(hover: hover)").matches) return;
    const img = jogo.querySelector(".biscoitinho__img");
    antesDoHover = [img?.src.split("/").pop().replace(".png", ""), jogo.querySelector(".fala")?.textContent.replace(/^Biscoitinho:\s*/, "")];
    trocarBiscoitinho(...reacao);
    C.Som.reacao();
  });
  jogo.addEventListener("mouseout", (e) => {
    const botao = e.target.closest("[data-acao]");
    if (!antesDoHover || !reacoes[botao?.dataset.acao] || botao.contains(e.relatedTarget)) return;
    trocarBiscoitinho(...antesDoHover);
    antesDoHover = null;
  });

  jogo.addEventListener("click", (e) => {
    const alvo = e.target.closest("[data-acao]");
    const acao = alvo?.dataset.acao;
    if (!acao) return;
    C.Som[sons[acao] ?? "clique"]();
    antesDoHover = null;
    acoes[acao]?.(alvo);
  });

  jogo.addEventListener("input", (e) => entradas[e.target.id]?.(e));

  // Dois botões: efeitos sonoros e música, cada um liga e desliga sozinho.
  const botaoEfeitos = document.getElementById("som");
  const botaoMusica = document.getElementById("musica");
  const mostrarSom = () => {
    botaoEfeitos.textContent = C.Som.mudoEfeitos ? "🔇" : "🔊";
    botaoEfeitos.setAttribute("aria-pressed", !C.Som.mudoEfeitos);
    botaoEfeitos.title = C.Som.mudoEfeitos ? "Efeitos sonoros desligados" : "Efeitos sonoros ligados";
    botaoMusica.setAttribute("aria-pressed", !C.Som.mudoMusica);
    botaoMusica.title = C.Som.mudoMusica ? "Música desligada" : "Música ligada";
  };
  botaoEfeitos.addEventListener("click", () => { C.Som.alternarEfeitos(); mostrarSom(); C.Som.clique(); });
  botaoMusica.addEventListener("click", () => { C.Som.alternarMusica(); mostrarSom(); C.Som.clique(); });
  mostrarSom();

  // Total de cenas do jogo inteiro, pra barra de progresso do topo. Ajustar quando as fases finais existirem.
  const CENAS = 21;

  C.Motor = { jogo, partida, registrar, ir, trocarBiscoitinho, notificar, migalha, guardarMigalhas, CENAS };
})();
