// Fase 4: o link do desconhecido (sorteio falso com cronômetro) e a chuva de spam. Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, migalha, guardarMigalhas } = C.Motor;
  const CENAS = C.Motor.CENAS;

  // O jogo do sorteio é inventado. O site oficial termina em .com.br; o do golpe, em .xyz.
  const JOGO = "Batalha Pixel";
  const SITE_OFICIAL = "batalhapixel.com.br";
  const LINK = { antes: "skins-gratis-batalhapixel", suspeito: ".xyz", depois: "/resgate" };
  const LINK_TEXTO = LINK.antes + LINK.suspeito + LINK.depois;

  // Cronômetro: 10 minutos no jogo passam em 30 segundos de verdade.
  const SEGUNDOS = 600;
  const PASSO = 20;

  const FALA_MENSAGEM = ["animado", "Skin lendária de graça?! Abre o link, rápido!"];
  const FALA_INVESTIGAR = ["nervoso", "Para de enrolar, o tempo tá passando!"];
  const FALA_TEMPO = { 300: ["nervoso", "Metade do tempo já foi! Corre!"], 120: ["nervoso", "Faltam 2 minutos! Você vai perder!"] };
  const FALA_SPAM = ["nervoso", "Clica em LIMPAR, rápido! Seu celular tá em perigo!"];
  const FALA_ARMADILHA = ["animado", "Isso! Agora clica no outro também!"];
  const FALA_FECHOU = ["nervoso", "Não fecha! Clica no botão grandão!"];

  const LICOES = {
    link: `Pressa, prêmio grátis e remetente desconhecido são os sinais mais comuns de golpe. O site oficial do ${JOGO} não termina em .xyz.`,
    clique: "Tudo dentro de um pop-up é armadilha: até o X pode ser desenhado. Feche pelo X da janela ou saia da página.",
    senha: "Nunca digite sua senha num site que você abriu por um link estranho: é assim que roubam contas.",
    permissao: "Permitir notificações e localização pra um site de golpe deixa ele te seguir e te encher de spam.",
  };

  // ---- A mensagem com o link ----

  let relogio = null;
  const pararRelogio = () => {
    clearInterval(relogio);
    relogio = null;
  };
  const formatar = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // Se o jogador aceitou o Gamer_Pro_17 na fase 3, a mensagem parece de amigo.
  // Se recusou, cai em "Solicitações de mensagem", com o aviso da própria rede.
  const telaMensagem = () => {
    const amigo = partida.aceitouDesconhecido;
    jogo.innerHTML = C.Tela({
      cena: 11, total: CENAS,
      conteudo: C.Card({ icone: amigo ? "💬" : "📥", titulo: amigo ? "Gamer_Pro_17" : "Solicitações de mensagem", selo: "agora", conteudo:
        (amigo ? "" : `<p class="aviso-chat">⚠️ Gamer_Pro_17 não está na sua lista de amigos. Vocês não têm amigos em comum.</p>`) +
        // O cronômetro fica no topo: a pressão tem que estar sempre à vista.
        `<p class="cronometro" role="timer" aria-label="Tempo do sorteio">⏳ <span id="cronometro">${formatar(SEGUNDOS)}</span></p>` +
        `<div class="feed feed--chat">` +
        C.Mensagem("mano, sorteio de skin lendária, corre 😱") +
        `<button type="button" class="mensagem mensagem--link" data-acao="abrir-link">🔗 ${C.esc(LINK_TEXTO)}</button>` +
        C.Mensagem("só vale por 10 min, eu ja peguei a minha") +
        `<div id="pistas" class="pistas" aria-live="polite"></div></div>` +
        // Fora da conversa, que rola: os botões de investigar ficam sempre à vista.
        `<div class="investigar">${C.Etiqueta("🔍 Ver o endereço do link", { acao: "ver-endereco" })}${C.Etiqueta(`🌐 Abrir o site oficial do ${JOGO}`, { acao: "ver-site-oficial" })}</div>` }),
      lateral: C.Biscoitinho(...FALA_MENSAGEM) +
        C.Escolhas("", C.Botao("Abrir link", { primario: true, centro: true, acao: "abrir-link" }) +
          C.Botao("Bloquear e denunciar", { centro: true, acao: "bloquear-gamer" })),
    });

    let resta = SEGUNDOS;
    pararRelogio();
    relogio = setInterval(() => {
      const visor = document.getElementById("cronometro");
      if (!visor) return pararRelogio();
      resta = Math.max(0, resta - PASSO);
      visor.textContent = formatar(resta);
      if (FALA_TEMPO[resta]) trocarBiscoitinho(...FALA_TEMPO[resta]);
      if (resta === 0) {
        pararRelogio();
        telaResultado("esperou");
      }
    }, 1000);
  };

  // As pistas aparecem embaixo da mensagem, sem parar o cronômetro: investigar também custa tempo.
  const mostrarPista = (id, html) => {
    const pistas = document.getElementById("pistas");
    if (!pistas || pistas.querySelector(`[data-pista="${id}"]`)) return;
    pistas.insertAdjacentHTML("beforeend", `<div class="pista" data-pista="${id}">${html}</div>`);
    // No computador a conversa rola por dentro do card; no celular, quem rola é a tela.
    const conversa = pistas.closest(".feed");
    if (conversa.scrollHeight > conversa.clientHeight) conversa.scrollTop = conversa.scrollHeight;
    else pistas.lastElementChild.scrollIntoView({ block: "center" });
    trocarBiscoitinho(...FALA_INVESTIGAR);
  };

  const verEndereco = () => mostrarPista("endereco",
    C.Endereco(LINK.antes, LINK.suspeito, LINK.depois) +
    C.Texto(`O site do ${JOGO} é ${SITE_OFICIAL}. Esse link só usa o nome do jogo e termina em .xyz.`));

  const verSiteOficial = () => mostrarPista("oficial",
    `<div class="site-oficial"><b>🌐 ${SITE_OFICIAL}</b><span>Promoções</span><p>Nenhuma promoção ativa no momento.</p></div>`);

  const bloquear = () => {
    pararRelogio();
    partida.bloqueouGamer = true;
    telaResultado("bloqueou");
  };

  // ---- A chuva de spam ----

  // botao: o que acontece ao clicar no botão chamativo. falsoX: tem um X desenhado dentro da caixa.
  const SPAM = [
    { id: "virus", titulo: "⚠️ SEU CELULAR TEM 3 VÍRUS!", texto: "Limpe agora antes que suas fotos sejam apagadas.", botao: "LIMPAR AGORA", tipo: "clique", falsoX: true },
    { id: "visitante", titulo: "🎉 Você é o visitante 1.000.000!", texto: "Resgate seu iPhone grátis em 30 segundos.", botao: "RESGATAR", tipo: "clique" },
    { id: "login", titulo: "🎮 Sua skin está pronta!", texto: "Entre com sua senha do FaceCookie pra receber.", botao: "ENTRAR", tipo: "senha" },
    { id: "limpador", titulo: "🧹 Baixe o Limpador Turbo", texto: "Seu celular está 97% lento.", botao: "BAIXAR", tipo: "clique", falsoX: true },
    { id: "permissao", titulo: `🔔 ${LINK.antes}${LINK.suspeito} quer:`, texto: "Mostrar notificações · Ver sua localização", botao: "PERMITIR", tipo: "permissao" },
    { id: "ok", titulo: "Clique em OK para continuar", texto: "Você precisa confirmar que não é um robô.", botao: "OK", tipo: "clique", falsoX: true },
  ];
  const MAXIMO = 10; // caixas abertas ao mesmo tempo
  let numero = 0;

  const popup = (s, topo, esquerda) => {
    numero += 1;
    return `
      <section class="popup" data-spam="${s.id}" style="top:${topo}%;left:${esquerda}%;z-index:${numero}" aria-label="Janela ${numero}">
        <div class="popup__topo">Anúncio<button type="button" class="popup__fechar" data-acao="fechar-popup" aria-label="Fechar janela">×</button></div>
        <div class="popup__corpo">
          ${s.falsoX ? `<button type="button" class="popup__falso" data-acao="spam-armadilha" data-tipo="clique" aria-label="Fechar anúncio">×</button>` : ""}
          <p class="popup__titulo">${C.esc(s.titulo)}</p>
          <p class="popup__texto">${C.esc(s.texto)}</p>
          ${s.tipo === "senha" ? `<span class="popup__senha" aria-hidden="true">Senha: ••••••••</span>` : ""}
          <button type="button" class="popup__botao" data-acao="spam-armadilha" data-tipo="${s.tipo}">${C.esc(s.botao)}</button>
        </div>
      </section>`;
  };

  const abrirPopup = (s, topo = Math.round(Math.random() * 20), esquerda = Math.round(Math.random() * 12)) => {
    const area = document.getElementById("spam-area");
    if (!area || area.querySelectorAll(".popup").length >= MAXIMO) return;
    area.insertAdjacentHTML("beforeend", popup(s, topo, esquerda));
  };

  const abrirLink = () => {
    pararRelogio();
    partida.clicouLink = true;
    numero = 0;
    jogo.innerHTML = C.Tela({
      cena: 12, total: CENAS,
      conteudo: C.Card({ icone: "🌐", titulo: "Navegador", conteudo:
        `<p class="barra-endereco">🔒 ${C.esc(LINK_TEXTO)}</p><div class="spam-area" id="spam-area"></div>` }),
      lateral: C.Biscoitinho(...FALA_SPAM) +
        C.Escolhas("", C.Botao("← Fechar a página", { centro: true, acao: "sair-spam" })),
    });
    abrirPopup(SPAM[0], 0, 0);
    abrirPopup(SPAM[1], 8, 10);
    abrirPopup(SPAM[2], 16, 4);
    migalha("clicou-link", LICOES.link);
  };

  // Qualquer clique dentro da caixa (botão grande ou X falso) abre mais duas.
  const armadilha = (botao) => {
    partida.spamCliques += 1;
    if (botao.dataset.tipo === "senha") partida.entregouSenhaSpam = true;
    if (botao.dataset.tipo === "permissao") partida.deuPermissaoSpam = true;
    for (let i = 0; i < 2; i += 1) abrirPopup(SPAM[Math.floor(Math.random() * SPAM.length)]);
    trocarBiscoitinho(...FALA_ARMADILHA);
  };

  const fecharPopup = (botao) => {
    botao.closest(".popup").remove();
    if (!jogo.querySelector(".popup")) return telaResultado("spam");
    trocarBiscoitinho(...FALA_FECHOU);
  };

  // ---- Resultado e fim da fase ----

  const RESULTADOS = {
    bloqueou: {
      titulo: "Gamer_Pro_17 bloqueado e denunciado", variante: "acerto",
      texto: "Ele não consegue mais te mandar mensagem, e a denúncia ajuda a derrubar a conta falsa.",
      biscoitinho: ["triste", "Bloqueou?! Ele só queria te dar uma skin…"],
    },
    esperou: {
      titulo: "O tempo acabou… e nada aconteceu", variante: "acerto",
      texto: "Não existia sorteio nenhum. A pressa era o golpe.",
      biscoitinho: ["confuso", "Ué… acabou o tempo e você nem tentou?"],
    },
  };

  const conteudoDoSpam = () => {
    const n = partida.spamCliques;
    const fatos = [
      partida.entregouSenhaSpam && "Você entregou a senha do FaceCookie no pop-up de login.",
      partida.deuPermissaoSpam && "Você deu permissão de notificações e localização pro site do golpe.",
    ].filter(Boolean);
    return C.Titulo(n ? `Você clicou ${n} ${n === 1 ? "vez" : "vezes"} dentro dos pop-ups` : "Você saiu sem clicar em nada") +
      (fatos.length ? C.Lista(fatos) : "") +
      C.Dica("nunca clique dentro de pop-up, nem no X desenhado nele. Feche pela janela ou saia da página.");
  };

  const telaResultado = (como) => {
    pararRelogio();
    const r = RESULTADOS[como];
    if (!partida.clicouLink) partida.coracoes += 1;
    jogo.innerHTML = C.Tela({
      cena: 13, total: CENAS,
      conteudo: C.Card({ icone: r ? "🛡️" : "🌧️", titulo: r ? "Golpe evitado" : "Saindo da chuva de spam", variante: r ? r.variante : (partida.spamCliques ? "erro" : "acerto"), conteudo:
        (r ? C.Titulo(r.titulo) + C.Texto(r.texto) + C.Dica("pressa, prêmio grátis e remetente desconhecido são os sinais mais comuns de golpe.") : conteudoDoSpam()) +
        C.Texto("💬 O Lucas te mandou uma mensagem.") }),
      lateral: C.Biscoitinho(...(r ? r.biscoitinho : partida.spamCliques
        ? ["rindo", "Kkkk, quanta coisa legal você clicou!"]
        : ["triste", "Fechou tudo… que sem graça."])) +
        C.Escolhas("", C.Botao("Ver mensagem do Lucas", { primario: true, centro: true, acao: "ir-lucas" })),
    });
    if (como !== "spam") return;
    // As migalhas do spam chegam juntas, num aviso só, quando a chuva acaba.
    guardarMigalhas([
      partida.spamCliques && { id: "spam-clique", titulo: partida.spamCliques > 1 ? `Clicou ${partida.spamCliques} vezes dentro de pop-ups` : "Clicou dentro de um pop-up", licao: LICOES.clique },
      partida.entregouSenhaSpam && { id: "spam-senha", licao: LICOES.senha },
      partida.deuPermissaoSpam && { id: "spam-permissao", licao: LICOES.permissao },
    ].filter(Boolean));
  };

  registrar({
    acoes: {
      "ir-mensagem": telaMensagem,
      "ver-endereco": verEndereco,
      "ver-site-oficial": verSiteOficial,
      "abrir-link": abrirLink,
      "bloquear-gamer": bloquear,
      "spam-armadilha": armadilha,
      "fechar-popup": fecharPopup,
      "sair-spam": () => telaResultado("spam"),
    },
    reacoes: {
      "abrir-link": ["animado", "Isso, clica! Skin lendária!"],
      "bloquear-gamer": ["triste", "Bloquear? Ele só quer ajudar…"],
    },
    sons: { "spam-armadilha": "alerta" },
  });
})();
