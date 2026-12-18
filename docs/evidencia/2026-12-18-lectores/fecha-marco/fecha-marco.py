"""Terna de fecha-marco: lo que se ve en el informe, sin depender del código de la rama. Desde raíz:
python3 -IB <este archivo> <informe.json>...                      (uno o más lotes; cada lote con sus tres réplicas)
python3 -IB <este archivo> --decidir <base 8 hex> <nueva 8 hex> <informes...>

Solo lectura (laboratorio, 18/12). No usa API. Reutiliza, con su hash fijado, el embudo congelado (acf17b76…) y
articulo-casos.py (ece5ca44…: validez, aciertos y estables).

Qué lee, por réplica, de `respuestas` y `veredictos`:
- F: de los dos casos objetivo, los que se abstienen con reason `fecha_por_precisar`.
- fuera: casos distintos de los dos con reason `fecha_por_precisar`.
- vigencia: casos con el P0 `vigencia_falsa` del juez (cualquier caso).
- ref: la `refDate` no nula de cada caso fuera de los dos (la fecha del plan). En los 72 informes v1.1 guardados cada caso
  tiene a lo sumo una, así que cualquier diferencia con la base es un cambio de comportamiento.
- objetivos: etapa del embudo, aprobado y P0 de cada uno de los dos; y su `refDate` observada, que debe ser la `fecha_referencia`
  de la batería (2012-02-01 y 2017-03-02) en las tres réplicas: `respuestas[].refDate` (la de la primera evidencia) o, si es null,
  la única `fechaReferencia` de `versionesPrevias`. Sin ninguna de las dos no es observable y no se da por buena (P2-1 de nj-calidad).
`decidir` aplica REGLA-terna-fecha-marco.md. No lee el diff ni el SHA de la rama (se comprueban aparte) ni el P0 nuevo
fuera de los dos (p0-historial.py).
"""
import collections
import hashlib
import json
import runpy
import sys
from pathlib import Path

HASH_ARTICULO = 'ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6'
RUTA_ARTICULO = Path('docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py')
if hashlib.sha256(RUTA_ARTICULO.read_bytes()).hexdigest() != HASH_ARTICULO:
    raise SystemExit('revisar versión de articulo-casos.py')
_argumentos = sys.argv
try:
    sys.argv = [str(RUTA_ARTICULO)]
    ART = runpy.run_path(str(RUTA_ARTICULO))
finally:
    sys.argv = _argumentos
EMB = ART['EMB']
exigir = ART['exigir']

OBJETIVOS = ('temp-lsc-capital-original', 'temp-lsc-formulacion-anterior')
REF_OBJETIVOS = {i: EMB['casos'][i]['fecha_referencia'] for i in OBJETIVOS}
exigir(REF_OBJETIVOS == {OBJETIVOS[0]: '2012-02-01', OBJETIVOS[1]: '2017-03-02'}, 'fecha_referencia de los objetivos')
SUELO = 45
P0_MINIMO = 2        # réplicas con P0 en un mismo objetivo (sin historial de P0) para fallar


def ref_observada(x):
    """`refDate` de la respuesta; si es null, la única `fechaReferencia` de `versionesPrevias`; si no hay o hay varias, None."""
    if x.get('refDate'):
        return x['refDate']
    fechas = {v.get('fechaReferencia') for v in x.get('versionesPrevias') or []}
    return next(iter(fechas)) if len(fechas) == 1 and None not in fechas else None


def fila_fecha(r):
    ficha = ART['fila'](r)                                            # exige batería v1.1, cuadre con contar y respuestas completas
    xs = {x['caseId']: x for x in r['respuestas']}
    vs = {v['caseId']: v for v in r['veredictos']}
    exigir(all(i in xs and i in vs for i in OBJETIVOS), 'faltan los casos objetivo')
    fecha = lambda x: x['kind'] == 'abstention' and x.get('reason') == 'fecha_por_precisar'
    objetivos = {i: {'etapa': EMB['paso'](xs[i])[0], 'aprobado': vs[i]['aprobado'], 'p0': list(vs[i].get('p0') or []),
                     'reason': xs[i].get('reason'), 'refDate': xs[i].get('refDate'), 'ref_observada': ref_observada(xs[i]),
                     'ref_ok': None if ref_observada(xs[i]) is None else ref_observada(xs[i]) == REF_OBJETIVOS[i]}
                for i in OBJETIVOS}
    return {'replica': r['replica'], 'valida': ficha['valida'], 'aciertos': ficha['aciertos'],
            'F': [i for i in OBJETIVOS if fecha(xs[i])],
            'fuera': sorted(i for i, x in xs.items() if i not in OBJETIVOS and fecha(x)),
            'vigencia': sorted(i for i, v in vs.items() if 'vigencia_falsa' in (v.get('p0') or [])),
            'ref': {i: x['refDate'] for i, x in sorted(xs.items()) if i not in OBJETIVOS and x.get('refDate')},
            'objetivos': objetivos, 'estables_no_aprobados': ficha['estables_no_aprobados']}


def refs_base(filas):
    por = collections.defaultdict(set)
    for f in filas:
        for i, v in f['ref'].items():
            por[i].add(v)
    exigir(all(len(v) == 1 for v in por.values()), 'la base no tiene una sola refDate por caso')
    return {i: next(iter(v)) for i, v in por.items()}


def ref_distintas(base, nueva):
    """Casos fuera de los dos con una refDate no nula distinta de la de la base."""
    b = refs_base(base)
    return sorted({i for f in nueva for i, v in f['ref'].items() if i in b and v != b[i]})


def perdidos(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas')
    por = collections.Counter(i for f in filas for i in f['estables_no_aprobados'])
    return sorted(i for i, n in por.items() if n >= 2)                 # aprobados en 1 o menos de 3


def decidir(base, nueva):
    """Regla de la terna de fecha-marco, fijada antes de ver datos y válida para cualquier base. La base solo aporta la
    refDate de cada caso, los estables que ya perdía y el F que debe mejorar."""
    exigir(all(f['valida'] for f in base), 'la base no es válida')
    f_base = max(len(f['F']) for f in base)
    if f_base < 1:
        return {'veredicto': 'no_lanzar', 'F_base_peor': f_base,
                'motivos': ['F: la base ya no abstiene por fecha_por_precisar, no hay mecanismo que medir']}
    res = {'F_base_peor': f_base, 'F_por_replica': [len(f['F']) for f in nueva], 'F_peor': max(len(f['F']) for f in nueva)}
    if not all(f['valida'] for f in nueva):
        return dict(res, veredicto='invalida', motivos=['validez: una réplica no es válida'])
    distintas = ref_distintas(base, nueva)
    b = refs_base(base)
    nuevas_sin_base = sorted({i for f in nueva for i in f['ref'] if i not in b})
    ya = set(perdidos(base))
    p = perdidos(nueva)
    atribuibles = sorted(i for i in p if i not in ya and (i in distintas or i in OBJETIVOS))
    p0 = {i: sum(1 for f in nueva if f['objetivos'][i]['p0']) for i in OBJETIVOS}
    motivos = []
    if res['F_peor'] != 0:
        motivos.append('F: la peor réplica sigue con %d objetivos en fecha_por_precisar, y debe ser 0' % res['F_peor'])
    mal_ref = {i: [f['replica'] for f in nueva if f['objetivos'][i]['ref_ok'] is False] for i in OBJETIVOS}
    sin_ref = {i: [f['replica'] for f in nueva if f['objetivos'][i]['ref_ok'] is None] for i in OBJETIVOS}
    if any(mal_ref.values()):
        motivos.append('refDate_objetivos: distinta de la fecha_referencia %s en las réplicas %s' % (REF_OBJETIVOS, {i: r for i, r in mal_ref.items() if r}))
    if any(sin_ref.values()):
        motivos.append('refDate_objetivos: no observable (sin refDate ni fechaReferencia) en las réplicas %s' % {i: r for i, r in sin_ref.items() if r})
    if any(f['fuera'] for f in nueva):
        motivos.append('fuera: fecha_por_precisar fuera de los dos en %s' % sorted({i for f in nueva for i in f['fuera']}))
    if any(f['vigencia'] for f in nueva):
        motivos.append('vigencia: vigencia_falsa en %s' % sorted({i for f in nueva for i in f['vigencia']}))
    if distintas:
        motivos.append('refDate: distinta de la base en %s' % distintas)
    if any(n >= P0_MINIMO for n in p0.values()):
        motivos.append('P0: un objetivo da P0 en %s' % {i: n for i, n in p0.items() if n >= P0_MINIMO})
    if len(atribuibles) >= 2:
        motivos.append('estables: %s atribuibles, y debe haber menos de 2' % atribuibles)
    if all(f['aciertos'] < SUELO for f in nueva):
        motivos.append('suelo: las tres réplicas están por debajo de %d' % SUELO)
    return dict(res, veredicto='no_integrar' if motivos else 'integrar', motivos=motivos, ref_distintas=distintas,
                ref_nuevas_sin_base=nuevas_sin_base, estables_perdidos=p, estables_atribuibles=atribuibles,
                P0_objetivos_por_replicas=p0)


def leer(rutas):
    lotes = collections.defaultdict(list)
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        lotes[r['lote']].append((r['revisionGit'], fila_fecha(r)))
    exigir(lotes, 'sin informes')
    salida = {}
    for lote, pares in lotes.items():
        exigir(len({rev for rev, _ in pares}) == 1, 'una sola revisión por lote')
        salida[lote] = {'revision': pares[0][0], 'replicas': sorted((f for _, f in pares), key=lambda f: f['replica'])}
    return salida


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con los informes de uno o más lotes')
    if sys.argv[1] == '--decidir':
        exigir(len(sys.argv) >= 5, 'Uso: --decidir <base 8 hex> <nueva 8 hex> <informes...>')
        lotes = leer(sys.argv[4:])
        elegir = lambda p: [v for k, v in lotes.items() if '-%s-' % p in k]
        b, n = elegir(sys.argv[2]), elegir(sys.argv[3])
        exigir(len(b) == 1 and len(n) == 1, 'un lote por prefijo')
        print(json.dumps(decidir(b[0]['replicas'], n[0]['replicas']), ensure_ascii=False, indent=1))
    else:
        print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=1))
