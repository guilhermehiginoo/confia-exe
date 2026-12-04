// Início e prólogo: capa, carregando e a apresentação do Biscoitinho, que ganha a confiança do jogador com uma dica verdadeira.
(function () {
  const C = window.Confia;
  const { jogo, registrar, trocarBiscoitinho } = C.Motor;

  const AUTORES = [
    "Guilherme Higino de Araújo Silva",
    "Igor Vinicius Silva de Oliveira",
    "Lázaro Gabriel Ewerton da Silva Santos",
    "Mariana Raquel de Morais",
    "Victor Emanuel Oliveira Silva",
    "Dennys Leite Maia (visão pedagógica)",
  ];
  const LICENCA = { nome: "CC BY-NC-SA 4.0", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/" };

  // Recursos de fora que o jogo usa. Recurso novo (música, voz, fonte, imagem) entra nesta lista.
  const RECURSOS = [
    {
      icone: "🗣️", nome: "Piper TTS", url: "https://github.com/OHF-Voice/piper1-gpl",
      uso: "Voz da narração. As falas são geradas no nosso computador, sem internet e sem custo.",
      licenca: "Software livre (GPL-3.0), da Open Home Foundation. Voz pt_BR-faber-medium, sob licença MIT.",
    },
    {
      icone: "⚔️", nome: "Qwen-Image", url: "https://qwen.ai/",
      uso: "Modelo open-source utilizado para geração de imagens.",
      licenca: "Apache License 2.0",
      licencaUrl: "https://github.com/QwenLM/Qwen-Image",
    },
    {
      icone: "🖼️", nome: "Pixabay", url: "https://pixabay.com/",
      uso: "Música de fundo: \"Playful\" (Playful Music), de andriih.",
      licenca: "Licença de Conteúdo do Pixabay: uso gratuito, com crédito ao autor.",
      licencaUrl: "https://pixabay.com/service/license-summary/",
    },
    {
      icone: "⚔️", nome: "OpenGameArt", url: "https://opengameart.org/content/hard-boss-battle-1",
      uso: "Música da batalha final: \"Hard Boss Battle 1\", de MintoDog. Sons de golpe: soco de qubodup e pancadas de Independent.nu.",
      licenca: "Tudo em CC0: domínio público, livre pra qualquer uso.",
      licencaUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    },
  ];

  const telaInicio = () => {
    jogo.innerHTML = C.Capa({
      emocao: "animado",
      conteudo: `<p class="capa__frase">Nem tudo na internet é o que parece.</p>
        <div class="capa__acoes">${C.Botao("Jogar", { primario: true, centro: true, acao: "jogar" })}${C.Botao("Créditos", { centro: true, acao: "creditos" })}${C.Botao("📚 Recursos livres", { centro: true, acao: "recursos" })}</div>`,
      rodape: C.Creditos(AUTORES, LICENCA),
    });
  };

  const telaCreditos = () => {
    jogo.innerHTML = C.Tela({
      conteudo: C.Card({ icone: "🍪", titulo: "Créditos", conteudo:
        C.Titulo("Quem fez o Confia?") +
        C.Lista(AUTORES) +
        C.Texto("Trabalho da disciplina IMD0530 - Software Livre, Educação e Cultura, ministrada pelo professor Dennys Leite Maia.") +
        C.Texto("As músicas (a de fundo e a da batalha final) e a voz da narração vêm de fora: veja em Recursos livres.") +
        `<div class="creditos">${C.Creditos([], LICENCA)}</div>` }),
      lateral: C.Biscoitinho("timido", "Eu também ajudei, tá? Um pouquinho.") +
        C.Escolhas("", C.Botao("Voltar", { primario: true, centro: true, acao: "ir-inicio" })),
    });
  };

  const telaRecursos = () => {
    const link = (url, texto) => `<a href="${C.esc(url)}" target="_blank" rel="noopener">${C.esc(texto)}</a>`;
    jogo.innerHTML = C.Tela({
      conteudo: C.Card({ icone: "📚", titulo: "Recursos livres", conteudo:
        C.Texto("O Confia? foi feito com recursos livres ou gratuitos. Estes vieram de fora:") +
        `<ul class="recursos">${RECURSOS.map((r) => `
          <li>
            <h3><span aria-hidden="true">${r.icone}</span> ${link(r.url, r.nome)}</h3>
            <p>${C.esc(r.uso)}</p>
            <p class="recursos__licenca">${r.licencaUrl ? link(r.licencaUrl, r.licenca) : C.esc(r.licenca)}</p>
          </li>`).join("")}</ul>` +
        C.Texto("O resto do Confia? é do nosso grupo e está sob a licença CC BY-NC-SA 4.0.") }),
      lateral: C.Biscoitinho("confiante", "Tudo aqui pode ser usado sem pagar. Bacana, né?") +
        C.Escolhas("", C.Botao("Voltar", { primario: true, centro: true, acao: "ir-inicio" })),
    });
  };

  const telaCarregando = () => {
    jogo.innerHTML = C.Capa({ emocao: "sono", logoPequeno: true, conteudo: C.Carregando(0) });
    const barra = jogo.querySelector(".carregando__barra");
    const frase = jogo.querySelector(".capa__frase");
    let pct = 0;
    const passo = setInterval(() => {
      pct = Math.min(100, pct + 4 + Math.round(Math.random() * 8));
      barra.style.width = `${pct}%`;
      barra.parentElement.setAttribute("aria-valuenow", pct);
      frase.textContent = `Preparando migalhas… ${pct}%`;
      if (pct === 100) { clearInterval(passo); setTimeout(() => telaApresentacao(0), 400); }
    }, 120);
  };

  const APRESENTACAO = [
    ["animado", "Oi! Eu sou o Biscoitinho, o assistente oficial do FaceCookie!"],
    ["confiante", "Vou te ajudar a criar sua conta e a fazer um monte de amigos por aqui."],
    ["timido", "Uma dica de amigo: quando aparecer uma atualização no celular, instala. Ela conserta falhas de segurança."],
    ["rindo", "Viu? Pode confiar em mim. Bora criar sua conta?"],
  ];

  const telaApresentacao = (i) => {
    const ultima = i === APRESENTACAO.length - 1;
    jogo.innerHTML = C.Tela({
      conteudo: C.Card({ icone: "🍪", titulo: "Bem-vindo ao FaceCookie", selo: `${i + 1} de ${APRESENTACAO.length}`, conteudo:
        C.Titulo("Biscoitinho ✔") +
        C.Texto("Assistente oficial do FaceCookie. Está aqui pra te ajudar em tudo.") +
        `<ul class="perfil">
          <li><b>1,2 mi</b> amigos</li>
          <li><b>100%</b> confiável</li>
          <li><b>24h</b> online</li>
        </ul>` }),
      lateral: C.Biscoitinho(...APRESENTACAO[i]) +
        C.Escolhas("", C.Botao(ultima ? "Criar minha conta" : "Próximo →", { primario: true, centro: true, acao: ultima ? "ir-cadastro" : "proxima-fala" })),
    });
    jogo.dataset.fala = i;
  };

  // Avança a fala no lugar (sem redesenhar a tela) pro Biscoitinho não piscar.
  const proximaFala = () => {
    const i = +jogo.dataset.fala + 1;
    const ultima = i === APRESENTACAO.length - 1;
    jogo.dataset.fala = i;
    trocarBiscoitinho(...APRESENTACAO[i]);
    jogo.querySelector(".card__selo").textContent = `${i + 1} de ${APRESENTACAO.length}`;
    const botao = jogo.querySelector("[data-acao=proxima-fala]");
    if (ultima) { botao.textContent = "Criar minha conta"; botao.dataset.acao = "ir-cadastro"; }
  };

  registrar({
    acoes: {
      "ir-inicio": telaInicio,
      creditos: telaCreditos,
      recursos: telaRecursos,
      jogar: telaCarregando,
      "proxima-fala": proximaFala,
    },
  });
})();
