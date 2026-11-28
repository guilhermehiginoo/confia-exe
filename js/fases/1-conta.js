// Fase 1: criar a conta (usuário, senha, verificação em duas etapas e termos de uso). Roteiro em docs/FASES.md.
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

  // ---- Usuário e senha ----

  // Nomes inventados: com ano de nascimento (o que o Biscoitinho empurra), com escola e apelido criativo.
  const SUGESTOES = ["lia_silva2012", "lia_escola_central", "pastel_turbo"];

  // O Biscoitinho nunca manda errar de forma descarada: ele seduz pela comodidade.
  const FALA_USUARIO = ["animado", "Pega o primeiro! Com nome e ano, seus amigos te acham rapidinho."];
  const FALA_SENHA = {
    vazia: ["confiante", "Escolhe uma senha fácil de lembrar, tá? Senha esquecida é um saco."],
    fraca: ["confiante", "Usa seu nome com o ano que você nasceu! Assim você nunca esquece."],
    média: ["animado", "Tá ótima! Senha muito grande ninguém lembra, hein."],
    forte: ["confuso", "Nossa… vai lembrar disso amanhã? Depois não reclama, hein."],
  };

  const DICAS_SENHA = [
    "Use 12 caracteres ou mais.",
    "Junte palavras que não combinam, como uma frase que só você entende.",
    "Misture letras maiúsculas, minúsculas, números e símbolos.",
    "Deixe de fora seu nome, sua data de nascimento e sua escola.",
    "Use uma senha diferente em cada site.",
  ];

  const campo = (id) => document.getElementById(id);

  const telaCadastro = () => {
    jogo.innerHTML = C.Tela({
      cena: 1, total: 12,
      conteudo: C.Card({ icone: "🍪", titulo: "Criar conta no FaceCookie", conteudo:
        C.Dica("isto é um jogo. Invente seu usuário e sua senha, não use os de verdade.") +
        C.Campo({ id: "usuario", rotulo: "Usuário", placeholder: "ex.: gato_veloz" }) +
        `<div class="sugestoes" role="group" aria-label="Sugestões de usuário">${SUGESTOES.map((s) => C.Etiqueta(s, { acao: "usar-sugestao" })).join("")}</div>` +
        C.Campo({ id: "senha", rotulo: "Senha", tipo: "password", placeholder: "••••••••" }) +
        `<div id="forca" aria-live="polite">${C.Medidor("Senha: fraca", 0, { variante: "fraca" })}</div>` +
        `<details class="saiba"><summary>Como fazer uma senha forte?</summary>${C.Lista(DICAS_SENHA)}</details>` }),
      lateral: C.Biscoitinho(...FALA_USUARIO) +
        C.Escolhas("", C.Botao("Criar conta", { primario: true, centro: true, acao: "criar-conta" })),
    });
  };

  const falar = (fala) => {
    if (!jogo.querySelector(".fala")?.textContent.includes(fala[1])) trocarBiscoitinho(...fala);
  };

  const atualizarSenha = (e) => {
    const senha = campo("senha").value;
    const f = forcaDaSenha(senha, campo("usuario").value.trim());
    const n = nivel(f);
    campo("forca").innerHTML = C.Medidor(`Senha: ${n}`, f, { variante: n === "média" ? "media" : n });
    const naSenha = e?.target.id === "senha";
    if (naSenha) {
      C.Som.tecla(f);
      // No celular o Biscoitinho fica preso embaixo: rola o medidor pra cima dele.
      campo("forca").scrollIntoView({ block: "nearest" });
    }
    // Enquanto o jogador só mexe no usuário, a conversa continua sendo sobre o usuário.
    if (naSenha || senha) falar(FALA_SENHA[senha ? n : "vazia"]);
  };

  const usarSugestao = (botao) => {
    campo("usuario").value = botao.textContent.trim();
    atualizarSenha();
    if (!campo("senha").value) falar(FALA_SENHA.vazia);
  };

  const criarConta = () => {
    const usuario = campo("usuario");
    const senha = campo("senha");
    if (!usuario.value.trim()) return usuario.focus();
    if (!senha.value) {
      falar(FALA_SENHA.vazia);
      return senha.focus();
    }
    partida.usuario = usuario.value.trim();
    partida.forcaSenha = forcaDaSenha(senha.value, partida.usuario);
    telaVerificacao();
    if (/(19|20)\d\d/.test(partida.usuario))
      migalha("usuario-com-ano", "Nome com ano de nascimento no usuário conta a sua idade pra qualquer desconhecido. Prefira um apelido inventado.");
    if (nivel(partida.forcaSenha) === "fraca")
      migalha("senha-fraca", "Senhas longas, misturando letras, números e símbolos, deixam sua conta muito mais segura. E nada de nome ou data de nascimento!");
  };

  // ---- Verificação em duas etapas ----

  const FALA_VERIFICACAO = {
    desligada: ["sono", "Agora não, né? Que preguiça!"],
    ligada: ["triste", "Sério? Um código toda vez que entrar… que trabalheira."],
  };

  const telaVerificacao = () => {
    jogo.innerHTML = C.Tela({
      cena: 2, total: 12,
      conteudo: C.Card({ icone: "🔐", titulo: "Verificação em duas etapas", conteudo:
        C.Texto("Quando alguém entrar na sua conta por um aparelho novo, o FaceCookie pede também um código enviado pro seu celular.") +
        C.Texto("Assim, só a senha não basta pra invadir.") +
        C.Interruptor({ id: "verificacao", rotulo: "Pedir código no celular" }) }),
      lateral: C.Biscoitinho(...FALA_VERIFICACAO.desligada) +
        C.Escolhas("", C.Botao("Continuar", { primario: true, centro: true, acao: "confirmar-verificacao" })),
    });
  };

  const alternarVerificacao = (e) => {
    C.Som.clique();
    trocarBiscoitinho(...FALA_VERIFICACAO[e.target.checked ? "ligada" : "desligada"]);
  };

  const confirmarVerificacao = () => {
    partida.verificacao = campo("verificacao").checked;
    telaTermos();
    if (!partida.verificacao)
      migalha("verificacao-desligada", "Com a verificação em duas etapas, quem descobrir sua senha ainda precisa do código do seu celular. Deixe sempre ligada.");
  };

  // ---- Termos de uso e minijogo da lupa ----

  // Cada tipo de cláusula tem um rótulo na explicação e uma reação do Biscoitinho:
  // ele desdenha das sérias e ri das absurdas.
  const TIPOS = {
    seria: { rotulo: "⚠️ Perigosa:", fala: ["confiante", "Isso é normal, todo app faz. Pode pular!"] },
    absurda: { rotulo: "😂 Absurda:", fala: ["rindo", "Kkkkk essa é ótima! Deixa pra lá."] },
    chata: { rotulo: "💤 Enrolação:", fala: ["sono", "Viu? Só enrolação. Aceita logo…"] },
  };
  const NOTA_ABSURDA = "não faz sentido nenhum, e mesmo assim muita gente aceitaria sem ver.";
  const NOTA_CHATA = "texto de contrato que não muda nada pra você aqui.";

  // Absurdas leves e sérias que existem em apps de verdade (fontes no docs/FASES.md, fase 1).
  const CLAUSULAS = [
    { tipo: "chata", texto: "§ 1.1 · Estes Termos regem a relação entre o usuário e o FaceCookie, doravante chamados em conjunto de \"as Partes\"." },
    { tipo: "absurda", texto: "§ 2.4 · O FaceCookie pode farmar aura usando a sua conta. Toda aura farmada por você pertence ao FaceCookie." },
    { tipo: "absurda", texto: "§ 3.1 · O usuário entrega metade do lanche do recreio ao FaceCookie toda sexta-feira." },
    { tipo: "seria", texto: "§ 4.7 · Você dá ao FaceCookie uma licença mundial e gratuita para usar, copiar e modificar tudo o que você posta.", nota: "postar dá ao app o direito de usar sua foto." },
    { tipo: "absurda", texto: "§ 6.7 · Toda vez que alguém disser \"67\", você é obrigado a fazer o gesto com as mãos." },
    { tipo: "seria", texto: "§ 7.4 · O FaceCookie pode ler seus contatos e mandar convites em seu nome.", nota: "o app fala com seus amigos como se fosse você." },
    { tipo: "seria", texto: "§ 9.1 · Podemos usar seu nome e sua foto de perfil em anúncios, sem te pagar nada.", nota: "você pode virar propaganda sem saber." },
    { tipo: "chata", texto: "§ 11.2 · Os títulos das seções servem apenas para organização e não alteram a interpretação do texto." },
    { tipo: "seria", texto: "§ 15.3 · Podemos usar sua localização mesmo com o app fechado.", nota: "isso revela onde você mora, onde estuda e sua rotina." },
    { tipo: "absurda", texto: "§ 18.5 · Você concorda em fazer 1.000 horas de serviço comunitário: abraçar gatos de rua, raspar chiclete da calçada e pintar conchas de caracol." },
    { tipo: "seria", texto: "§ 22.6 · Podemos coletar dados do seu rosto, da sua voz e de como você digita (a velocidade dos seus toques na tela).", nota: "são dados biométricos: até o seu jeito de digitar identifica você." },
    { tipo: "chata", texto: "§ 25.8 · Caso uma disposição seja considerada inválida, as demais continuam em vigor." },
    { tipo: "absurda", texto: "§ 27.1 · Você concorda em rir de todas as piadas do Biscoitinho, mesmo as sem graça." },
    { tipo: "seria", texto: "§ 31.9 · As moedas e skins que você compra não valem dinheiro de verdade e podem sumir se sua conta for banida.", nota: "dinheiro gasto em jogo compra um serviço, não um produto seu." },
    { tipo: "chata", texto: "§ 38.3 · A tolerância quanto ao descumprimento destes Termos não significa renúncia de direitos." },
  ];
  const TOTAL_SERIAS = CLAUSULAS.filter((c) => c.tipo === "seria").length;
  // Escondida no fim: recompensa quem lê de verdade (inspirada no prêmio da PC Pitstop, 2005).
  const CLAUSULA_PREMIO = "§ 46.9 · Se você leu até aqui, toque nesta frase e ganhe um prêmio.";

  const clausula = (texto, acao, indice = "") =>
    `<li><div><button type="button" class="clausula" data-acao="${acao}" data-indice="${indice}">${C.esc(texto)}</button></div></li>`;

  const listaDeClausulas = () =>
    `<ol class="lista">${CLAUSULAS.map((c, i) => clausula(c.texto, "ver-clausula", i)).join("")}${clausula(CLAUSULA_PREMIO, "leitor-atento")}</ol>`;

  const textoDaLupa = () => {
    const achadas = partida.clausulasAchadas.length;
    return achadas === TOTAL_SERIAS
      ? `🔍 Você achou as ${TOTAL_SERIAS} cláusulas perigosas!`
      : `🔍 Ache as perigosas: ${achadas} de ${TOTAL_SERIAS}`;
  };

  const telaTermos = ({ lendo = false } = {}) => {
    jogo.innerHTML = C.Tela({
      cena: 3, total: 12,
      conteudo: C.Card({ icone: "📜", titulo: "Termos de uso", selo: "47 páginas", conteudo: lendo
        ? `<p class="lupa" role="status">${textoDaLupa()}</p><div class="termos" tabindex="0">${listaDeClausulas()}<p>… e mais 46 páginas.</p></div>`
        : C.Texto("Para usar o FaceCookie, você precisa aceitar os Termos de Uso e a Política de Privacidade.") }),
      lateral: C.Biscoitinho(lendo ? "nervoso" : "rindo", lendo ? "Ei! Ninguém lê isso, fecha aí!" : "Ninguém lê isso, clica em aceitar!") +
        C.Escolhas("", (lendo ? "" : C.Botao("Ler tudo", { centro: true, acao: "ler-termos" })) + `<button type="button" class="botao botao--primario botao--centro botao--gigante" data-acao="aceitar-termos">ACEITAR</button>`),
    });
  };

  const lerTermos = () => {
    partida.leuTermos = true;
    telaTermos({ lendo: true });
  };

  // Mostra a explicação logo abaixo da cláusula tocada, uma vez só.
  const explicar = (botao, rotulo, nota) => {
    if (botao.nextElementSibling) return;
    botao.insertAdjacentHTML("afterend", `<p class="clausula__nota" role="status"><b>${rotulo}</b> ${C.esc(nota)}</p>`);
  };

  const verClausula = (botao) => {
    const i = +botao.dataset.indice;
    const { tipo, nota } = CLAUSULAS[i];
    const { rotulo, fala } = TIPOS[tipo];
    explicar(botao, rotulo, nota ?? (tipo === "absurda" ? NOTA_ABSURDA : NOTA_CHATA));
    if (tipo === "seria" && !partida.clausulasAchadas.includes(i)) {
      partida.clausulasAchadas.push(i);
      jogo.querySelector(".lupa").textContent = textoDaLupa();
    }
    falar(fala);
  };

  const resgatarPremio = (botao) => {
    if (partida.leitorAtento) return;
    partida.leitorAtento = true;
    explicar(botao, "✔", "Prêmio resgatado!");
    notificar({
      icone: "🏅", variante: "conquista",
      titulo: "Selo Leitor Atento",
      texto: "Você leu os termos até o fim. Quase ninguém faz isso!",
    }, C.Som.conquista, 7000);
    trocarBiscoitinho("surpreso", "Q-quê? Você leu ATÉ O FIM?!");
  };

  const aceitarTermos = () => {
    partida.aceitouTermos = true;
    if (nivel(partida.forcaSenha) === "forte" && partida.verificacao && partida.leuTermos) partida.coracoes += 1;
    telaContaCriada();
    if (!partida.leuTermos)
      migalha("termos-sem-ler", "Ninguém precisa ler 47 páginas, mas vale ao menos saber O QUE você está aceitando. Procure as palavras dados, compartilhar, localização e excluir.");
  };

  // ---- Fim da fase ----

  // A fase 2 entra aqui: trocar o botão "Jogar de novo" por um com a ação "ir-perfil".
  const telaContaCriada = () => {
    jogo.innerHTML = C.Tela({
      cena: 4, total: 12,
      conteudo: C.Card({ icone: "🎉", titulo: "Conta criada!", variante: "acerto", conteudo:
        C.Titulo(`Bem-vindo ao FaceCookie, @${partida.usuario}`) +
        // A dica é só pra quem leu: quem aceitou direto vê a lição no dossiê do final.
        (partida.leuTermos ? C.Dica("você não precisa ler 47 páginas. Procure as palavras dados, compartilhar, localização e excluir.") : "") +
        C.Texto("12 colegas da sua turma já estão no FaceCookie! A próxima fase, completar o perfil, ainda está em construção.") }),
      lateral: C.Biscoitinho("animado", "Aeee, conta criada! Agora vem a parte divertida.") +
        C.Escolhas("", C.Botao("Jogar de novo", { primario: true, centro: true, acao: "reiniciar" })),
    });
  };

  registrar({
    acoes: {
      "ir-cadastro": telaCadastro,
      "usar-sugestao": usarSugestao,
      "criar-conta": criarConta,
      "confirmar-verificacao": confirmarVerificacao,
      "ler-termos": lerTermos,
      "ver-clausula": verClausula,
      "leitor-atento": resgatarPremio,
      "aceitar-termos": aceitarTermos,
      reiniciar: () => location.reload(), // recarregar zera a partida
    },
    reacoes: {
      "aceitar-termos": ["animado", "Isso! Clica! Clica logo!"],
      "ler-termos": ["sono", "Ih, são 47 páginas… vai demorar uma eternidade."],
    },
    sons: { "aceitar-termos": "aceitar" },
    entradas: { usuario: atualizarSenha, senha: atualizarSenha, verificacao: alternarVerificacao },
  });
})();
