# Confia?

Recurso Educacional Aberto (REA): jogo educativo e interativo, em estilo pixel art, no qual o jogador conhece o **Biscoitinho**, um personagem aparentemente amigável que, ao longo da história, tenta influenciá-lo a tomar decisões arriscadas no ambiente digital. Por meio de escolhas e interações, o jogador descobre que nem tudo na internet é tão confiável quanto parece.

## Intuito

Promover a **Cultura Digital**, alinhada à BNCC (habilidade **EF08CO10**), desenvolvendo o pensamento crítico e a consciência sobre segurança e privacidade na internet. O jogo ensina, de forma lúdica, a:

- identificar links suspeitos;
- proteger dados pessoais;
- reconhecer tentativas de manipulação;
- tomar decisões responsáveis no ambiente digital.

## Autores

- Guilherme Higino de Araújo Silva
- Igor Vinicius Silva de Oliveira
- Lázaro Gabriel Ewerton da Silva Santos
- Mariana Raquel de Morais
- Victor Emanuel Oliveira Silva

## Contexto acadêmico

Trabalho desenvolvido para a disciplina **IMD0530 - Software Livre, Educação e Cultura**, do Instituto Metrópole Digital (IMD/UFRN), ministrada pelo professor **Dennys Leite Maia**.

## Estrutura

```
index.html            página do jogo, carrega os scripts na ordem
css/style.css         estilos
js/components.js      componentes de tela
js/sons.js            sons gerados no código e músicas (fundo e batalha final)
js/narrador.js        narração de acessibilidade (botão 🗣️)
js/motor.js           estado da partida, migalhas, Biscoitinho e cliques
js/fases/             uma fase por arquivo (0-prologo.js, 1-conta.js, ...)
js/main.js            ponto de partida
assets/               imagens
docs/                 ideia do jogo e roteiro das fases
tools/narracao/       gera os áudios da narração com o Piper
componentes.html      vitrine dos componentes
estilos/linear.html   mockup do fluxo linear
```

REA em HTML, CSS e JS puro.

## Como criar uma fase

1. Crie `js/fases/N-nome.js` e adicione o `<script>` no `index.html`, antes de `js/main.js`.
2. Dentro de uma função isolada, monte as telas e registre o que a fase usa:

```js
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, migalha } = C.Motor;

  const telaPerfil = () => {
    jogo.innerHTML = C.Tela({ cena: 3, total: 12, conteudo: C.Texto("...") });
  };

  registrar({
    acoes: { "ir-perfil": telaPerfil }, // botão com data-acao="ir-perfil"
    reacoes: {}, // fala do Biscoitinho com o mouse em cima do botão
    sons: {}, // som de C.Som no lugar do clique
    entradas: {}, // função chamada ao digitar no campo com esse id
  });
})();
```

- Para passar de fase, chame `C.Motor.ir("ir-perfil")` ou use um botão com essa ação.
- Os nomes de ações e campos são compartilhados entre as fases: um nome repetido gera erro no console.
- Guarde em `partida` o que outra fase vai precisar, e use `migalha(id, licao)` nas escolhas arriscadas (ou `guardarMigalhas([{ id, licao }, ...])` para várias com um aviso só).

## Recursos de terceiros

O jogo usa apenas recursos gratuitos, com crédito aos autores:

- **Música de fundo:** "Playful" (Playful Music), de andriih, via [Pixabay](https://pixabay.com/), sob a [Licença de Conteúdo do Pixabay](https://pixabay.com/service/license-summary/).
- **Música da batalha final:** "Hard Boss Battle 1", de MintoDog, via [OpenGameArt](https://opengameart.org/content/hard-boss-battle-1), em domínio público ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). Mesmo sem exigir, damos o crédito ao autor.
- Detalhes das duas músicas em [assets/audio/CREDITOS.md](assets/audio/CREDITOS.md).
- **Golpes da batalha final:** soco de Iwan "qubodup" Gabovitch e pancadas de Independent.nu, via [OpenGameArt](https://opengameart.org/content/37-hitspunches), em domínio público (CC0).
- **Outros efeitos sonoros:** gerados no código (`js/sons.js`), sem arquivos de terceiros.
- **Narração (botão 🗣️):** gerada com o [Piper](https://github.com/OHF-Voice/piper1-gpl), software livre que roda no computador, com a voz pt_BR-faber-medium. Os áudios ficam em `assets/audio/narracao/`. Para gerar de novo depois de mudar textos, veja [tools/narracao/LEIAME.md](tools/narracao/LEIAME.md).

## Licença

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Texto completo em [LICENSE](LICENSE). A licença vale para o código, os textos e as imagens do Confia?; os recursos de terceiros listados acima seguem a licença de origem.
