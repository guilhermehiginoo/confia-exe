// Efeitos gerados no código (Web Audio), menos os golpes da batalha final, que são arquivos CC0.
// As músicas são arquivos de fora (Pixabay e OpenGameArt); créditos em assets/audio/CREDITOS.md.
(function () {
  let ctx = null;
  // Música e efeitos se silenciam separados. "confia-mudo" é do botão único antigo: vale pros dois.
  const lerMudo = (chave) => {
    try {
      const valor = localStorage.getItem(chave) ?? localStorage.getItem("confia-mudo");
      return valor === "1";
    } catch { return false; }
  };
  const salvarMudo = (chave, mudo) => { try { localStorage.setItem(chave, mudo ? "1" : "0"); } catch {} };
  let mudoEfeitos = lerMudo("confia-mudo-efeitos");
  let mudoMusica = lerMudo("confia-mudo-musica");

  // O contexto nasce cedo (pra já decodificar a música), mas só toca depois do primeiro clique.
  const tom = ({ tipo = "square", de, ate = de, dur = 0.08, vol = 0.06, atraso = 0 }) => {
    if (mudoEfeitos) return;
    contexto();
    const t = ctx.currentTime + atraso;
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(de, t);
    osc.frequency.exponentialRampToValueAtTime(ate, t + dur);
    ganho.gain.setValueAtTime(vol, t);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(ganho).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  };

  // Música de fundo em loop, tocada pela Web Audio (e não por <audio>) por dois motivos:
  // o loop fica sem buraco, e dá pra cortar os ~3,7 s de silêncio do fim da faixa.
  // O arquivo começa a baixar e decodificar assim que a página abre; o som só sai
  // depois do primeiro toque ou tecla, que é quando o navegador libera o áudio.
  const VOLUME_MUSICA = 0.4;
  const FAIXAS = {
    fundo: "assets/audio/playful-andriih.mp3",
    chefe: "assets/audio/hard-boss-battle-mintodog.mp3", // batalha final
  };
  const musica = { faixa: "fundo", buffers: {}, baixando: {}, fonte: null, ganho: null, liberada: false };

  const contexto = () => (ctx ??= new (window.AudioContext || window.webkitAudioContext)());

  // Onde o som de verdade acaba: o loop volta pro começo logo depois disso.
  const fimDoSom = (buffer) => {
    const canais = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));
    for (let i = buffer.length - 1; i > 0; i -= 1) {
      if (canais.some((d) => Math.abs(d[i]) > 0.005)) return Math.min(buffer.duration, i / buffer.sampleRate + 0.05);
    }
    return buffer.duration;
  };

  // Cada faixa baixa uma vez só. Sem música o jogo segue normal.
  const baixar = (nome) => (musica.baixando[nome] ??= fetch(FAIXAS[nome])
    .then((r) => r.arrayBuffer())
    .then((dados) => contexto().decodeAudioData(dados))
    .then((buffer) => { musica.buffers[nome] = buffer; })
    .catch(() => {}));
  baixar("fundo");

  // Golpes da batalha final: arquivos CC0 do OpenGameArt, pequenos, carregados logo de cara.
  const GOLPES = {
    soco: "assets/audio/efeitos/soco.mp3", // o jogador acerta o chefe
    pancada: "assets/audio/efeitos/pancada.mp3", // o jogador leva o golpe
    nocaute: "assets/audio/efeitos/nocaute.mp3", // o acerto que zera a vida do chefe
  };
  const golpes = Object.fromEntries(Object.entries(GOLPES).map(([nome, url]) => [nome, fetch(url)
    .then((r) => r.arrayBuffer())
    .then((dados) => contexto().decodeAudioData(dados))
    .catch(() => null)])); // sem o arquivo, o golpe só fica mudo
  const tocarGolpe = (nome, vol = 0.9) => {
    if (mudoEfeitos) return;
    golpes[nome].then((buffer) => {
      if (!buffer) return;
      const fonte = contexto().createBufferSource();
      const ganho = ctx.createGain();
      ganho.gain.value = vol;
      fonte.buffer = buffer;
      fonte.connect(ganho).connect(ctx.destination);
      fonte.start();
    });
  };

  const tocarMusica = () => {
    if (!musica.liberada || mudoMusica || document.hidden) return;
    const c = contexto();
    c.resume();
    const buffer = musica.buffers[musica.faixa];
    if (musica.fonte || !buffer) return;
    musica.ganho = c.createGain();
    musica.ganho.gain.value = VOLUME_MUSICA;
    musica.ganho.connect(c.destination);
    musica.fonte = c.createBufferSource();
    musica.fonte.buffer = buffer;
    musica.fonte.loop = true;
    musica.fonte.loopEnd = fimDoSom(buffer);
    musica.fonte.connect(musica.ganho);
    musica.fonte.start();
  };

  const pararMusica = () => {
    musica.fonte?.stop();
    musica.fonte = null;
  };

  const liberarMusica = () => {
    musica.liberada = true;
    contexto().resume();
    tocarMusica();
    baixar(musica.faixa).then(tocarMusica); // se o primeiro toque vier antes de terminar de carregar
    removeEventListener("pointerdown", liberarMusica);
    removeEventListener("keydown", liberarMusica);
  };
  addEventListener("pointerdown", liberarMusica);
  addEventListener("keydown", liberarMusica);
  // Aba escondida: o áudio pausa e volta de onde parou quando o jogador retorna.
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });

  const Som = {
    clique: () => tom({ de: 520, ate: 780, dur: 0.06 }),
    // Quanto mais forte a senha, mais agudo o "tic".
    tecla: (forca) => tom({ tipo: "sine", de: 220 + forca * 7, dur: 0.05, vol: 0.08 }),
    reacao: () => tom({ tipo: "triangle", de: 380, ate: 920, dur: 0.14, vol: 0.1 }),
    aceitar: () => {
      tom({ tipo: "triangle", de: 660, dur: 0.1, vol: 0.1 });
      tom({ tipo: "triangle", de: 990, dur: 0.18, vol: 0.1, atraso: 0.09 });
    },
    alerta: () => {
      tom({ tipo: "square", de: 740, dur: 0.09, vol: 0.05 });
      tom({ tipo: "square", de: 520, dur: 0.14, vol: 0.05, atraso: 0.1 });
    },
    // Golpes na batalha final.
    // O ataque do Biscoitão voando (um "fiuuu" descendo).
    lancar: () => tom({ tipo: "sawtooth", de: 900, ate: 180, dur: 0.3, vol: 0.04 }),
    acertou: () => tocarGolpe("soco"),
    apanhou: () => tocarGolpe("pancada"),
    nocaute: () => tocarGolpe("nocaute", 1),
    // Troca a música de fundo ("fundo" ou "chefe"), respeitando o botão 🎵.
    faixa(nome) {
      if (musica.faixa === nome) return;
      musica.faixa = nome;
      pararMusica();
      tocarMusica();
      baixar(nome).then(tocarMusica);
    },
    conquista: () => [523, 659, 784, 1047].forEach((de, i) => tom({ tipo: "triangle", de, dur: 0.16, vol: 0.09, atraso: i * 0.08 })),
    get mudoEfeitos() { return mudoEfeitos; },
    get mudoMusica() { return mudoMusica; },
    // Enquanto o narrador fala, a música abaixa pra não atrapalhar.
    abaixarMusica(sim) {
      if (!musica.ganho || !ctx) return;
      musica.ganho.gain.setTargetAtTime(sim ? VOLUME_MUSICA * 0.3 : VOLUME_MUSICA, ctx.currentTime, 0.15);
    },
    get tocandoMusica() { return Boolean(musica.fonte) && ctx?.state === "running"; },
    alternarEfeitos() {
      mudoEfeitos = !mudoEfeitos;
      salvarMudo("confia-mudo-efeitos", mudoEfeitos);
      return mudoEfeitos;
    },
    alternarMusica() {
      mudoMusica = !mudoMusica;
      if (mudoMusica) pararMusica();
      else tocarMusica();
      salvarMudo("confia-mudo-musica", mudoMusica);
      return mudoMusica;
    },
  };

  window.Confia.Som = Som;
})();
