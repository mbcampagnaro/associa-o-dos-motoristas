#!/usr/bin/env python3
"""Coloca o site novo no endereço principal, no lugar do site antigo.

Uso (na raiz do repositório):  python3 tools/novo/promover.py

1. Gera as páginas na raiz (build.py --raiz), sem noindex.
2. Copia novo/css e novo/js para /css e /js, e o convite da festa (.ics).
3. Troca as páginas antigas por redirecionamentos para as novas, para que
   links já compartilhados continuem funcionando.
4. Remove os arquivos do site antigo que não são mais usados.
"""
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
NOVO = REPO / "novo"

REDIRECIONAR = {
    "programacao.html": "festa-2027.html",
    "galeria.html": "festas-anteriores.html",
    "soberanas.html": "festas-anteriores.html#soberanas",
    "estrutura.html": "espacos.html",
    "associe-se.html": "seja-socio.html",
    "busca-fotos.html": "festas-anteriores.html",
}

REMOVER = [
    "demo-integracao.html",
    "components/header.html", "components/footer.html", "components/whatsapp-float.html",
    "js/components-loader.js", "js/menu-toggle.js",
    "css/style.css",
]

MODELO = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="robots" content="noindex" />
  <meta http-equiv="refresh" content="0; url={dest}" />
  <link rel="canonical" href="https://www.associacaodosmotoristas.com.br/{dest_sem_ancora}" />
  <title>AMV – Associação dos Motoristas de Vacaria</title>
  <script>location.replace('{dest}');</script>
</head>
<body>
  <p>Esta página mudou de endereço. <a href="{dest}">Continuar</a>.</p>
</body>
</html>
"""


def copiar_pasta(origem, destino):
    for f in origem.rglob("*"):
        if f.is_file():
            alvo = destino / f.relative_to(origem)
            alvo.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, alvo)


def main():
    subprocess.run([sys.executable, str(REPO / "tools/novo/build.py"), "--raiz"], check=True)
    copiar_pasta(NOVO / "css", REPO / "css")
    copiar_pasta(NOVO / "js", REPO / "js")
    if (NOVO / "festa-2027.ics").exists():
        shutil.copy2(NOVO / "festa-2027.ics", REPO / "festa-2027.ics")
    for antigo, dest in REDIRECIONAR.items():
        (REPO / antigo).write_text(MODELO.format(dest=dest, dest_sem_ancora=dest.split("#")[0]), encoding="utf-8")
    for r in REMOVER:
        p = REPO / r
        if p.exists():
            p.unlink()
    comp = REPO / "components"
    if comp.exists() and not any(comp.iterdir()):
        comp.rmdir()
    site = "https://www.associacaodosmotoristas.com.br/"
    paginas = ["", "festa-2027.html", "espacos.html", "seja-socio.html", "festas-anteriores.html", "area-do-socio.html"]
    urls = "\n".join(f"  <url><loc>{site}{p}</loc></url>" for p in paginas)
    (REPO / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n',
        encoding="utf-8")
    (REPO / "robots.txt").write_text(
        f"User-agent: *\nDisallow: /novo/\nDisallow: /tools/\nDisallow: /node_modules/\n\nSitemap: {site}sitemap.xml\n",
        encoding="utf-8")
    print("site novo na raiz; redirecionamentos:", ", ".join(REDIRECIONAR))


if __name__ == "__main__":
    main()
