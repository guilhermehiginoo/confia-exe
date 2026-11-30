// Narrador de acessibilidade: lê a tela em voz alta.
// Os textos fixos do jogo já vêm gravados (Piper TTS, gerados por tools/narracao/gerar.py).
// Textos que mudam a cada partida (nome do usuário, contagens) usam a voz do próprio navegador.
(function () {
  const C = window.Confia;
  const jogo = document.getElementById("jogo");
  const avisos = document.getElementById("avisos");
  const botao = document.getElementById("narrador");
  const PASTA = "assets/audio/narracao/";

  // Mesma regra de tools/narracao/gerar.py (normalizar): emojis e marcadores não são falados.
  // Se mudar lá, mude aqui, senão o texto não acha o áudio gravado.
  const normalizar = (texto) => texto.normalize("NFC")
    .replace(/\p{So}|[→←•✔✓·\uFE0F\u200D]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Só pra voz do navegador: a gravada já sai com a pronúncia certa.
  const PRONUNCIA = [
    [/(?<!\w)FaceCookie(?!\w)/g, "Feice cúqui"],
    [/(?<!\w)Gamer_Pro_17(?!\w)/g, "Guêimer Pro dezessete"],
    [/(?<!\w)[Kk]{3,}(?!\w)/g, "kákáká"],
  ];
  const pronunciar = (texto) => PRONUNCIA.reduce((t, [de, para]) => t.replace(de, para), texto).replaceAll("_", " ");

  let ligado = false;
  try { ligado = localStorage.getItem("confia-narrador") === "1"; } catch {}

  // texto → arquivo. A segunda tabela acha textos que a tela mostra em maiúsculas por CSS ("ONTEM").
  let manifest = {};
  let semCaixa = {};
  let carregado = false;
  const carregando = fetch(`${PASTA}manifest.json`).then((r) => r.json()).then((m) => {
    manifest = m;
    semCaixa = Object.fromEntries(Object.entries(m).map(([texto, arquivo]) => [texto.toLowerCase(), arquivo]));
  }).catch(() => {}).finally(() => { carregado = true; });
  const arquivoDe = (texto) => manifest[texto] ?? semCaixa[texto.toLowerCase()];

  // ---- Fila de falas ----

  // Cada item da fila: { texto, hover }. hover é o número do botão sob o mouse que pediu a fala
  // (0 = leitura da tela). Só o botão mais recente conta: os anteriores saem da fila.
  const audio = new Audio();
  C.Som.conectarNarracao?.(audio);
  let fila = [];
  let falando = false;
  let atual = null;
  let vez = 0; // muda a cada interrupção: fim de áudio antigo não avança a fila nova

  // Corta só o que está tocando agora; a fila continua.
  const cortarAtual = () => {
    vez += 1;
    falando = false;
    atual = null;
    audio.pause();
    window.speechSynthesis?.cancel();
  };

  const parar = () => {
    cortarAtual();
    fila = [];
    C.Som.abaixarMusica?.(false);
  };

  // O navegador só deixa tocar som depois de um toque ou tecla. Se a narração já vem ligada
  // da última visita, espera esse primeiro gesto e então lê a tela.
  let esperandoGesto = false;
  const esperarGesto = () => {
    if (esperandoGesto) return;
    esperandoGesto = true;
    const retomar = () => {
      esperandoGesto = false;
      removeEventListener("pointerdown", retomar, true);
      removeEventListener("keydown", retomar, true);
      setTimeout(lerTela, 150);
    };
    addEventListener("pointerdown", retomar, true);
    addEventListener("keydown", retomar, true);
  };

  const proximo = (minhaVez = vez) => {
    if (minhaVez !== vez) return;
    atual = fila.shift() ?? null;
    if (!atual) {
      falando = false;
      C.Som.abaixarMusica?.(false);
      return;
    }
    const { texto } = atual;
    falando = true;
    C.Som.abaixarMusica?.(true);
    const seguir = () => proximo(minhaVez);
    const arquivo = arquivoDe(texto);
    if (arquivo) {
      audio.src = PASTA + arquivo;
      audio.onended = seguir;
      audio.onerror = seguir;
      audio.play().catch((erro) => {
        if (erro.name === "NotAllowedError") {
          parar();
          esperarGesto();
        } else seguir();
      });
    } else if (window.speechSynthesis) {
      const fala = new SpeechSynthesisUtterance(pronunciar(texto));
      fala.lang = "pt-BR";
      fala.volume = C.Som.volume("narracao") / 100; // shortcut: o iPhone ignora o volume da voz do navegador; vale só nos textos sem áudio gravado
      fala.onend = seguir;
      fala.onerror = (e) => {
        if (e.error !== "not-allowed") return seguir();
        parar();
        esperarGesto();
      };
      speechSynthesis.speak(fala);
    } else seguir();
  };

  const falar = (textos, { interromper = true, hover = 0 } = {}) => {
    if (!ligado || !C.Som.volume("narracao")) return; // no 0%, nem abaixa a música à toa
    // Sem a lista de áudios ainda, tudo cairia na voz do navegador: espera ela chegar.
    if (!carregado) return void carregando.then(() => falar(textos, { interromper, hover }));
    const itens = textos.map(normalizar).filter(Boolean).map((texto) => ({ texto, hover }));
    if (!itens.length) return;
    if (hover) {
      // Botão sob o mouse: espera a leitura da tela terminar. Se já estava lendo outro botão,
      // troca por este. Botões que o mouse só atravessou saem da fila.
      fila = fila.filter((i) => !i.hover || i.hover === hover);
      if (falando && atual?.hover && atual.hover !== hover) cortarAtual();
    } else if (interromper) parar();
    fila.push(...itens);
    if (!falando) proximo();
  };

  // ---- O que ler em cada elemento ----

  const semRotulo = (texto, rotulo) => texto.replace(new RegExp(`^\\s*${rotulo}\\s*`), "");

  const partes = (el) => {
    // Deixa claro quem está falando: o Biscoitinho ou uma dica do jogo.
    if (el.matches(".fala")) return ["Biscoitinho diz:", semRotulo(el.textContent, "Biscoitinho:")];
    if (el.matches(".dica")) return ["Dica:", semRotulo(el.textContent, "Dica:")];
    if (el.matches(".card__topo")) {
      // Só o título: o selo ("47 páginas", "agora") fica de fora.
      return [[...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join(" ")];
    }
    if (el.matches(".popup")) return [...el.querySelectorAll(".popup__titulo, .popup__texto, .popup__botao")].map((p) => p.textContent);
    // Blocos com título e texto em linhas separadas (SMS, ligação, pistas): uma fala por linha.
    return el.innerText.split("\n");
  };

  const LER_NA_TELA = [
    ".capa__frase",
    ".card__topo",
    ".card__titulo",
    ".card__corpo > p:not(.cronometro)",
    ".feed > p",
    ".card__corpo .mensagem:not(button)",
    ".card__corpo .sms",
    ".card__corpo .notificacao",
    ".card__corpo .aviso-chat",
    ".card__corpo .alerta-conta",
    ".card__corpo .pedido",
    ".fala",
    ".ataque__nome",
    ".defesas legend",
    ".regras li",
  ].join(", ");

  // A tela inteira: título, textos principais e a fala do Biscoitinho, depois as opções.
  // Listas longas (cláusulas, campos do perfil, caixas de spam) são lidas quando recebem o foco.
  const textosDaTela = () => {
    const textos = [...jogo.querySelectorAll(LER_NA_TELA)].flatMap(partes);
    const opcoes = [...jogo.querySelectorAll(".escolhas button, .capa__acoes button, .defesa")].map((b) => b.textContent);
    return opcoes.length ? [...textos, "Opções:", ...opcoes] : textos;
  };
  const lerTela = () => falar(textosDaTela());

  // Ao navegar pelo teclado, lê o que recebeu o foco (com o estado das chaves e opções).
  // Mouse parado sobre um botão: lê o texto dele (só em aparelhos com mouse).
  // Espera um instante pra não ler cada botão que o mouse só atravessa.
  let hoverAgendado = null;
  let ultimoHover = 0;
  let ultimoAlvo = null;
  let numeroHover = 0;
  jogo.addEventListener("mouseover", (e) => {
    if (!ligado || !matchMedia("(hover: hover)").matches) return;
    const alvo = e.target.closest("button, [data-acao], label");
    if (!alvo || alvo === ultimoAlvo) return;
    ultimoAlvo = alvo;
    clearTimeout(hoverAgendado);
    hoverAgendado = setTimeout(() => {
      ultimoHover = Date.now();
      numeroHover += 1;
      const texto = alvo.matches("label") ? alvo.innerText.split("\n")
        : [alvo.textContent.trim() ? alvo.innerText : alvo.getAttribute("aria-label") ?? ""];
      falar(texto, { hover: numeroHover });
    }, 250);
  });
  jogo.addEventListener("mouseout", (e) => {
    if (ultimoAlvo && !ultimoAlvo.contains(e.relatedTarget)) {
      ultimoAlvo = null;
      clearTimeout(hoverAgendado);
    }
  });

  jogo.addEventListener("focusin", (e) => {
    const el = e.target;
    const rotulo = el.closest("label");
    if (el.matches("input[type=checkbox]") && rotulo) {
      const estado = rotulo.querySelector(".interruptor__estado");
      return falar([...rotulo.querySelector(".interruptor__rotulo").innerText.split("\n"), estado?.dataset[el.checked ? "sim" : "nao"] ?? ""]);
    }
    if (rotulo) return falar(rotulo.innerText.split("\n"));
    if (el.matches("button, [tabindex]")) falar([el.getAttribute("aria-label") && !el.textContent.trim() ? el.getAttribute("aria-label") : el.innerText]);
  });

  // ---- Reagir ao que muda na tela ----

  // Mudanças que não se lê: medidores, cronômetro, prévia do perfil, selos e botões que trocam de rótulo.
  const IGNORAR = "#forca, #perfil-completo, #perfil-previa, #cronometro, .medidor, .card__selo, .escolhas, [aria-hidden=true]";
  let telaAgendada = null;
  let falaAgendada = null;

  const observador = new MutationObserver((mudancas) => {
    if (!ligado) return;
    // Tela nova: lê tudo (espera um instante, porque a fase às vezes ajusta a tela logo depois).
    if (mudancas.some((m) => m.target === jogo)) {
      clearTimeout(telaAgendada);
      clearTimeout(falaAgendada);
      telaAgendada = setTimeout(() => { telaAgendada = null; lerTela(); }, 80);
      return;
    }
    if (telaAgendada) return;
    for (const m of mudancas) {
      const alvo = m.target.nodeType === Node.ELEMENT_NODE ? m.target : m.target.parentElement;
      if (!alvo || alvo.closest(IGNORAR)) continue;
      const fala = alvo.closest(".fala");
      if (fala) {
        // O Biscoitinho troca de fala rápido (no mouse, por exemplo): só a última é lida.
        clearTimeout(falaAgendada);
        // Se a fala mudou porque o mouse parou num botão, ela vem logo depois do nome do botão.
        falaAgendada = setTimeout(() => falar(partes(fala), Date.now() - ultimoHover > 1000 ? {} : { hover: numeroHover }), 350);
        continue;
      }
      // Coisas que aparecem: mensagem nova, pista, ligação, explicação de cláusula, caixa de spam.
      m.addedNodes.forEach((n) => {
        if (n.nodeType === Node.ELEMENT_NODE && !n.closest(IGNORAR)) falar(partes(n), { interromper: false });
      });
    }
  });
  observador.observe(jogo, { childList: true, subtree: true, characterData: true });

  // Avisos (migalha, conquista) ficam fora do jogo: também são lidos, depois do que já está na fila.
  new MutationObserver((mudancas) => mudancas.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType === Node.ELEMENT_NODE) falar(n.innerText.replace("×", "").split("\n"), { interromper: false });
  }))).observe(avisos, { childList: true });

  // ---- Botão de acessibilidade ----

  const mostrar = () => {
    botao.setAttribute("aria-pressed", ligado);
    botao.title = ligado ? "Narração ligada" : "Narração desligada";
  };
  botao.addEventListener("click", () => {
    ligado = !ligado;
    try { localStorage.setItem("confia-narrador", ligado ? "1" : "0"); } catch {}
    mostrar();
    if (!ligado) return parar();
    falar(["Narração ligada.", ...textosDaTela()]);
  });
  mostrar();

  C.Narrador = { falar, parar, textosDaTela, normalizar, get ligado() { return ligado; }, arquivoDe };
})();
