"""Gera a narração do Confia? com o Piper TTS (voz pt_BR-faber-medium).

Lê os textos direto do código das fases (js/fases/*.js), gera um MP3 por texto em
assets/audio/narracao/ e escreve o manifest.json que o narrador do jogo usa pra achar o
áudio de cada texto. Só gera o que mudou: textos iguais reaproveitam o MP3 que já existe.

Como rodar: veja tools/narracao/LEIAME.md.
"""

import argparse
import hashlib
import json
import re
import sys
import time
import unicodedata
import wave
from io import BytesIO
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
FASES = RAIZ / "js" / "fases"
SAIDA = RAIZ / "assets" / "audio" / "narracao"
VOZ_PADRAO = Path(__file__).resolve().parent / "vozes" / "pt_BR-faber-medium.onnx"

# Troca só na fala, não no texto da tela: (expressão, como falar). Palavra inteira, respeitando maiúsculas.
# A primeira entrada também está em js/narrador.js, pra voz do navegador falar igual.
PRONUNCIA = [
    (r"FaceCookie", "Feice cúqui"),
    (r"Gamer_Pro_17", "Guêimer Pro dezessete"),
    (r"[Kk]{3,}", "kákáká"),
    (r"dps", "depois"),
    (r"q", "que"),
    (r"iPhone", "aifône"),
]

# Textos que o narrador fala e que não estão nas fases.
EXTRAS = [
    "Narração ligada.",
    "Narração desligada.",
    "Opções:",
    "Dica:",
    "Biscoitinho diz:",
]

# Emojis, setas e marcadores não são falados. A mesma regra está em js/narrador.js (normalizar):
# se mudar aqui, mude lá também, senão o jogo não acha o áudio.
REMOVER = set("→←•✔✓·") | {"\ufe0f", "\u200d"}


def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFC", texto)
    texto = "".join(" " if (unicodedata.category(c) == "So" or c in REMOVER) else c for c in texto)
    return re.sub(r"\s+", " ", texto).strip()


def aplicar_pronuncia(texto: str) -> str:
    for escrito, falado in PRONUNCIA:
        texto = re.sub(rf"(?<!\w){escrito}(?!\w)", falado, texto)
    # Nomes de usuário (lucas_oliveira): o sublinhado vira pausa curta.
    return texto.replace("_", " ")


# ---- Extração dos textos ----

LITERAL = re.compile(r'"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`')
ASPAS = re.compile(r'"((?:[^"\\\n]|\\.)*)"')
TAG = re.compile(r"<[^>]*>")
# Negrito e afins não quebram a frase: "<b>Gamer_Pro_17</b> quer ser seu amigo" é uma fala só.
TAG_EM_LINHA = re.compile(r"</?(?:b|strong|em|i|mark)>")
CHAVES = re.compile(r"\{[^{}]*\}")
VARIAVEL = "\x00"


def parece_texto(s: str, de_html: bool = False) -> bool:
    """Separa o que é texto pro jogador de nomes de classe, ações, emoções e caminhos."""
    if len(s) < 2 or not re.search(r"[A-Za-zÀ-ÿ]", s):
        return False
    if re.search(r"[{}=;]|\$\{|https?:|\.(js|png|mp3|css)\b|^[#.]|prefers-", s):  # prefers-: media query
        return False
    if re.fullmatch(r"(?:(?:checked|disabled|selected|hidden|readonly) ?)+", s):  # atributos HTML
        return False
    if " " not in s:
        # Uma palavra só: rótulo de botão ou título ("Jogar", "ACEITAR"), nome de usuário (lucas_oliveira)
        # ou texto solto entre tags HTML ("ontem").
        return bool(
            re.fullmatch(r"[A-ZÀ-Ý][a-zà-ÿ]+[!?.]?|[A-ZÀ-Ý]{2,}[!?.]?|[a-z]+[._][a-z]+", s)
            or (de_html and re.fullmatch(r"[a-zà-ÿ]{3,}[!?.:]?", s))
        )
    return True


def textos_do_literal(bruto: str) -> list[str]:
    achados = []
    if "${" in bruto:
        # Strings dentro das partes que mudam: C.Dica("...") dentro de um `...${}...`.
        # Valores de atributo HTML (class="...") ficam de fora.
        for m in ASPAS.finditer(bruto):
            if bruto[m.start() - 1 : m.start()] != "=":
                achados += textos_do_literal(m.group(1))
        # As partes que mudam (nome do usuário, contagens) viram um marcador: o pedaço que tem
        # marcador não é gravado e o jogo usa a voz do navegador nele.
        anterior = None
        while anterior != bruto:
            anterior, bruto = bruto, CHAVES.sub(VARIAVEL, bruto)
    de_html = "<" in bruto
    partes = TAG.split(TAG_EM_LINHA.sub("", bruto)) if de_html else [bruto]
    for parte in partes:
        if VARIAVEL in parte:
            continue
        texto = normalizar(parte)
        if parece_texto(texto, de_html):
            achados.append(texto)
    return achados


def textos_do_arquivo(caminho: Path) -> list[str]:
    # Mensagens de teste do console e comentários não são pro jogador.
    codigo = "\n".join(l for l in caminho.read_text(encoding="utf-8").splitlines()
                       if "console." not in l and not l.lstrip().startswith("//"))
    achados = []
    for m in LITERAL.finditer(codigo):
        bruto = m.group(1) if m.group(1) is not None else m.group(2)
        # Aspas escapadas no código (\") são aspas normais no texto.
        achados += textos_do_literal(re.sub(r"\\([\"'`\\])", r"\1", bruto))
    return achados


def coletar() -> list[str]:
    vistos, ordem = set(), []
    # As fases e os componentes (onde ficam textos padrão, como "Ligada" e "Desligada").
    arquivos = sorted(FASES.glob("*.js")) + [RAIZ / "js" / "components.js"]
    for texto in EXTRAS + [t for a in arquivos for t in textos_do_arquivo(a)]:
        texto = normalizar(texto)
        if texto and texto not in vistos:
            vistos.add(texto)
            ordem.append(texto)
    return ordem


# ---- Geração dos áudios ----

def nome_do_arquivo(texto: str) -> str:
    # O hash inclui a fala com a pronúncia: mudar o dicionário refaz só os textos afetados.
    chave = json.dumps([VOZ_PADRAO.stem, aplicar_pronuncia(texto)], ensure_ascii=False)
    return hashlib.sha1(chave.encode("utf-8")).hexdigest()[:12] + ".mp3"


def gerar(voz_path: Path, so_listar: bool) -> None:
    textos = coletar()
    print(f"{len(textos)} textos encontrados em js/fases e js/components.js")
    if so_listar:
        for t in textos:
            print(" -", t)
        return

    import numpy as np  # noqa: E402  (só precisa ao gerar)
    import soundfile as sf
    from piper import PiperVoice

    if not voz_path.exists():
        sys.exit(f"Voz não encontrada: {voz_path}\nBaixe com: python -m piper.download_voices --download-dir tools/narracao/vozes pt_BR-faber-medium")

    SAIDA.mkdir(parents=True, exist_ok=True)
    voz = PiperVoice.load(str(voz_path))
    manifest, novos, inicio = {}, 0, time.perf_counter()
    for texto in textos:
        arquivo = nome_do_arquivo(texto)
        manifest[texto] = arquivo
        destino = SAIDA / arquivo
        if destino.exists():
            continue
        buffer = BytesIO()
        with wave.open(buffer, "wb") as w:
            voz.synthesize_wav(aplicar_pronuncia(texto), w)
        buffer.seek(0)
        with wave.open(buffer, "rb") as r:
            taxa = r.getframerate()
            amostras = np.frombuffer(r.readframes(r.getnframes()), dtype=np.int16)
        sf.write(destino, amostras, taxa, format="MP3", subtype="MPEG_LAYER_III", compression_level=0.6)
        novos += 1

    # Apaga os áudios de textos que saíram do jogo.
    usados = set(manifest.values())
    removidos = [a for a in SAIDA.glob("*.mp3") if a.name not in usados]
    for a in removidos:
        a.unlink()

    (SAIDA / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    tamanho = sum(a.stat().st_size for a in SAIDA.glob("*.mp3")) / 1e6
    print(f"{novos} áudios gerados, {len(textos) - novos} reaproveitados, {len(removidos)} removidos "
          f"em {time.perf_counter() - inicio:.1f}s. Total: {tamanho:.1f} MB em {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    args.add_argument("--voz", type=Path, default=VOZ_PADRAO, help="arquivo .onnx da voz do Piper")
    args.add_argument("--listar", action="store_true", help="só lista os textos encontrados, sem gerar áudio")
    a = args.parse_args()
    gerar(a.voz, a.listar)
