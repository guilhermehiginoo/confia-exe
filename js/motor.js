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
  C.EMOCOES.forEach((e) => (new Image().src = `assets/biscoitinho/${e}.png`));

  // Troca só a imagem e a fala, no lugar: recriar o elemento faz a imagem sumir por um instante.
  const trocarBiscoitinho = (emocao, fala) => {
    const img = jogo.querySelector(".biscoitinho__img");
    const balao = jogo.querySelector(".fala");
    if (!img || !balao) return;
    img.src = `assets/biscoitinho/${emocao}.png`;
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

  // ⚙️ Configurações: volume dos sons dos botões, da música e da narração. Muda na hora e fica salvo.
  // Cada volume tem a barra e as setinhas ◀ ▶ pro ajuste fino, de 5 em 5%.
  // O "?." segura um index.html antigo em cache (sem a caixa) sem derrubar o jogo.
  const config = document.getElementById("config-dialogo");
  const VOLUMES = [["efeitos", "🔊 Sons dos botões", "dos sons dos botões"], ["musica", "🎵 Música", "da música"], ["narracao", "🗣️ Narração", "da narração"]];
  const PASSO = 5;
  const volumes = document.getElementById("config-volumes");
  if (volumes) volumes.innerHTML = VOLUMES.map(([tipo, rotulo, de]) => `
    <label class="config__volume" for="volume-${tipo}">${rotulo}</label>
    <div class="config__linha">
      <button type="button" class="config__seta" data-tipo="${tipo}" data-passo="-${PASSO}" aria-label="Diminuir o volume ${de}">◀</button>
      <input type="range" id="volume-${tipo}" min="0" max="100" step="${PASSO}" value="${C.Som.volume(tipo)}">
      <button type="button" class="config__seta" data-tipo="${tipo}" data-passo="${PASSO}" aria-label="Aumentar o volume ${de}">▶</button>
      <output for="volume-${tipo}">${C.Som.volume(tipo)}%</output>
    </div>`).join("");
  const mudarVolume = (tipo, valor) => {
    const input = document.getElementById(`volume-${tipo}`);
    input.value = valor;
    C.Som.definirVolume(tipo, Number(input.value)); // o input já prende entre 0 e 100
    input.parentElement.querySelector("output").value = `${input.value}%`;
    if (tipo === "efeitos") C.Som.clique(); // pra ouvir como ficou
  };
  volumes?.addEventListener("input", (e) => mudarVolume(e.target.id.replace("volume-", ""), e.target.value));
  volumes?.addEventListener("click", (e) => {
    const seta = e.target.closest(".config__seta");
    if (!seta) return;
    const { tipo, passo } = seta.dataset;
    mudarVolume(tipo, Number(document.getElementById(`volume-${tipo}`).value) + Number(passo));
  });
  document.getElementById("config")?.addEventListener("click", () => { C.Som.clique(); config.showModal(); });
  // Clicar fora da caixa também fecha.
  config?.addEventListener("click", (e) => { if (e.target === config) config.close(); });

  // ---- Tempo das animações ----
  // cancelarPassos() invalida os passos agendados com depois() (revanche, troca de tela no meio do golpe).
  let vez = 0;
  const cancelarPassos = () => { vez += 1; };
  const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Com movimento reduzido não há animação, só pausas curtas pra dar tempo de ler.
  const depois = (ms, passo) => {
    const minha = vez;
    setTimeout(() => minha === vez && passo(), calmo() ? ms / 3 : ms);
  };

  // Reinicia a animação mesmo quando ela acontece duas vezes seguidas, e tira a classe no fim
  // pra animação parada (o Biscoitão respirando) voltar.
  const animar = (el, classe) => {
    if (!el) return;
    el.classList.remove(classe);
    void el.offsetWidth;
    el.classList.add(classe);
    const fim = (e) => {
      if (e.target !== el) return;
      el.classList.remove(classe);
      el.removeEventListener("animationend", fim);
    };
    el.addEventListener("animationend", fim);
  };

  // Total de cenas do jogo inteiro, pra barra de progresso do topo. A última é a revisão (fase 6).
  const CENAS = 21;

  C.Motor = { jogo, partida, registrar, ir, trocarBiscoitinho, notificar, migalha, guardarMigalhas, depois, animar, cancelarPassos, CENAS };
})();
