// Fase final: a revelação, o dossiê, os finais e a revisão. A luta fica em 6-batalha.js. Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, notificar, depois, animar } = C.Motor;
  const CENAS = C.Motor.CENAS;
  const esc = C.esc;

  // ---- Migalhas: nome curto de cada uma, pro dossiê e pra revisão ----

  const TITULOS = {
    "usuario-com-ano": "Usuário com o ano de nascimento",
    "senha-fraca": "Senha fraca",
    "verificacao-desligada": "Verificação em duas etapas desligada",
    "termos-sem-ler": "Termos aceitos sem ler",
    "perfil-selfie": "Selfie na foto de perfil",
    "perfil-publico": "Perfil público",
    "post-uniforme": "Selfie de uniforme no post",
    "post-agora": "Legenda \"saindo da escola agora\"",
    "post-localizacao": "Localização da escola no post",
    "desconhecido-aceito": "Desconhecido aceito como amigo",
    "clicou-link": "Clicou no link do desconhecido",
    "spam-clique": "Clicou dentro de um pop-up",
    "spam-senha": "Digitou a senha no pop-up",
    "spam-permissao": "Deu permissão pro site de spam",
    "codigo-enviado": "Mandou o código do SMS",
    "pix-enviado": "Mandou Pix pro golpista",
  };
  // Os campos do perfil já chegam com título; cada clique no spam vem numerado (spam-clique-2).
  const tituloDe = (m) => m.titulo ?? TITULOS[m.id] ?? TITULOS[m.id.replace(/-\d+$/, "")] ?? "Um dado seu";

  // ---- Os truques do Biscoitinho: o argumento que ele usou em cada escolha arriscada ----
  // Saber o nome do truque é o que ajuda a reconhecer o golpe fora do jogo.

  const TRUQUES = {
    comodidade: { nome: "Comodidade", texto: "\"Assim é mais fácil de lembrar.\" O jeito mais fácil quase nunca é o mais seguro." },
    preguica: { nome: "Preguiça", texto: "\"Que preguiça, deixa pra depois.\" Um minuto agora evita dor de cabeça depois." },
    social: { nome: "Pressão social", texto: "\"Ninguém lê isso.\" O que todo mundo faz não prova que é seguro." },
    vaidade: { nome: "Vaidade", texto: "\"Fica mais bonito, ganha mais curtida.\" Curtida não vale os seus dados." },
    pressa: { nome: "Pressa", texto: "\"Corre, acaba em 10 minutos!\" Golpe tem pressa pra você não pensar." },
    medo: { nome: "Medo", texto: "\"Seu celular tá em perigo!\" Susto faz a gente clicar sem olhar." },
    amizade: { nome: "Amizade", texto: "\"É seu amigo, ajuda ele!\" Conta de amigo também pode ser roubada." },
  };
  // Prefixo da migalha → truque. A ordem importa: perfil-publico vem antes de perfil-.
  const TRUQUE_DA_MIGALHA = [
    ["usuario-com-ano", "comodidade"], ["senha-fraca", "comodidade"], ["verificacao-desligada", "preguica"],
    ["termos-sem-ler", "social"], ["perfil-publico", "social"], ["perfil-", "vaidade"], ["post-", "vaidade"],
    ["desconhecido-aceito", "vaidade"], ["clicou-link", "pressa"], ["spam-", "medo"],
    ["codigo-enviado", "amizade"], ["pix-enviado", "amizade"],
  ];
  const truqueDe = (m) => TRUQUE_DA_MIGALHA.find(([prefixo]) => m.id.startsWith(prefixo))?.[1];
  console.assert(truqueDe({ id: "perfil-publico" }) === "social" && truqueDe({ id: "perfil-cpf" }) === "vaidade" && truqueDe({ id: "spam-clique-3" }) === "medo", "truques quebraram");

  // Migalhas iguais viram uma linha só, com a contagem.
  const agrupar = (migalhas) => {
    const grupos = new Map();
    migalhas.forEach((m) => {
      const titulo = tituloDe(m);
      const grupo = grupos.get(titulo) ?? { titulo, licao: m.licao, truque: TRUQUES[truqueDe(m)], vezes: 0 };
      grupo.vezes += 1;
      grupos.set(titulo, grupo);
    });
    return [...grupos.values()];
  };

  const migalhasCom = (prefixos) => partida.migalhas.filter((m) => prefixos.some((p) => m.id.startsWith(p)));

  // ---- Força de cada lado: as besteiras deixam o chefe mais forte ----

  const VIDA_BASE = 4;
  const VIDA_MAX = 10; // um ataque diferente por ponto de vida: são 10 ataques
  const CORACOES_BASE = 2;
  const vidaDoChefe = (migalhas) => Math.min(VIDA_MAX, VIDA_BASE + migalhas);
  console.assert(vidaDoChefe(0) === 4 && vidaDoChefe(3) === 7 && vidaDoChefe(40) === 10, "vida do chefe quebrou");

  // ---- Revelação ----

  const REVELACAO = [
    ["surpreso", "Ué… o FaceCookie travou?"],
    ["mal", "Hehehe… Cansei de fingir. Eu não sou assistente nenhum."],
    ["mal", "Eu sou um COOKIE. Um cookie de rastreamento! Anotei tudo o que você fez aqui."],
    ["mal", "Cada migalha que você deixou me deixou mais FORTE. Quer ver?"],
  ];
  let passoRevelacao = 0;

  const telaRevelacao = () => {
    passoRevelacao = 0;
    jogo.innerHTML = C.Tela({
      cena: 16, total: CENAS,
      conteudo: C.Card({ icone: "⚠️", titulo: "FaceCookie parou de responder", variante: "erro", conteudo:
        `<div class="farelos" aria-hidden="true">🍪 · · 🍪 · · · 🍪 · 🍪 · · 🍪</div>` +
        C.Texto("O feed se encheu de farelos. O Biscoitinho está diferente…") +
        `<details class="saiba"><summary>O que é um cookie de rastreamento?</summary>` +
        C.Lista([
          "Cookie é um arquivinho que o site guarda no seu navegador.",
          "Alguns ajudam: lembram seu login e o que está no carrinho.",
          "Outros seguem você de site em site e montam um perfil seu pra vender anúncio. Esses são os de rastreamento.",
        ]) + `</details>` }),
      lateral: C.Biscoitinho(...REVELACAO[0]) +
        C.Escolhas("", C.Botao("Próximo →", { primario: true, centro: true, acao: "proxima-revelacao" })),
    });
  };

  // Avança no lugar, como no prólogo. No segundo passo ele vira o Biscoitinho do Mal.
  const proximaRevelacao = (botao) => {
    passoRevelacao += 1;
    if (passoRevelacao === 1) return transformar(botao);
    trocarBiscoitinho(...REVELACAO[passoRevelacao]);
    if (passoRevelacao === REVELACAO.length - 1) {
      botao.textContent = "📁 Ver o que ele anotou";
      botao.dataset.acao = "ir-dossie";
    }
  };

  // A virada: ele treme, a imagem alterna entre o normal e o do mal, a tela apaga e ele surge do mal.
  // Sem clarão: o apagão é escuro, e a troca de imagem é devagar (menos de 3 por segundo).
  const transformar = (botao) => {
    botao.disabled = true;
    const img = jogo.querySelector(".biscoitinho__img");
    const tela = jogo.querySelector(".tela");
    const mostrar = (emocao) => { img.src = `assets/biscoitinho/${emocao}.png`; };
    trocarBiscoitinho("surpreso", "Ué… o que tá acontecendo comigo?! Eu… eu…");
    img.classList.add("transformando");
    C.Som.alerta();
    animar(tela, "tremendo");
    [450, 850, 1150].forEach((ms, i) => depois(ms, () => mostrar(i % 2 ? "surpreso" : "mal")));
    depois(1000, () => tela.insertAdjacentHTML("beforeend", `<div class="virada" aria-hidden="true"></div>`));
    depois(1500, () => {
      jogo.dataset.clima = "chefe";
      C.Som.faixa("chefe");
      C.Som.apanhou();
      img.classList.remove("transformando");
      animar(img, "surgiu");
      animar(tela, "tremendo");
      trocarBiscoitinho(...REVELACAO[1]);
    });
    depois(2200, () => {
      jogo.querySelector(".virada")?.remove();
      botao.disabled = false;
      botao.focus();
    });
  };

  // ---- Dossiê ----

  const falaDoDossie = (n) => {
    if (n === 0) return "Como assim?! Só isso?! Você não me deu NADA!";
    if (n < 5) return "Pouquinha coisa… mas já dá pra vender pra alguém.";
    return "Olha quanta coisa! Vendo tudo: pra quem faz anúncio e pra quem aplica golpe!";
  };

  const telaDossie = () => {
    const n = partida.migalhas.length;
    const grupos = agrupar(partida.migalhas);
    const vida = vidaDoChefe(n);
    const coracoes = CORACOES_BASE + partida.coracoes;
    jogo.innerHTML = C.Tela({
      cena: 17, total: CENAS,
      conteudo: C.Card({ icone: "📁", titulo: `Dossiê de @${partida.usuario || "você"}`, selo: `${n} ${n === 1 ? "migalha" : "migalhas"}`, variante: "erro", conteudo:
        `<div class="feed">` +
        (grupos.length
          ? `<ol class="dossie">${grupos.map((g) => `<li><b>🍪 ${esc(g.titulo)}${g.vezes > 1 ? ` ×${g.vezes}` : ""}</b>${g.truque ? `<small class="dossie__truque">Truque: ${esc(g.truque.nome)}</small>` : ""}</li>`).join("")}</ol>`
          : C.Texto("Quase vazio! Você não deixou nenhuma migalha pra ele.")) +
        `</div>` +
        `<div class="forca">` +
        `<p>🍪 <b>Biscoitão:</b> ${VIDA_BASE} de vida + ${n} ${n === 1 ? "migalha" : "migalhas"} = <b>${vida} de vida</b>${VIDA_BASE + n > VIDA_MAX ? " (o máximo)" : ""}</p>` +
        `<p>❤️ <b>Você:</b> ${CORACOES_BASE} corações + ${partida.coracoes} por fase bem resolvida = <b>${coracoes} corações</b></p>` +
        `<p>⚡ Ele usa suas migalhas contra você: ataque turbinado tira <b>2 corações</b>.</p>` +
        `</div>` }),
      lateral: C.Biscoitinho("mal", falaDoDossie(n)) +
        C.Escolhas("", C.Botao("⚔️ Enfrentar o Biscoitão", { primario: true, centro: true, acao: "iniciar-batalha" })),
    });
  };

  // ---- Finais ----

  const telaFim = (venceu) => {
    C.Som.faixa("fundo");
    if (venceu) {
      delete jogo.dataset.clima;
      C.Som.conquista();
    }
    jogo.innerHTML = C.Tela({
      cena: 20, total: CENAS,
      conteudo: C.Card({ icone: venceu ? "🏆" : "🍪", titulo: venceu ? "Final Farelo" : "Final Biscoitado", variante: venceu ? "acerto" : "erro", conteudo:
        `<div class="feed">` +
        C.Titulo(venceu ? "O Biscoitão virou farelo!" : "O Biscoitão engoliu a tela") +
        C.Texto(venceu
          ? "Seus dados voltaram pra você, e o FaceCookie voltou ao normal."
          : "Ele ficou com as suas migalhas. Mas calma: aqui é um jogo, e agora você sabe como ele age.") +
        C.Titulo("Cookies de verdade") +
        C.Lista([
          "Cookie é um arquivinho que o site guarda no navegador. Os necessários lembram seu login.",
          "Os de rastreamento seguem você de site em site pra vender anúncio. Esses dá pra desligar.",
          "Nos apps, quem faz esse papel é o ID de publicidade do celular.",
        ]) +
        C.Dica("no iPhone, toque em \"Pedir ao app para não rastrear\". No Android, procure Anúncios nas Configurações e exclua o ID de publicidade.") +
        `</div>` }),
      lateral: C.Biscoitinho(...(venceu ? ["derrotado", "Meus dados… digo, SEUS dados…"] : ["mal", "Obrigado pelas migalhas! Nham. Quer apanhar de novo?"])) +
        C.Escolhas("", (venceu ? "" : C.Botao("⚔️ Revanche", { centro: true, acao: "revanche" })) +
          C.Botao("Ver o que você aprendeu →", { primario: true, centro: true, acao: "ir-revisao" })),
    });
  };

  // ---- Revisão: o que aconteceu em cada fase ----

  const REVISAO = [
    { nome: "Criar a conta", prefixos: ["usuario-com-ano", "senha-fraca", "verificacao-desligada", "termos-sem-ler"],
      licao: "Senha longa e sem dados pessoais, verificação em duas etapas ligada e termos lidos antes de aceitar.",
      sabia: "Em 2017, cerca de 22 mil pessoas aceitaram, sem ler, termos de um Wi-Fi que pediam 1.000 horas de serviço, como raspar chiclete. E em 2005, um prêmio escondido nos termos de um programa levou meses pra alguém achar." },
    { nome: "O perfil", prefixos: ["perfil-"],
      licao: "Um dado sozinho parece inofensivo. Escola, bairro, horário e localização juntos dizem onde encontrar você." },
    { nome: "Primeiro post", prefixos: ["post-", "desconhecido-aceito"],
      licao: "Foto também é dado. E quanto mais desconhecido na lista, mais gente vê o que você posta." },
    { nome: "O link do desconhecido", prefixos: ["clicou-link", "spam-"],
      licao: "Pressa, prêmio grátis e remetente desconhecido são os sinais mais comuns de golpe. Pop-up não se clica: se fecha." },
    { nome: "O pedido do Lucas", prefixos: ["codigo-enviado", "pix-enviado"],
      licao: "Nenhum amigo de verdade precisa do seu código. Pedido estranho? Confirme por outro canal." },
  ];

  const PERGUNTAS = [
    "Por que o Biscoitinho parecia confiável?",
    "Ele deu uma dica verdadeira no começo. Por que um golpista faria isso?",
    "Quem ganha com os seus dados?",
    "Que conselho você daria pra um amigo que vai criar a primeira conta?",
  ];

  const truquesDaPartida = () => {
    const funcionou = (id) => partida.migalhas.some((m) => truqueDe(m) === id);
    const usados = Object.keys(TRUQUES).filter(funcionou);
    const outros = Object.keys(TRUQUES).filter((id) => !funcionou(id)).map((id) => TRUQUES[id].nome);
    if (!usados.length) return C.Titulo("Os truques do Biscoitinho") + C.Texto(`Ele tentou de tudo (${outros.join(", ")}) e nada colou com você. 👏`);
    return C.Titulo("Os truques que pegaram você") +
      `<ul class="truques">${usados.map((id) => `<li><b>${esc(TRUQUES[id].nome)}</b><span>${esc(TRUQUES[id].texto)}</span></li>`).join("")}</ul>` +
      (outros.length ? C.Texto(`Não colaram: ${outros.join(", ")}.`) : "");
  };

  const telaRevisao = () => {
    delete jogo.dataset.clima; // depois da derrota o fundo ainda estava escuro: a revisão é sempre calma
    jogo.innerHTML = C.Tela({
      cena: 21, total: CENAS,
      conteudo: C.Card({ icone: "📚", titulo: "O que você aprendeu", conteudo:
        `<div class="feed">` +
        (partida.leitorAtento ? `<p class="selo-conquista">🏅 Selo Leitor Atento: você achou o prêmio escondido nos termos!</p>` : "") +
        REVISAO.map((f, i) => {
          const grupos = agrupar(migalhasCom(f.prefixos));
          const n = grupos.reduce((t, g) => t + g.vezes, 0);
          return `<details class="saiba revisao">
            <summary>${n ? "🍪" : "✅"} ${i + 1} · ${esc(f.nome)} <small>${n ? `${n} ${n === 1 ? "migalha" : "migalhas"}` : "mandou bem"}</small></summary>
            <p>${esc(f.licao)}</p>
            ${grupos.length ? `<ol class="dossie">${grupos.map((g) => `<li><b>🍪 ${esc(g.titulo)}</b><span>${esc(g.licao)}</span></li>`).join("")}</ol>` : ""}
            ${f.sabia ? `<p class="revisao__sabia"><b>Sabia que?</b> ${esc(f.sabia)}</p>` : ""}
          </details>`;
        }).join("") +
        truquesDaPartida() +
        C.Titulo("Pra conversar em sala") +
        C.Lista(PERGUNTAS) +
        `</div>` }),
      lateral: C.Biscoitinho("timido", "Da próxima vez que um assistente simpático der conselho… desconfia, tá?") +
        C.Escolhas("", C.Botao("Jogar de novo", { primario: true, centro: true, acao: "reiniciar" })),
    });
    // A cláusula do lanche cobra a conta de quem aceitou sem ler.
    if (partida.aceitouTermos && !partida.leuTermos) {
      notificar({ icone: "📅", titulo: "Hoje é sexta!", texto: "Entregue metade do seu lanche ao FaceCookie. Estava nos termos que você aceitou. 😉" }, C.Som.alerta, 9000);
    }
  };

  // O que a batalha (6-batalha.js) usa daqui.
  C.Final = { tituloDe, migalhasCom, vidaDoChefe, CORACOES_BASE };

  registrar({
    acoes: {
      "ir-revelacao": telaRevelacao,
      "proxima-revelacao": proximaRevelacao,
      "ir-dossie": telaDossie,
      "fim-vitoria": () => telaFim(true),
      "fim-derrota": () => telaFim(false),
      "ir-revisao": telaRevisao,
    },
  });
})();
