// Fase 1: criar a conta (usuário, senha e termos de uso). Roteiro em docs/FASES.md.
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, trocarBiscoitinho, notificar, migalha } = C.Motor;

  const forcaDaSenha = (senha, usuario = "") => {
    if (!senha) return 0;
    const comum = /^(123456|12345678|senha|password|qwerty|abc123|111111)/i.test(senha);
    const temUsuario = usuario.length >= 3 && senha.toLowerCase().includes(usuario.toLowerCase());
    if (comum || temUsuario) return 10;
    const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(senha)).length;
    let f = Math.min(100, senha.length * 4 + tipos * 10);
    if (/(abc|123|qwe|asd|senha|password)/i.test(senha)) f -= 25; // sequência óbvia
    if (/(19|20)\d\d/.test(senha)) f = Math.min(f, 30); // parece ano de nascimento
    if (senha.length < 8) f = Math.min(f, 35);
    return Math.max(5, f);
  };
  console.assert(forcaDaSenha("123456") === 10, "senha comum devia ser fraca");
  console.assert(forcaDaSenha("ana2012", "ana") === 10, "senha com usuário devia ser fraca");
  console.assert(forcaDaSenha("ana2012") < 40, "nome com ano devia ser fraca");
  console.assert(forcaDaSenha("maria2010") < 40, "nome com ano devia ser fraca");
  console.assert(forcaDaSenha("abcdefgh12") < 40, "sequência devia ser fraca");
  console.assert(forcaDaSenha("gatoazul99") >= 40 && forcaDaSenha("gatoazul99") < 70, "devia ser média");
  console.assert(forcaDaSenha("Biscoito#Azul-Voa9") === 100, "senha longa devia ser forte");

  const nivel = (f) => (f < 40 ? "fraca" : f < 70 ? "média" : "forte");

  // O Biscoitinho nunca manda errar de forma descarada: ele seduz pela comodidade.
  const FALA_SENHA = {
    vazia: ["confiante", "Escolhe uma senha fácil de lembrar, tá? Senha esquecida é um saco."],
    fraca: ["confiante", "Usa seu nome com o ano que você nasceu! Assim você nunca esquece."],
    média: ["animado", "Tá ótima! Senha muito grande ninguém lembra, hein."],
    forte: ["confuso", "Nossa… vai lembrar disso amanhã? Depois não reclama, hein."],
  };

  const telaCadastro = () => {
    jogo.innerHTML = C.Tela({
      cena: 1, total: 12,
      conteudo: C.Card({ icone: "🍪", titulo: "Criar conta no FaceCookie", conteudo:
        C.Dica("isto é um jogo. Invente seu usuário e sua senha, não use os de verdade.") +
        C.Campo({ id: "usuario", rotulo: "Usuário", placeholder: "ex.: gato_veloz" }) +
        C.Campo({ id: "senha", rotulo: "Senha", tipo: "password", placeholder: "••••••••" }) +
        `<div id="forca" aria-live="polite">${C.Medidor("Senha: fraca", 0, { variante: "fraca" })}</div>` }),
      lateral: C.Biscoitinho(...FALA_SENHA.vazia) +
        C.Escolhas("", C.Botao("Criar conta", { primario: true, centro: true, acao: "criar-conta" })),
    });
  };

  const atualizarSenha = (e) => {
    const usuario = document.getElementById("usuario").value.trim();
    const f = forcaDaSenha(document.getElementById("senha").value, usuario);
    const n = nivel(f);
    document.getElementById("forca").innerHTML = C.Medidor(`Senha: ${n}`, f, { variante: n === "média" ? "media" : n });
    if (e.target.id === "senha") C.Som.tecla(f);
    const fala = FALA_SENHA[document.getElementById("senha").value ? n : "vazia"];
    if (jogo.querySelector(".fala")?.textContent.includes(fala[1])) return;
    trocarBiscoitinho(...fala);
  };

  const criarConta = () => {
    const usuario = document.getElementById("usuario");
    if (!usuario.value.trim()) return usuario.focus();
    partida.usuario = usuario.value.trim();
    partida.forcaSenha = forcaDaSenha(document.getElementById("senha").value, partida.usuario);
    telaTermos();
    if (nivel(partida.forcaSenha) === "fraca")
      migalha("senha-fraca", "Senhas longas, misturando letras, números e símbolos, deixam sua conta muito mais segura. E nada de nome ou data de nascimento!");
  };

  // Absurdas leves e sérias que existem em apps de verdade (fontes no docs/FASES.md, fase 1).
  const CLAUSULAS = [
    "§ 2.4 · O FaceCookie pode farmar aura usando a sua conta. Toda aura farmada por você pertence ao FaceCookie.",
    "§ 3.1 · O usuário entrega metade do lanche do recreio ao FaceCookie toda sexta-feira.",
    "§ 4.7 · Você dá ao FaceCookie uma licença mundial e gratuita para usar, copiar e modificar tudo o que você posta.",
    "§ 6.7 · Toda vez que alguém disser \"67\", você é obrigado a fazer o gesto com as mãos.",
    "§ 7.4 · O FaceCookie pode ler seus contatos e mandar convites em seu nome.",
    "§ 9.1 · Podemos usar seu nome e sua foto de perfil em anúncios, sem te pagar nada.",
    "§ 15.3 · Podemos usar sua localização mesmo com o app fechado.",
    "§ 18.5 · Você concorda em fazer 1.000 horas de serviço comunitário: abraçar gatos de rua, raspar chiclete da calçada e pintar conchas de caracol.",
    "§ 22.6 · Podemos coletar dados do seu rosto, da sua voz e de como você digita (a velocidade dos seus toques na tela).",
    "§ 27.1 · Você concorda em rir de todas as piadas do Biscoitinho, mesmo as sem graça.",
    "§ 31.9 · As moedas e skins que você compra não valem dinheiro de verdade e podem sumir se sua conta for banida.",
  ];
  // Escondida no fim: recompensa quem lê de verdade (inspirada no prêmio da PC Pitstop, 2005).
  const CLAUSULA_PREMIO = "§ 46.9 · Se você leu até aqui, toque nesta frase e ganhe um prêmio.";

  const listaDeClausulas = () => {
    const premio = partida.leitorAtento
      ? `<li>${C.esc(CLAUSULA_PREMIO)} <b>✔ Prêmio resgatado!</b></li>`
      : `<li><button type="button" class="clausula-premio" data-acao="leitor-atento">${C.esc(CLAUSULA_PREMIO)}</button></li>`;
    return C.Lista(CLAUSULAS).replace("</ol>", `${premio}</ol>`);
  };

  const telaTermos = ({ lendo = false } = {}) => {
    jogo.innerHTML = C.Tela({
      cena: 2, total: 12,
      conteudo: C.Card({ icone: "📜", titulo: "Termos de uso", selo: "47 páginas", conteudo:
        C.Texto("Para usar o FaceCookie, você precisa aceitar os Termos de Uso e a Política de Privacidade.") +
        (lendo ? `<div class="termos" tabindex="0">${listaDeClausulas()}<p>… e mais 46 páginas.</p></div>` : "") }),
      lateral: C.Biscoitinho(lendo ? "nervoso" : "rindo", lendo ? "Ei! Ninguém lê isso, fecha aí!" : "Ninguém lê isso, clica em aceitar!") +
        C.Escolhas("", (lendo ? "" : C.Botao("Ler tudo", { centro: true, acao: "ler-termos" })) + `<button type="button" class="botao botao--primario botao--centro botao--gigante" data-acao="aceitar-termos">ACEITAR</button>`),
    });
  };

  const lerTermos = () => {
    partida.leuTermos = true;
    telaTermos({ lendo: true });
  };

  const resgatarPremio = (botao) => {
    if (partida.leitorAtento) return;
    partida.leitorAtento = true;
    botao.closest("li").innerHTML = `${C.esc(CLAUSULA_PREMIO)} <b>✔ Prêmio resgatado!</b>`;
    notificar({
      icone: "🏅", variante: "conquista",
      titulo: "Selo Leitor Atento",
      texto: "Você leu os termos até o fim. Quase ninguém faz isso!",
    }, C.Som.conquista, 7000);
    trocarBiscoitinho("surpreso", "Q-quê? Você leu ATÉ O FIM?!");
  };

  const aceitarTermos = () => {
    partida.aceitouTermos = true;
    if (!partida.leuTermos)
      migalha("termos-sem-ler", "Ninguém precisa ler 47 páginas, mas vale ao menos saber O QUE você está aceitando. Procure as palavras dados, compartilhar, localização e excluir.");
    console.log("partida", partida); // próxima fase ainda não existe
  };

  registrar({
    acoes: {
      "ir-cadastro": telaCadastro,
      "criar-conta": criarConta,
      "ler-termos": lerTermos,
      "leitor-atento": resgatarPremio,
      "aceitar-termos": aceitarTermos,
    },
    reacoes: {
      "aceitar-termos": ["animado", "Isso! Clica! Clica logo!"],
      "ler-termos": ["sono", "Ih, são 47 páginas… vai demorar uma eternidade."],
    },
    sons: { "aceitar-termos": "aceitar" },
    entradas: { usuario: atualizarSenha, senha: atualizarSenha },
  });
})();
