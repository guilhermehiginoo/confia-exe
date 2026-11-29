# Narração com o Piper

O botão 🗣️ do jogo lê a tela em voz alta. Os textos fixos já vêm gravados em
`assets/audio/narracao/`, gerados por `gerar.py` com o [Piper](https://github.com/OHF-Voice/piper1-gpl),
um programa livre de voz que roda no computador, sem internet e sem custo.
Textos que mudam a cada partida (nome do usuário, contagens) são lidos pela voz do próprio navegador.

## Quando gerar de novo

Sempre que um texto do jogo mudar ou uma fase nova entrar. O script lê os textos direto de
`js/fases/*.js` e `js/components.js`, gera só o que é novo e apaga os áudios que não são mais usados.
Depois, faça o commit da pasta `assets/audio/narracao/` junto com a mudança no texto.

## Primeira vez (uma vez só por computador)

Precisa de Python 3.9 ou mais novo. Na raiz do projeto, no PowerShell:

```powershell
python -m venv tools/narracao/.venv
```

```powershell
tools/narracao/.venv/Scripts/python -m pip install piper-tts soundfile numpy
```

```powershell
tools/narracao/.venv/Scripts/python -m piper.download_voices --download-dir tools/narracao/vozes pt_BR-faber-medium
```

A voz tem uns 63 MB e não vai para o Git (está no `.gitignore`).

## Gerar

```powershell
tools/narracao/.venv/Scripts/python tools/narracao/gerar.py
```

Para só ver a lista de textos que serão narrados, sem gerar áudio:

```powershell
tools/narracao/.venv/Scripts/python tools/narracao/gerar.py --listar
```

## Pronúncia

Palavras que a voz lê errado são trocadas só na fala, na lista `PRONUNCIA` de `gerar.py`
(por exemplo, "FaceCookie" vira "Feice cúqui"). As que também aparecem em textos que mudam
precisam estar na lista `PRONUNCIA` de `js/narrador.js`, para a voz do navegador falar igual.

## Licença dos áudios

O Piper é GPL-3.0, mas a licença do programa não se aplica ao áudio que ele gera. A voz
pt_BR-faber-medium é MIT, ajustada com dados CC0. Os áudios ficam sob a CC BY-NC-SA 4.0 do jogo,
com crédito ao Piper e à voz (na tela de Créditos e em `assets/audio/CREDITOS.md`).
