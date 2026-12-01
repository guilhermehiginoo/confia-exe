# Créditos dos áudios

| Arquivo | Obra | Autor | Fonte | Licença |
|---|---|---|---|---|
| `musicas/playful-andriih.mp3` | "Playful" (Playful Music) | andriih | [Pixabay](https://pixabay.com/) | [Licença de Conteúdo do Pixabay](https://pixabay.com/service/license-summary/) |
| `musicas/hard-boss-battle-mintodog.mp3` | "Hard Boss Battle 1" (música da batalha final, convertida pra 128 kbps) | MintoDog | [OpenGameArt](https://opengameart.org/content/hard-boss-battle-1) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (domínio público) |
| `efeitos/soco.mp3` | Soco ("qubodupPunch01", cortado e normalizado) | Iwan "qubodup" Gabovitch | [OpenGameArt](https://opengameart.org/content/punch) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (domínio público) |
| `efeitos/pancada.mp3`, `efeitos/nocaute.mp3` | "hit34" e "hit21", do pacote "37 hits/punches" (cortados e normalizados) | Independent.nu | [OpenGameArt](https://opengameart.org/content/37-hitspunches) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (domínio público) |
| `narracao/*.mp3` | Narração dos textos do jogo | Gerada por nós com o [Piper](https://github.com/OHF-Voice/piper1-gpl) (Open Home Foundation), voz [pt_BR-faber-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium) | `tools/narracao/gerar.py` | CC BY-NC-SA 4.0, como o resto do jogo (veja abaixo) |

As músicas **não** estão sob a licença CC BY-NC-SA 4.0 do Confia?: seguem a licença da sua fonte, indicada acima.

A narração é gerada por nós. O Piper é software livre (GPL-3.0), e a licença do programa não se aplica ao áudio que ele produz. A voz pt_BR-faber-medium é distribuída sob MIT, foi ajustada com dados CC0 e partiu de um modelo base em inglês (hifi_tts_92). Por isso os áudios ficam sob a CC BY-NC-SA 4.0 do jogo, com crédito ao Piper e à voz.

Os outros efeitos sonoros (cliques, alertas, conquista) não são arquivos: são gerados no código em `js/sons.js`.
