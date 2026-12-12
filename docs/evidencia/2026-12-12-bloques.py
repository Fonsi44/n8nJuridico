"""Artículo esperado entre los bloques previos al verificador (solo se informa; no decide nada). 2026-12-12.

Uso: python3 -I docs/evidencia/2026-12-12-bloques.py <informe.json> [...]
Orden real: se probó una vez sobre la réplica r1 de la etapa base antes de comitearlo (cifra vista: artículo esperado en
33 de 80) y no se cambió después; no se había ejecutado sobre r2, r3 ni ningún informe de T44. Casa el bloque, no la
versión vigente (ignora `version_fecha_vigencia`). Respondibles y denominador: los de
docs/evidencia/2026-12-12-alcance.py (la batería sellada, no el informe). Un caso cuenta si alguno de sus artículos
esperados está en `bloquesPrevios` (`<norma>#<bloque>`). Los ids de bloque del BOE no siempre son `a<n>` (en la
LOPDGDD el artículo 12 es `a1-4`), así que la tabla de abajo casa cada (norma, artículo) esperado con su bloque por el
título, como `coincideArticulo` del juez; se sacó de la copia sincronizada el 2026-12-12 a las 06:48 UTC: 51 de 51 pares
con un único bloque. Falla si el informe repite un caso, trae uno ajeno o no trae `bloquesPrevios`.
"""
import json, sys

BLOQUE = {
    "BOE-A-1994-26003|11": "a11",
    "BOE-A-1994-26003|17": "a17",
    "BOE-A-1994-26003|21": "a21",
    "BOE-A-1994-26003|23": "a23",
    "BOE-A-1994-26003|25": "a25",
    "BOE-A-1994-26003|36": "a36",
    "BOE-A-1994-26003|38": "a38",
    "BOE-A-1994-26003|6": "a6",
    "BOE-A-2000-323|455": "a455",
    "BOE-A-2000-323|517": "a517",
    "BOE-A-2003-23186|104": "a104",
    "BOE-A-2003-23186|27": "a27",
    "BOE-A-2003-23186|58": "a58",
    "BOE-A-2003-23186|65": "a65",
    "BOE-A-2003-23186|66": "a66",
    "BOE-A-2003-23186|67": "a67",
    "BOE-A-2010-10544|164": "a164",
    "BOE-A-2010-10544|196": "a196",
    "BOE-A-2010-10544|217": "a217",
    "BOE-A-2010-10544|253": "a253",
    "BOE-A-2010-10544|279": "a279",
    "BOE-A-2010-10544|4": "a4",
    "BOE-A-2015-10565|123": "a123",
    "BOE-A-2015-10565|14": "a14",
    "BOE-A-2015-10565|16": "a16",
    "BOE-A-2015-10565|21": "a21",
    "BOE-A-2015-10565|24": "a24",
    "BOE-A-2015-10565|30": "a30",
    "BOE-A-2015-10565|40": "a40",
    "BOE-A-2015-10565|53": "a53",
    "BOE-A-2015-10565|82": "a82",
    "BOE-A-2015-10566|23": "a23",
    "BOE-A-2015-10566|24": "a24",
    "BOE-A-2015-10566|32": "a32",
    "BOE-A-2015-10566|49": "a49",
    "BOE-A-2015-10566|8": "a8",
    "BOE-A-2015-10566|9": "a9",
    "BOE-A-2015-11430|12": "a12",
    "BOE-A-2015-11430|14": "a14",
    "BOE-A-2015-11430|15": "a15",
    "BOE-A-2015-11430|34": "a34",
    "BOE-A-2015-11430|37": "a37",
    "BOE-A-2015-11430|38": "a38",
    "BOE-A-2015-11430|56": "a56",
    "BOE-A-2015-11430|8": "a8",
    "BOE-A-2018-16673|12": "a1-4",
    "BOE-A-2018-16673|22": "a2-4",
    "BOE-A-2018-16673|32": "a3-4",
    "BOE-A-2018-16673|5": "a5",
    "BOE-A-2018-16673|7": "a7",
    "BOE-A-2018-16673|77": "a7-9"
}

casos = {c['id']: c for c in (json.loads(l) for l in open('eval/cases/v1.1.jsonl'))}
respondibles = {i for i, c in casos.items() if c['tipo'] not in ('SIN_RESPUESTA', 'DEROGADO') and c.get('citas_esperadas')}
for ruta in sys.argv[1:]:
    informe = json.load(open(ruta))
    ids = [r['caseId'] for r in informe['respuestas']]
    if len(ids) != len(set(ids)) or not set(ids) <= casos.keys():
        sys.exit(f'{ruta}: casos repetidos o ajenos a la batería')
    if any('bloquesPrevios' not in r for r in informe['respuestas']):
        sys.exit(f'{ruta}: el informe no trae bloquesPrevios')
    n, norma, articulo = len(respondibles), 0, 0
    for r in informe['respuestas']:
        if r['caseId'] not in respondibles:
            continue
        esperadas = casos[r['caseId']]['citas_esperadas']
        previos = set(r['bloquesPrevios'])
        norma += any(p.split('#')[0] == e['norma_id'] for p in previos for e in esperadas)
        articulo += any(f"{e['norma_id']}#{BLOQUE[e['norma_id'] + '|' + e['articulo']]}" in previos for e in esperadas)
    print(f'{ruta}: respondibles {n}, con la norma esperada entre los bloques {norma} ({norma / n:.1%}), '
          f'con el artículo esperado {articulo} ({articulo / n:.1%}) [solo informativo]')
