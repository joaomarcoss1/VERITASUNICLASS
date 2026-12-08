"""Normaliza leis do normas.leg.br (JSON-LD estruturado ou HTML compilado da Câmara)
para o formato da Lei Seca Veritas.

Uso: python3 -I normalizar.py <dir_bruto> <dir_html> <dir_saida>
"""
import html as H
import json
import os
import re
import sys
from html.parser import HTMLParser

BRUTO, HTMLDIR, SAIDA = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(SAIDA, exist_ok=True)

META = {
    "constituicao-federal": ("Constituição Federal de 1988", "CF/88", "constitucional"),
    "lei-8112-servidores": ("Lei 8.112/1990 — Regime Jurídico dos Servidores", "Estatuto do Servidor", "administrativo"),
    "lei-14133-licitacoes": ("Lei 14.133/2021 — Licitações e Contratos", "Nova Lei de Licitações", "administrativo"),
    "lei-9784-processo-administrativo": ("Lei 9.784/1999 — Processo Administrativo Federal", "Processo Administrativo", "administrativo"),
    "lei-8429-improbidade": ("Lei 8.429/1992 — Improbidade Administrativa", "Improbidade", "administrativo"),
    "lei-12527-acesso-informacao": ("Lei 12.527/2011 — Acesso à Informação", "LAI", "administrativo"),
    "lei-13460-usuario-servico-publico": ("Lei 13.460/2017 — Usuário do Serviço Público", "Código do Usuário", "administrativo"),
    "lei-13709-lgpd": ("Lei 13.709/2018 — Proteção de Dados (LGPD)", "LGPD", "administrativo"),
    "codigo-penal": ("Código Penal (Decreto-Lei 2.848/1940)", "CP", "penal"),
    "codigo-processo-penal": ("Código de Processo Penal (Decreto-Lei 3.689/1941)", "CPP", "penal"),
    "lei-13869-abuso-autoridade": ("Lei 13.869/2019 — Abuso de Autoridade", "Abuso de Autoridade", "penal"),
    "lei-11343-drogas": ("Lei 11.343/2006 — Lei de Drogas", "Lei de Drogas", "penal"),
    "lei-8072-crimes-hediondos": ("Lei 8.072/1990 — Crimes Hediondos", "Hediondos", "penal"),
    "lei-9455-tortura": ("Lei 9.455/1997 — Crimes de Tortura", "Tortura", "penal"),
    "lei-12850-organizacoes-criminosas": ("Lei 12.850/2013 — Organizações Criminosas", "Organizações Criminosas", "penal"),
    "lei-10826-desarmamento": ("Lei 10.826/2003 — Estatuto do Desarmamento", "Desarmamento", "penal"),
    "lei-11340-maria-da-penha": ("Lei 11.340/2006 — Lei Maria da Penha", "Maria da Penha", "penal"),
    "lei-9099-juizados": ("Lei 9.099/1995 — Juizados Especiais", "Juizados Especiais", "penal"),
    "lei-7210-execucao-penal": ("Lei 7.210/1984 — Execução Penal", "LEP", "penal"),
    "lei-9503-transito": ("Lei 9.503/1997 — Código de Trânsito Brasileiro", "CTB", "especial"),
    "lei-8069-eca": ("Lei 8.069/1990 — Estatuto da Criança e do Adolescente", "ECA", "especial"),
    "lei-8078-consumidor": ("Lei 8.078/1990 — Código de Defesa do Consumidor", "CDC", "civil"),
    "lei-8213-beneficios-previdencia": ("Lei 8.213/1991 — Planos de Benefícios da Previdência", "Benefícios (INSS)", "previdenciario"),
    "lei-8212-custeio-previdencia": ("Lei 8.212/1991 — Custeio da Seguridade Social", "Custeio (INSS)", "previdenciario"),
    "codigo-tributario-nacional": ("Código Tributário Nacional (Lei 5.172/1966)", "CTN", "tributario"),
    "lei-10406-codigo-civil": ("Código Civil (Lei 10.406/2002)", "CC", "civil"),
    "lei-13105-codigo-processo-civil": ("Código de Processo Civil (Lei 13.105/2015)", "CPC", "civil"),
    "lindb": ("LINDB (Decreto-Lei 4.657/1942)", "LINDB", "civil"),
    "lei-11101-falencia": ("Lei 11.101/2005 — Recuperação Judicial e Falência", "Falência e Recuperação", "civil"),
    "lei-8906-estatuto-oab": ("Lei 8.906/1994 — Estatuto da Advocacia e da OAB", "Estatuto da OAB", "advocacia"),
    "clt": ("CLT — Consolidação das Leis do Trabalho (Decreto-Lei 5.452/1943)", "CLT", "trabalho"),
    "lei-8742-loas": ("Lei 8.742/1993 — Lei Orgânica da Assistência Social (LOAS)", "LOAS", "previdenciario"),
    "decreto-1171-etica-servidor": ("Decreto 1.171/1994 — Código de Ética do Servidor Público Federal", "Código de Ética do Servidor", "administrativo"),
    "emenda-103-reforma-previdencia": ("Emenda Constitucional 103/2019 — Reforma da Previdência", "EC 103/2019", "previdenciario"),
    "lei-12016-mandado-seguranca": ("Lei 12.016/2009 — Mandado de Segurança", "Lei do MS", "constitucional"),
    "lei-9868-adi-adc": ("Lei 9.868/1999 — ADI e ADC", "Lei da ADI/ADC", "constitucional"),
    "lei-9882-adpf": ("Lei 9.882/1999 — ADPF", "Lei da ADPF", "constitucional"),
    "lei-13300-mandado-injuncao": ("Lei 13.300/2016 — Mandado de Injunção", "Lei do MI", "constitucional"),
    "lei-4717-acao-popular": ("Lei 4.717/1965 — Ação Popular", "Ação Popular", "constitucional"),
    "lei-7347-acao-civil-publica": ("Lei 7.347/1985 — Ação Civil Pública", "Ação Civil Pública", "constitucional"),
    "lei-6830-execucao-fiscal": ("Lei 6.830/1980 — Execução Fiscal (LEF)", "LEF", "tributario"),
    "lc-214-reforma-tributaria": ("Lei Complementar 214/2025 — IBS, CBS e Imposto Seletivo", "LC 214 (Reforma Tributária)", "tributario"),
    "lei-7357-cheque": ("Lei 7.357/1985 — Lei do Cheque", "Lei do Cheque", "civil"),
    "lei-9605-crimes-ambientais": ("Lei 9.605/1998 — Crimes e Infrações Ambientais", "Crimes Ambientais", "ambiental"),
    "lei-6938-politica-meio-ambiente": ("Lei 6.938/1981 — Política Nacional do Meio Ambiente", "PNMA", "ambiental"),
}

NIVEL_TITULO = {"parte": 0, "livro": 1, "titulo": 2, "capitulo": 3, "secao": 4, "subsecao": 5}
RE_ROTULO_TITULO = re.compile(r"^(PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|Se[çc][ãa]o|Subse[çc][ãa]o|Parte|Livro)\b", re.U)
ESPACO = re.compile(r"\s+")


def limpar(t):
    t = re.sub(r"<[^>]+>", "", t or "")
    t = H.unescape(t).replace("\xa0", " ")
    return ESPACO.sub(" ", t).strip()


def tipo_titulo(rotulo):
    r = rotulo.lower()
    r = r.replace("í", "i").replace("ç", "c").replace("ã", "a")
    for k in ("subsecao", "secao", "capitulo", "titulo", "livro", "parte"):
        if r.startswith(k):
            return k
    return None


# --------------------------------------------------------------------------- JSON-LD
def lista(v):
    return v if isinstance(v, list) else [v] if isinstance(v, dict) else []


def tipos_de(w):
    a = w.get("additionalType")
    a = a if isinstance(a, list) else [a] if a else []
    return set(a) | set(str(w.get("legislationType") or "").replace(" ", "").split(","))


def nota_de(w):
    t = tipos_de(w)
    c = w.get("legislationConsolidates") or {}
    nome = c.get("name") or ""
    if not nome:
        m = re.search(r"acordao;([a-z]+):[\d-]+;(\d+)", c.get("@id") or "")
        nome = f"{m.group(1).upper()} {m.group(2)}" if m else ""
    nome = re.sub(r"\s*\(Seq\..*$", "", nome)
    nome = re.sub(r" de (\d\d)/(\d\d)/(\d{4})", r", de \1/\2/\3", nome)
    if not nome:
        return ""
    if "Court_Decision" in t:
        return f"Vide {nome} (STF)"
    if "Repeal" in t or "Suppression" in t:
        return f"Revogado por {nome}"
    if "Insertion" in t or "Reinsertion" in t or "Insertion_By_Moviment" in t:
        return f"Incluído por {nome}"
    if "Renumbering" in t:
        return f"Renumerado por {nome}"
    if "Applicability_Suppression" in t:
        return f"Vide {nome}"
    return f"Redação dada por {nome}"


def versao_atual(n):
    ws = [w for w in lista(n.get("workExample"))]
    if not ws:
        return None, None
    vig = [w for w in ws if w.get("legislationLegalForce") != "NotInForce"] or ws
    vig.sort(key=lambda w: w.get("legislationDate") or "")
    atual = vig[-1]
    com_texto = [w for w in vig if w.get("text")] or [w for w in ws if w.get("text")]
    texto = (com_texto[-1].get("text") if com_texto else "") or ""
    # Nota: a última alteração de texto relevante
    nota = ""
    for w in reversed(vig):
        if w.get("legislationConsolidates"):
            nota = nota_de(w)
            break
    return atual, (texto, nota)


def de_json(d):
    itens = []

    def walk(n):
        ident = n.get("legislationIdentifier", "")
        frag = ident.split("!")[-1] if "!" in ident else ""
        ultimo = frag.split("_")[-1].split(",")[0] if frag else ""
        atual, tn = versao_atual(n)
        filhos = lista(n.get("hasPart"))
        if frag in ("ementa", "preambulo", "fecho", "assinaturas") or ultimo in ("ementa", "preambulo", "fecho", "assinaturas"):
            return
        if atual is not None and frag:
            tipos = tipos_de(atual)
            if "Suppression_By_Moviment" in tipos:
                return  # dispositivo que mudou de lugar
            revogado = bool(tipos & {"Repeal", "Suppression"})
            rot = limpar(atual.get("name") or "")
            texto, nota = tn
            texto = limpar(texto)
            base = re.sub(r"\d.*", "", ultimo)
            if base in ("tit", "cap", "sec", "sub", "liv", "prt", "parte"):
                k = {"tit": "titulo", "cap": "capitulo", "sec": "secao", "sub": "subsecao", "liv": "livro", "prt": "parte", "parte": "parte"}[base]
                itens.append({"k": "h", "t": k, "r": rot, "x": texto})
            elif base == "art":
                # caput vem como filho "cpt"
                cpt = next((c for c in filhos if c.get("legislationIdentifier", "").split("!")[-1].split("_")[-1].split(",")[0] == "cpt"), None)
                ctexto, cnota = ("", "")
                if cpt is not None:
                    _, (ctexto, cnota) = versao_atual(cpt)
                    ctexto = limpar(ctexto)
                itens.append({"k": "a", "id": frag.split(",")[0], "r": rot, "x": ctexto, "o": cnota or nota, "v": revogado})
                for c in filhos:
                    if c is cpt:
                        for cc in lista(c.get("hasPart")):
                            walk(cc)
                    else:
                        walk(c)
                return
            elif base == "cpt":
                pass  # tratado no artigo
            elif rot or texto:
                nivel = {"par": 1, "inc": 2, "ali": 3, "ite": 4}.get(base, 2)
                itens.append({"k": "d", "n": nivel, "r": rot, "x": texto, "o": nota, "v": revogado})
        for c in filhos:
            walk(c)

    walk(d)
    return itens


# --------------------------------------------------------------------------- HTML
BLOCOS = ("p", "h1", "h2", "h3", "h4", "h5", "h6", "li")


class Paragrafos(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ps, self.atual, self.em_p, self.notas, self.em_a, self.riscado, self.spans = [], [], False, [], 0, 0, []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in BLOCOS:
            self.em_p, self.atual, self.notas = True, [], []
        elif tag == "a" and self.em_p:
            self.em_a += 1
            self.atual.append("\x01")
        elif tag in ("s", "strike", "del"):
            self.riscado += 1
        elif tag == "span":
            risca = "line-through" in (a.get("style") or "")
            self.spans.append(risca)
            if risca:
                self.riscado += 1
        elif tag == "br" and self.em_p:
            self.atual.append(" ")

    def handle_endtag(self, tag):
        if tag in BLOCOS and self.em_p:
            self.ps.append("".join(self.atual))
            self.em_p = False
        elif tag == "a" and self.em_a:
            self.em_a -= 1
            self.atual.append("\x02")
        elif tag in ("s", "strike", "del"):
            self.riscado = max(0, self.riscado - 1)
        elif tag == "span" and self.spans:
            if self.spans.pop():
                self.riscado = max(0, self.riscado - 1)

    def handle_data(self, data):
        if self.em_p and not self.riscado:
            self.atual.append(data)


RE_ART = re.compile(r"^Art\.\s*\d", re.U)
RE_NOTA = re.compile(r"\((?:[^()]|\([^()]*\))*?(?:reda[çc][ãa]o dada|acrescid|inclu[íi]d|revogad|vetad|vide\b|renumerad|suprimid|declarad|suspens|restabelecid|promulgad|mantid|retificad|alterad|vig[êe]ncia|transformad|revigorad)(?:[^()]|\([^()]*\))*\)", re.I | re.U)


def separar_nota(t):
    t = t.replace("\x01", "").replace("\x02", "").replace("\x03", "")
    t = limpar(t)
    notas = RE_NOTA.findall(t)
    corpo = RE_NOTA.sub("", t)
    corpo = ESPACO.sub(" ", corpo).strip()
    nota = "; ".join(n.strip("() ") for n in notas)
    return corpo, nota


def rotulo_dispositivo(t):
    m = re.match(r"^(Art\.\s*[\d.]+(?:º|°|o)?(?:-[A-Z]+)?\.?|§\s*[\d.]+(?:º|°)?(?:-[A-Z]+)?\.?|Par[áa]grafo [úu]nico\.?|[IVXLCDM]+(?:-[A-Z])?\s*[-–—]|[a-z](?:-[A-Z])?\)|\d+(?:-[A-Z])?\s*[-–—)]|Pena\s*[-–—])\s*", t)
    if not m:
        return "", t, 2
    r = m.group(1).strip()
    if r.startswith("Art"):
        n = 0
    elif r.startswith("§") or r.lower().startswith("par"):
        n = 1
    elif re.match(r"^[IVXLCDM]", r):
        n = 2
    elif re.match(r"^[a-z]\)", r):
        n = 3
    elif r.startswith("Pena"):
        n = 2
    else:
        n = 4
    return r, t[m.end():], n


# Onde começa o texto que interessa (pula o decreto de aprovação) e leis cujos
# itens principais são incisos romanos (anexo do Código de Ética do servidor).
INICIO = {"clt": "CONSOLIDAÇÃO DAS LEIS DO TRABALHO", "decreto-1171-etica-servidor": "ANEXO"}
ROMANOS_COMO_ARTIGO = {"decreto-1171-etica-servidor"}


def de_html(s, slug=""):
    p = Paragrafos()
    p.feed(s)
    linhas = [x for x in (l for l in p.ps)]
    itens, iniciou = [], False
    ultimo_art = 0
    i = 0
    while i < len(linhas):
        bruto = linhas[i]
        texto, nota = separar_nota(bruto)
        i += 1
        if not texto and not nota:
            continue
        if slug in INICIO and INICIO[slug] is not None:
            if texto.strip().upper() == INICIO[slug]:
                INICIO[slug] = None
                iniciou = True
            continue
        if slug in ROMANOS_COMO_ARTIGO:
            mr = re.match(r"^([IVXL]+)\s*[-–—]\s*(.*)$", texto)
            if mr and not re.match(r"^[IVXL]+\s*[-–—]\s*$", texto):
                itens.append({"k": "a", "id": "item-" + mr.group(1).lower(), "r": mr.group(1) + " –", "x": mr.group(2).strip(), "o": nota, "v": False})
                continue
        if not iniciou:
            if RE_ART.match(texto) or RE_ROTULO_TITULO.match(texto):
                iniciou = True
            else:
                continue
        if (re.match(r"^Bras[íi]lia,? ", texto) or re.match(r"^Rio de Janeiro,? ", texto)) and slug not in INICIO:
            break
        if RE_ROTULO_TITULO.match(texto) and len(texto) < 160 and not RE_ART.match(texto):
            k = tipo_titulo(texto)
            rot, nome = texto, ""
            # nome do título/capítulo na mesma linha ("CAPÍTULO I DAS ...") ou na seguinte
            m = re.match(r"^((?:PARTE|LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|Se[çc][ãa]o|Subse[çc][ãa]o|Parte|Livro)\s+(?:[IVXLCDM]+|[ÚU]NIC[OA]|GERAL|ESPECIAL|Geral|Especial|[\d]+)(?:-[A-Z])?)\s*[-–—.]?\s*(.*)$", texto)
            if m:
                rot, nome = m.group(1), m.group(2)
            if not nome and i < len(linhas):
                prox, pnota = separar_nota(linhas[i])
                if prox and not RE_ART.match(prox) and not RE_ROTULO_TITULO.match(prox) and len(prox) < 220:
                    nome, i = prox, i + 1
                    nota = nota or pnota
            itens.append({"k": "h", "t": k, "r": rot, "x": nome, "o": nota})
            continue
        rot, corpo, nivel = rotulo_dispositivo(texto)
        revog = bool(re.match(r"^\(?\s*(revogad|vetad|suprimid)", corpo.strip(), re.I)) or (not corpo.strip() and bool(re.search(r"revogad|vetad|suprimid", nota, re.I)))
        if nivel == 0:
            m_num = re.search(r"\d[\d.]*", rot)
            num = int(m_num.group().replace(".", "")) if m_num else 0
            if itens and ultimo_art and (num < ultimo_art or num > ultimo_art + 40):
                # artigo de outra lei citado entre aspas (alteração)
                itens.append({"k": "d", "n": 1, "r": rot, "x": corpo.strip(), "o": nota, "c": True})
                continue
            ultimo_art = num
            ident = "art" + re.sub(r"[^\dA-Za-z-]", "", rot.replace("Art", "")).lower().rstrip(".")
            itens.append({"k": "a", "id": ident, "r": rot, "x": corpo.strip(), "o": nota, "v": revog})
        elif itens:
            if not rot and itens[-1]["k"] in ("a", "d") and not itens[-1].get("o") and corpo and corpo[0].islower():
                itens[-1]["x"] = (itens[-1]["x"] + " " + corpo).strip()
                continue
            if not rot and corpo and len(corpo) < 100 and not re.search(r"[.;:,]$", corpo):
                itens.append({"k": "e", "x": corpo})  # epígrafe ("Homicídio simples")
                continue
            itens.append({"k": "d", "n": nivel if rot else 2, "r": rot, "x": corpo.strip(), "o": nota, "v": revog})
    return itens


# --------------------------------------------------------------------------- partes
def dividir(itens):
    titulos = [it for it in itens if it["k"] == "h"]
    niveis = [t["t"] for t in titulos]
    corte = None
    for cand in ("titulo", "capitulo", "livro", "parte"):
        if niveis.count(cand) >= 2:
            corte = cand
            break
    partes, atual, contexto = [], None, {}
    superiores = [k for k, v in NIVEL_TITULO.items() if corte and v < NIVEL_TITULO[corte]]
    for it in itens:
        if it["k"] == "h" and it["t"] in superiores:
            contexto[it["t"]] = f'{it["r"]} — {it["x"]}'.strip(" —")
            for k in list(contexto):
                if NIVEL_TITULO[k] > NIVEL_TITULO[it["t"]]:
                    del contexto[k]
            continue
        if corte and it["k"] == "h" and it["t"] == corte:
            atual = {"titulo": f'{it["r"]} — {it["x"]}'.strip(" —"), "contexto": " › ".join(contexto[k] for k in sorted(contexto, key=NIVEL_TITULO.get)), "itens": []}
            partes.append(atual)
            continue
        if atual is None:
            atual = {"titulo": "Disposições iniciais" if corte else "Texto integral", "contexto": "", "itens": []}
            partes.append(atual)
        atual["itens"].append(it)
    partes = [p for p in partes if any(x["k"] == "a" for x in p["itens"])]
    # partes muito grandes (sem divisão) viram blocos de 60 artigos
    final = []
    for p in partes:
        arts = [k for k, x in enumerate(p["itens"]) if x["k"] == "a"]
        if len(arts) <= 90:
            final.append(p)
            continue
        cortes = arts[::60]
        for j, ini in enumerate(cortes):
            fim = cortes[j + 1] if j + 1 < len(cortes) else len(p["itens"])
            bloco = p["itens"][ini if j else 0:fim]
            a0 = next(x["r"] for x in bloco if x["k"] == "a")
            a1 = [x["r"] for x in bloco if x["k"] == "a"][-1]
            final.append({"titulo": p["titulo"] if len(cortes) == 1 else f'{p["titulo"]} ({a0.rstrip(".")} a {a1.rstrip(".")})', "contexto": p["contexto"], "itens": bloco})
    for p in final:
        for x in p["itens"]:
            for k in [k for k, v in x.items() if v in ("", False, None)]:
                del x[k]
    return final


indice = []
for slug, (titulo, apelido, grupo) in META.items():
    bj = json.load(open(os.path.join(BRUTO, slug + ".json")))
    hp = os.path.join(HTMLDIR, slug + ".html")
    if "hasPart" in bj:
        itens, origem = de_json(bj), "estruturada"
    elif os.path.exists(hp):
        itens, origem = de_html(open(hp, encoding="utf-8", errors="replace").read(), slug), "compilada"
    else:
        print("SEM TEXTO", slug)
        continue
    partes = dividir(itens)
    arts = sum(1 for p in partes for x in p["itens"] if x["k"] == "a")
    ementa = limpar(bj.get("abstract") or "")
    if not ementa:
        for n in lista(bj.get("hasPart")):
            for c in lista(n.get("hasPart")):
                if c.get("legislationIdentifier", "").endswith("!ementa"):
                    _, (t, _) = versao_atual(c)
                    ementa = limpar(t)
    lei = {
        "slug": slug, "titulo": titulo, "apelido": apelido, "grupo": grupo,
        "nome": bj.get("headline") or bj.get("name"), "ementa": ementa,
        "urn": bj.get("legislationIdentifier"),
        "atualizadoEm": bj.get("dateModified") or bj.get("sdDatePublished"),
        "origem": origem, "artigos": arts,
        "partes": partes,
    }
    json.dump(lei, open(os.path.join(SAIDA, slug + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
    indice.append({k: lei[k] for k in ("slug", "titulo", "apelido", "grupo", "nome", "ementa", "urn", "atualizadoEm", "origem", "artigos")} | {"partes": [{"titulo": p["titulo"], "contexto": p["contexto"], "artigos": sum(1 for x in p["itens"] if x["k"] == "a")} for p in partes]})
    print(f"{slug:40} {origem:12} artigos={arts:5} partes={len(partes):3} kb={os.path.getsize(os.path.join(SAIDA, slug + '.json')) // 1024}")
json.dump(indice, open(os.path.join(SAIDA, "indice.json"), "w"), ensure_ascii=False, separators=(",", ":"))
