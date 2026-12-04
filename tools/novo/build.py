#!/usr/bin/env python3
"""Monta o site novo da AMV a partir de partes comuns + corpo de cada página.

Uso:
    python3 tools/novo/build.py            # gera em novo/ (endereço de teste, noindex)
    python3 tools/novo/build.py --raiz     # gera na raiz do site (quando o novo virar o oficial)

Cada página em tools/novo/paginas/<nome>.html começa com um bloco de metadados:

    <!--
    titulo: Nossos espaços – AMV
    descricao: Salões da AMV para o seu evento em Vacaria.
    atual: espacos            (inicio | festa | espacos | socio | festas | contato | area)
    -->
    ...corpo da página (conteúdo entre o cabeçalho e o rodapé)...

O cabeçalho, o rodapé e o botão do WhatsApp vêm de tools/novo/partes/.
"""
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPO = AQUI.parent.parent
PARTES = AQUI / "partes"
PAGINAS = AQUI / "paginas"
SITE = "https://www.associacaodosmotoristas.com.br"

RAIZ = "--raiz" in sys.argv
SAIDA = REPO if RAIZ else REPO / "novo"
PREFIXO_URL = "/" if RAIZ else "/novo/"

NAV = ["inicio", "festa", "espacos", "socio", "festas", "contato", "area"]


def ler(p):
    return p.read_text(encoding="utf-8")


def meta_da_pagina(src):
    m = re.match(r"\s*<!--(.*?)-->", src, re.S)
    if not m:
        raise SystemExit("página sem bloco de metadados")
    meta = {}
    for linha in m.group(1).strip().splitlines():
        if ":" in linha:
            k, v = linha.split(":", 1)
            meta[k.strip()] = v.split("  (")[0].strip()
    return meta, src[m.end():].strip("\n")


def marcar_atual(html, atual):
    # data-nav="x" -> aria-current="page" no item da página atual
    for chave in NAV:
        alvo = f'data-nav="{chave}"'
        if chave == atual:
            html = html.replace(alvo, alvo + ' aria-current="page"')
    return html


def montar(nome):
    src = ler(PAGINAS / f"{nome}.html")
    meta, corpo = meta_da_pagina(src)
    arquivo = "index.html" if nome == "index" else f"{nome}.html"
    url = SITE + PREFIXO_URL + ("" if nome == "index" else arquivo)
    head = ler(PARTES / "head.html")
    robots = "" if RAIZ else '<meta name="robots" content="noindex, nofollow">\n  '
    head = (head.replace("{{TITULO}}", meta.get("titulo", "AMV"))
                .replace("{{DESCRICAO}}", meta.get("descricao", ""))
                .replace("{{URL}}", url)
                .replace("{{ROBOTS}}", robots)
                .replace("{{IMAGEM}}", meta.get("imagem", SITE + "/img/cartaz-27-festa-2027-1200.jpg?v=2")))
    extra_head = meta.get("head_extra", "")
    if extra_head:
        head = head.replace("</head>", f"  {extra_head}\n</head>")
    cab = marcar_atual(ler(PARTES / "cabecalho.html"), meta.get("atual", ""))
    rod = ler(PARTES / "rodape.html")
    whats = "" if meta.get("sem_whats") == "sim" else ler(PARTES / "whatsapp.html")
    corpo_classe = meta.get("corpo_classe", "")
    html = (head
            + f'<body class="{corpo_classe}">\n'
            + cab + "\n<main id=\"conteudo\" tabindex=\"-1\">\n" + corpo + "\n</main>\n"
            + rod + "\n" + whats
            + '<script src="js/site.js" defer></script>\n</body>\n</html>\n')
    (SAIDA / arquivo).write_text(html, encoding="utf-8")
    return arquivo


def main():
    SAIDA.mkdir(exist_ok=True)
    feitos = [montar(p.stem) for p in sorted(PAGINAS.glob("*.html"))]
    print(f"{len(feitos)} páginas em {SAIDA.relative_to(REPO) if SAIDA != REPO else '/'}: {', '.join(feitos)}")


if __name__ == "__main__":
    main()
