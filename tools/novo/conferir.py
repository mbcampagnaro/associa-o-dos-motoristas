#!/usr/bin/env python3
"""Conferência rápida das páginas geradas do site novo.

Uso: python3 tools/novo/conferir.py [pasta]   (padrão: novo/)
Checa links internos quebrados, ids duplicados, um h1 por página, img sem alt,
campos sem rótulo e palavras proibidas pelas decisões da diretoria.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PASTA = REPO / (sys.argv[1] if len(sys.argv) > 1 else "novo")
PROIBIDO = [r"\[A DEFINIR", r"(?i)exemplo ilustrativo", r"(?i)(?<![a-z])reserv", r"1\.800", r"(?i)anuidade",
            r"(?i)di[áa]ria", r"(?i)datas livres", r"(?i)\bplaca\b(?! verde)", r"20,83", r"R\$\s*240", r"R\$\s*250"]


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.hrefs, self.srcs, self.h1, self.erros = [], [], [], 0, []
        self.labels_for, self.campos = set(), []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "a" and "href" in a:
            self.hrefs.append(a["href"])
        for k in ("src", "srcset"):
            if k in a and tag in ("img", "source", "script"):
                self.srcs.extend(x.strip().split(" ")[0] for x in a[k].split(","))
        if tag == "link" and a.get("rel") in ("stylesheet", "icon", "apple-touch-icon"):
            self.srcs.append(a.get("href", ""))
        if tag == "h1":
            self.h1 += 1
        if tag == "img" and "alt" not in a:
            self.erros.append(f"img sem alt: {a.get('src')}")
        if tag == "label" and "for" in a:
            self.labels_for.add(a["for"])
        if tag in ("input", "select", "textarea") and a.get("type") not in ("hidden", "submit", "button"):
            self.campos.append(a)


def existe(base, url):
    url = url.split("#")[0].split("?")[0]
    if not url or url.startswith(("http", "mailto:", "tel:", "data:", "javascript:")):
        return True
    alvo = (REPO / url.lstrip("/")) if url.startswith("/") else (base / url)
    return alvo.exists()


def main():
    ruim = False
    for f in sorted(PASTA.glob("*.html")):
        src = f.read_text(encoding="utf-8")
        p = P(); p.feed(src)
        erros = list(p.erros)
        if p.h1 != 1:
            erros.append(f"{p.h1} h1")
        dup = {i for i in p.ids if p.ids.count(i) > 1}
        if dup:
            erros.append(f"ids duplicados: {sorted(dup)}")
        for h in p.hrefs:
            if h.startswith("#") and len(h) > 1 and h[1:] not in p.ids:
                erros.append(f"âncora inexistente: {h}")
            elif not existe(f.parent, h):
                erros.append(f"link quebrado: {h}")
        for s in p.srcs:
            if s and not existe(f.parent, s):
                erros.append(f"arquivo inexistente: {s}")
        for c in p.campos:
            if c.get("id") not in p.labels_for and "aria-label" not in c and c.get("type") not in ("checkbox", "radio"):
                erros.append(f"campo sem label: {c.get('name') or c.get('id')}")
        texto = re.sub(r"<script.*?</script>|<style.*?</style>", "", src, flags=re.S)
        attrs = " ".join(re.findall(r'(?:alt|aria-label|title|content|placeholder)="([^"]*)"', texto))
        texto = re.sub(r"<[^>]+>", " ", texto) + " " + attrs
        for pat in PROIBIDO:
            m = re.search(pat, texto)
            if m:
                erros.append(f"proibido '{m.group(0)}': …{texto[max(0, m.start()-50):m.end()+30]!r}…")
        print(("[OK] " if not erros else "[ERRO] ") + f.name)
        for e in erros:
            print("   -", e)
        ruim = ruim or bool(erros)
    sys.exit(1 if ruim else 0)


if __name__ == "__main__":
    main()
