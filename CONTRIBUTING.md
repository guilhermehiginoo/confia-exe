# Como contribuir

O Confia? é HTML, CSS e JS puro: não tem build, nem dependência, nem `npm install`.

## Rodar no computador

Na pasta do projeto:

```bash
python3 -m http.server 8123
```

Abra <http://localhost:8123>. Abrir o `index.html` direto (`file://`) não funciona: o navegador bloqueia os áudios da narração.

## Onde fica cada coisa

```
index.html              página do jogo: carrega os estilos e os scripts, nesta ordem
componentes.html        vitrine dos componentes (abra pra ver como cada um fica)

css/base.css            fontes, cores (variáveis), reset
css/componentes.css     estilo dos componentes de js/components.js
css/controles.css       botões do canto (⚙️ e 🗣️) e caixa de volume
css/fases/N-nome.css    estilo que só uma fase usa (mesmo número da fase em js/fases)

js/components.js        componentes de tela: C.Tela, C.Card, C.Botao, C.Biscoitinho...
js/sons.js              efeitos gerados no código, músicas e volumes
js/narrador.js          narração de acessibilidade (botão 🗣️)
js/motor.js             estado da partida, migalhas, cliques e animações (depois, animar)
js/fases/N-nome.js      uma fase por arquivo; o número é a ordem no jogo
js/main.js              ponto de partida

assets/                 só o que o jogo carrega: imagens do Biscoitinho e do jogador, áudios
arte/                   arte original (sem uso no jogo), de onde saem as imagens de assets/
docs/                   ideia do jogo, roteiro das fases (FASES.md) e protótipo do visual
tools/narracao/         gera os áudios da narração com o Piper (veja o LEIAME.md de lá)
tools/imagens/          tira o fundo das artes originais
```

O número nos nomes das fases (`0-prologo`, `1-conta`… `6-final`) é a ordem em que elas aparecem no jogo. Uma fase grande pode ter mais de um arquivo com o mesmo número, como `6-final.js` (história) e `6-batalha.js` (luta).

## Criar ou mudar uma fase

1. Crie `js/fases/N-nome.js` e, se precisar de estilo próprio, `css/fases/N-nome.css`.
2. Adicione os dois no `index.html`: o `<script>` antes de `js/main.js` e o `<link>` depois dos outros de `css/fases/`.
3. Dentro de uma função isolada, monte as telas com os componentes e registre o que a fase usa:

```js
(function () {
  const C = window.Confia;
  const { jogo, partida, registrar, migalha } = C.Motor;

  const telaPerfil = () => {
    jogo.innerHTML = C.Tela({ cena: 3, total: C.Motor.CENAS, conteudo: C.Texto("...") });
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
- Antes de escrever HTML na mão, veja se já existe um componente em `js/components.js`. Se o mesmo pedaço aparece em mais de uma fase, ele vira componente lá (com o estilo em `css/componentes.css`) e entra na vitrine `componentes.html`.
- O roteiro de cada fase está em [docs/FASES.md](docs/FASES.md). Mudou a história? Atualize lá também.

## Mudou algum texto?

A narração (botão 🗣️) usa um áudio por texto. Depois de mudar ou criar textos nas fases ou nos componentes, gere os áudios de novo: [tools/narracao/LEIAME.md](tools/narracao/LEIAME.md).

## Branches, commits e pull requests

- Crie a branch a partir da `develop`, com prefixo do tipo de mudança: `feature/`, `fix/`, `chore/`, `docs/` ou `qa/` (ex.: `feature/fase-7-quiz`).
- Commits em português, no imperativo e atômicos: um assunto por commit (ex.: "Corrige o botão de voltar no celular").
- Abra o pull request para a `develop`. A `main` recebe a `develop` quando uma versão fica pronta.
- Teste no celular (ou com a tela estreita no navegador) e no computador antes de abrir o PR.
