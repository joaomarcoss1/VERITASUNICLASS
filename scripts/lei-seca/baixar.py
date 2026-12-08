import json, sys, os, time, urllib.request, urllib.parse
out = sys.argv[1]
LEIS = [
 ("constituicao-federal", "urn:lex:br:federal:constituicao:1988-10-05;1988"),
 ("lei-8112-servidores", "urn:lex:br:federal:lei:1990-12-11;8112"),
 ("lei-14133-licitacoes", "urn:lex:br:federal:lei:2021-04-01;14133"),
 ("lei-9784-processo-administrativo", "urn:lex:br:federal:lei:1999-01-29;9784"),
 ("lei-8429-improbidade", "urn:lex:br:federal:lei:1992-06-02;8429"),
 ("lei-12527-acesso-informacao", "urn:lex:br:federal:lei:2011-11-18;12527"),
 ("lei-13709-lgpd", "urn:lex:br:federal:lei:2018-08-14;13709"),
 ("codigo-penal", "urn:lex:br:federal:decreto.lei:1940-12-07;2848"),
 ("codigo-processo-penal", "urn:lex:br:federal:decreto.lei:1941-10-03;3689"),
 ("lei-13869-abuso-autoridade", "urn:lex:br:federal:lei:2019-09-05;13869"),
 ("lei-11343-drogas", "urn:lex:br:federal:lei:2006-08-23;11343"),
 ("lei-8072-crimes-hediondos", "urn:lex:br:federal:lei:1990-07-25;8072"),
 ("lei-9455-tortura", "urn:lex:br:federal:lei:1997-04-07;9455"),
 ("lei-12850-organizacoes-criminosas", "urn:lex:br:federal:lei:2013-08-02;12850"),
 ("lei-10826-desarmamento", "urn:lex:br:federal:lei:2003-12-22;10826"),
 ("lei-11340-maria-da-penha", "urn:lex:br:federal:lei:2006-08-07;11340"),
 ("lei-9099-juizados", "urn:lex:br:federal:lei:1995-09-26;9099"),
 ("lei-7210-execucao-penal", "urn:lex:br:federal:lei:1984-07-11;7210"),
 ("lei-9503-transito", "urn:lex:br:federal:lei:1997-09-23;9503"),
 ("lei-8069-eca", "urn:lex:br:federal:lei:1990-07-13;8069"),
 ("lei-8078-consumidor", "urn:lex:br:federal:lei:1990-09-11;8078"),
 ("lei-8213-beneficios-previdencia", "urn:lex:br:federal:lei:1991-07-24;8213"),
 ("lei-8212-custeio-previdencia", "urn:lex:br:federal:lei:1991-07-24;8212"),
 ("codigo-tributario-nacional", "urn:lex:br:federal:lei:1966-10-25;5172"),
 ("lei-13460-usuario-servico-publico", "urn:lex:br:federal:lei:2017-06-26;13460"),
 ("lei-10406-codigo-civil", "urn:lex:br:federal:lei:2002-01-10;10406"),
 ("lei-13105-codigo-processo-civil", "urn:lex:br:federal:lei:2015-03-16;13105"),
 # Leis sem estrutura no portal usam o HTML "Compilação Monovigente" (contentUrl em /api/public/binario/)
 ("emenda-103-reforma-previdencia", "urn:lex:br:federal:emenda.constitucional:2019-11-12;103"),
 ("lei-12016-mandado-seguranca", "urn:lex:br:federal:lei:2009-08-07;12016"),
 ("lei-6830-execucao-fiscal", "urn:lex:br:federal:lei:1980-09-22;6830"),
 ("lei-7357-cheque", "urn:lex:br:federal:lei:1985-09-02;7357"),
 ("lei-9868-adi-adc", "urn:lex:br:federal:lei:1999-11-10;9868"),
 ("lei-9882-adpf", "urn:lex:br:federal:lei:1999-12-03;9882"),
 ("lei-4717-acao-popular", "urn:lex:br:federal:lei:1965-06-29;4717"),
 ("lei-13300-mandado-injuncao", "urn:lex:br:federal:lei:2016-06-23;13300"),
 ("lei-7347-acao-civil-publica", "urn:lex:br:federal:lei:1985-07-24;7347"),
 ("lc-214-reforma-tributaria", "urn:lex:br:federal:lei.complementar:2025-01-16;214"),
 ("lei-9605-crimes-ambientais", "urn:lex:br:federal:lei:1998-02-12;9605"),
 ("lei-6938-politica-meio-ambiente", "urn:lex:br:federal:lei:1981-08-31;6938"),
]
for slug, urn in LEIS:
    dst = os.path.join(out, slug + ".json")
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: print("ok(cache)", slug); continue
    url = "https://normas.leg.br/api/public/normas?" + urllib.parse.urlencode({"urn": urn, "tipo_documento": "maior-detalhe"})
    for t in range(3):
        try:
            with urllib.request.urlopen(url, timeout=180) as r: data = r.read()
            json.loads(data); open(dst, "wb").write(data); print("ok", slug, len(data)); break
        except Exception as e:
            print("erro", slug, t, e); time.sleep(3)
    sys.stdout.flush()
