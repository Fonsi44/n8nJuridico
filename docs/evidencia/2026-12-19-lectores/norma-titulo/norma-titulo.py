"""Terna de norma-titulo: lo que se ve en el informe, sin depender del código de la rama. Desde la raíz del repo:
python3 -IB <este archivo> <informe.json>...                       (uno o más lotes; cada lote con sus tres réplicas)
python3 -IB <este archivo> --decidir <base 8 hex> <nueva 8 hex> [--reproduccion <base.json> <variante.json>] <informes...>
python3 -IB <este archivo> --azar <informes de varios lotes>        (el azar de la regla, sobre las ternas guardadas)

Solo lectura (laboratorio, 18/12). No usa API ni abre más que los informes que se le pasan. Reutiliza, con su hash fijado, el
embudo congelado (acf17b76…) y articulo-casos.py (ece5ca44…: validez, aciertos y estables). No llama a `validar` del embudo
(que exige concurrencia 1): lee `contar` y `paso`, como fecha-marco.py, y por eso lee un lote a 1 o a 10 (la concurrencia la
vigila guarda-concurrencia.py y la configuración, el embudo que se use para la validez).

Qué lee, por réplica, de `respuestas` y `veredictos`:
- N: de los dos casos objetivo (turn-lpac-silencio y lit-lpac-resolver, cuya única norma esperada es la Ley 39/2015), cuántos tienen
  esa norma entre las candidatas (`candidatasPipeline`) o entre las normas de las 8 evidencias (`bloquesPrevios`), con el criterio
  `paso` del embudo congelado. Solo cuentan pares con oro: `paso` exige citas esperadas, y los casos `sin-`/`der-` (abstención
  esperada, sin norma esperada) no están en `responden`, así que no entran en ninguna cuenta (lección 2 del 18/12).
- sin_norma: casos con oro, distintos de los dos, con la norma esperada fuera de las candidatas y de las evidencias, excluidos los pares
  que se abstienen por fecha (`fecha_por_precisar`, etapa anterior a la búsqueda: esa abstención no es de este mecanismo).
- lpac_fuera (descriptivo): lo mismo para los otros siete casos cuya norma esperada es la Ley 39/2015.
- estables_no_aprobados y aciertos: los de articulo-casos.py.
`decidir` aplica REGLA-terna-norma-titulo.md. No lee el diff ni el SHA (se comprueban aparte) ni el P0 nuevo (p0-historial.py).
`--reproduccion` recibe las dos salidas de busqueda_v2.ts sobre el lote nuevo, sin API: `base` (árbol del SHA medido sin el arreglo) y
`variante` (el árbol medido, que generó el lote). Con ellas se cuenta, con contar-alcance.py, qué pares mueve el arreglo sobre los
planes del propio lote: estrecha la atribución, añade dos guardas deterministas y es lo único que distingue el efecto del azar de N.
Sin ellas el veredicto no puede ser `integrar` (`no_concluyente`) y todo se atribuye (conservador). Veredictos: `no_lanzar`,
`invalida`, `no_integrar`, `no_concluyente` e `integrar`.
"""
import collections
import hashlib
import json
import re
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
ESTABLES = ART['ESTABLES']

NORMA = 'BOE-A-2015-10565'                       # Ley 39/2015, del Procedimiento Administrativo Común de las Administraciones Públicas
OBJETIVOS = ('turn-lpac-silencio', 'lit-lpac-resolver')
LPAC = tuple(sorted(i for i in EMB['responden'] if NORMA in {e['norma_id'] for e in EMB['casos'][i]['citas_esperadas']}))
exigir(all({e['norma_id'] for e in EMB['casos'][i]['citas_esperadas']} == {NORMA} and i in EMB['responden'] for i in OBJETIVOS),
       'los objetivos esperan solo la Ley 39/2015')
exigir(len(LPAC) == 9 and set(OBJETIVOS) <= set(LPAC), 'casos con la Ley 39/2015 esperada')
SUELO = 45
PERDIDAS_MAX = 3         # casos que pueden perder su norma en la peor de 3 sin que sea ruido: 4 o más falla (ver el azar en la regla)
MIN_REPRODUCE = 0.90     # fracción de pares que la reproducción debe repetir de la base real (predicción ec55ca12)


def fila_norma(r):
    ficha = ART['fila'](r)                                           # batería v1.1, cuadre con contar, sin indeterminadas
    xs = {x['caseId']: x for x in r['respuestas']}
    vs = {v['caseId']: v for v in r['veredictos']}
    exigir(all(i in xs and i in vs for i in OBJETIVOS), 'faltan los casos objetivo')
    dentro, causa = {}, {}
    for i in sorted(EMB['responden'] & xs.keys()):
        exigir({'candidatasPipeline', 'bloquesPrevios', 'kind'} <= xs[i].keys(), 'sin traza (candidatasPipeline o bloquesPrevios) en %s' % i)
        c, en_norma, en_bloques = EMB['paso'](xs[i])[:3]
        dentro[i], causa[i] = bool(en_norma or en_bloques), c
    exigir(set(OBJETIVOS) <= dentro.keys(), 'los objetivos no tienen traza')
    objetivos = {i: {'dentro': dentro[i], 'etapa': causa[i], 'aprobado': vs[i]['aprobado'], 'p0': list(vs[i].get('p0') or [])}
                 for i in OBJETIVOS}
    fuera = lambda i: not dentro[i] and causa[i] != 'fecha' and xs[i]['kind'] in ('answer', 'abstention')
    return {'replica': r['replica'], 'valida': ficha['valida'], 'aciertos': ficha['aciertos'],
            'N': sum(o['dentro'] for o in objetivos.values()), 'objetivos': objetivos,
            'sin_norma': sorted(i for i in dentro if i not in OBJETIVOS and fuera(i)),
            'lpac_fuera': sorted(i for i in LPAC if i not in OBJETIVOS and i in dentro and fuera(i)),
            'estables_no_aprobados': ficha['estables_no_aprobados'], 'costeEur': r.get('costeEur'),
            'concurrencia': r.get('concurrencia')}


def peor_de_3(filas, clave):
    """Casos presentes en `clave` (lista por réplica) en 2 o más de las 3 réplicas: los que pierden en la peor de 3."""
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas')
    por = collections.Counter(i for f in filas for i in f[clave])
    return sorted(i for i, n in por.items() if n >= 2)


def perdidos(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas')
    por = collections.Counter(i for f in filas for i in f['estables_no_aprobados'])
    return sorted(i for i, n in por.items() if n >= 2)                 # aprobados en 1 o menos de 3


HASH_ALCANCE = '88a6fbb7b5b93e6aae0b3fc268effffa062abead60a6d856f83ff87e52598dcc'
HASH_TITULO_V4 = '5117f866524e4d6e6405e787a3dbc7e0b6473ca4fccca878da82200340cf3fae'


def cargar_cambiadas(ruta_base, ruta_variante, lote, informes):
    """Alcance del cambio sobre los planes del lote leído: la salida de busqueda_v2.ts sin el arreglo (`base`) y con él (`variante`,
    el árbol que se midió), contada con contar-alcance.py (hash fijado). Está atada al lote que se decide: el `lote` de las dos salidas
    es el de los informes, y sus filas son exactamente los pares con `planEfectivo` de esos informes, con sus candidatas y bloques
    previos y su aprobado. `fraccion_reproduce` se recalcula aquí, sin fiarse de `control`: es la de la variante (el árbol que generó el
    lote) y compara lo que repite la búsqueda (`ocho`) con el informe. La de la base solo dice cuántos pares mueve el arreglo."""
    alcance = Path(__file__).with_name('contar-alcance.py')
    exigir(hashlib.sha256(alcance.read_bytes()).hexdigest() == HASH_ALCANCE, 'revisar versión de contar-alcance.py')
    exigir(hashlib.sha256(Path('docs/evidencia/2026-12-18-lectores/titulo/evaluar_titulo_v4.py').read_bytes()).hexdigest() == HASH_TITULO_V4,
           'revisar versión de evaluar_titulo_v4.py')
    CONT = runpy.run_path(str(alcance))
    reales = [json.loads(Path(ruta).read_bytes()) for ruta in informes]
    exigir(len(reales) == 3 and len({r['lote'] for r in reales}) == 1 and lote in reales[0]['lote'], 'informes de la reproducción')
    esperado = {}
    for r in reales:
        aprobados = {v['caseId']: v['aprobado'] for v in r['veredictos']}
        for x in r['respuestas']:
            if x.get('planEfectivo'):
                esperado[(x['caseId'], r['replica'])] = (x['candidatasPipeline'], x['bloquesPrevios'], aprobados.get(x['caseId']))
    crudos = [json.loads(Path(ruta).read_bytes()) for ruta in (ruta_base, ruta_variante)]
    exigir(all(c.get('lote') == reales[0]['lote'] for c in crudos), 'la reproducción es de otro lote')
    base, var = crudos[0]['filas'], crudos[1]['filas']
    for filas in (base, var):
        exigir(len(filas) == len(esperado) and {(f['caseId'], f['replica']) for f in filas} == esperado.keys(),
               'las filas no son los pares con plan del lote')
        exigir(all((f['candidatasPipeline'], f['bloquesPrevios'], f['aprobado']) == esperado[(f['caseId'], f['replica'])] for f in filas),
               'las filas no coinciden con los informes del lote')
    a = CONT['contar'](lote, base, var, CONT['cargar_oro'](), CONT['normas_esperadas']())
    a['fraccion_reproduce'] = sum(f['ocho']['candidatas'] == f['candidatasPipeline'] and f['ocho']['bloques'] == f['bloquesPrevios']
                                  for f in var) / len(var)
    a['fraccion_base_igual'] = sum(f['ocho']['candidatas'] == f['candidatasPipeline'] and f['ocho']['bloques'] == f['bloquesPrevios']
                                   for f in base) / len(base)
    # Casos con algún par que la variante no repite: el arreglo pudo moverlos sin que `contar` lo vea, así que se atribuyen.
    a['casos_no_reproducidos'] = sorted({f['caseId'] for f in var
                                         if not (f['ocho']['candidatas'] == f['candidatasPipeline'] and f['ocho']['bloques'] == f['bloquesPrevios'])})
    return a


def decidir(base, nueva, cambiadas=None):
    """Regla de la terna de norma-titulo, fijada antes de ver datos y válida para cualquier base. La base solo aporta N (precondición),
    los casos que ya perdían su norma, los estables que ya perdía y el coste; todo lo demás es absoluto."""
    exigir(all(f['valida'] for f in base), 'la base no es válida')
    n_base = min(f['N'] for f in base)
    if n_base >= 2:
        return {'veredicto': 'no_lanzar', 'N_base_peor': n_base,
                'motivos': ['N: en la base los dos casos ya tienen la norma en las tres réplicas, no hay mecanismo que medir']}
    res = {'N_base_peor': n_base, 'N_por_replica': [f['N'] for f in nueva], 'N_peor': min(f['N'] for f in nueva)}
    if not all(f['valida'] for f in nueva):
        return dict(res, veredicto='invalida', motivos=['validez: una réplica no es válida'])
    # Orientación: en la terna el lote lo generó el árbol con el arreglo (`variante`), así que repite el informe tanto o más que la `base`
    # (sin el arreglo). Con las dos salidas intercambiadas, o de un lote que no es el del arreglo, la reproducción no vale.
    reproduce = (cambiadas is not None and cambiadas['fraccion_reproduce'] >= MIN_REPRODUCE
                 and cambiadas['fraccion_reproduce'] >= cambiadas['fraccion_base_igual'])
    cambiados = ({c[0] for c in cambiadas['cambiadas_con_oro'] + cambiadas['cambiadas_sin_oro']} | set(OBJETIVOS)
                 | set(cambiadas.get('casos_no_reproducidos', ()))) if reproduce else None
    atribuye = lambda i: cambiados is None or i in cambiados
    mal_base, mal_nueva = set(peor_de_3(base, 'sin_norma')), set(peor_de_3(nueva, 'sin_norma'))
    perdidas = sorted(mal_nueva - mal_base)
    ya = set(perdidos(base))
    p = perdidos(nueva)
    atribuibles = sorted(i for i in p if i not in ya and atribuye(i))
    motivos = []
    if res['N_peor'] != 2:
        motivos.append('N: la peor réplica tiene %d de 2 casos con la norma, y debe tener 2' % res['N_peor'])
    if len(perdidas) > PERDIDAS_MAX:
        motivos.append('norma_sale: %d casos pierden la norma en 2 o más réplicas y la base no (%s), y deben ser %d o menos'
                       % (len(perdidas), perdidas, PERDIDAS_MAX))
    if reproduce and (cambiadas['norma_sale'] or cambiadas['bloque_oro_sale_de_aprobado']):
        motivos.append('reproducción: sale la norma esperada de %s o un bloque oro de un par aprobado %s'
                       % (cambiadas['norma_sale'], cambiadas['bloque_oro_sale_de_aprobado']))
    if len(atribuibles) >= 2:
        motivos.append('estables: %s atribuibles, y debe haber menos de 2' % atribuibles)
    if all(f['aciertos'] < SUELO for f in nueva):
        motivos.append('suelo: las tres réplicas están por debajo de %d' % SUELO)
    # El azar de N es alto (REGLA, «Azar»): lo que no puede ser azar es que el cambio mueva un par de los dos casos, y eso solo lo ve
    # la reproducción (misma búsqueda, mismos planes, con y sin el cambio). Sin ella, o sin ningún par de los dos casos movido, no concluye.
    gana_objetivo = sorted({c[0] for c in cambiadas['norma_entra']} & set(OBJETIVOS)) if reproduce else []
    veredicto = 'no_integrar' if motivos else ('integrar' if gana_objetivo else 'no_concluyente')
    if veredicto == 'no_concluyente':
        motivos.append('reproducción: ' + ('falta, no reproduce el informe (fracción < %.2f) o está invertida (la variante repite menos que la base)' % MIN_REPRODUCE
                                          if not reproduce else
                                          'ningún par de los dos casos cambia por el arreglo, no se distingue del azar de N'))
    return dict(res, veredicto=veredicto, motivos=motivos, perdidas_norma=perdidas,
                reproduccion_valida=reproduce,
                fraccion_reproduce=cambiadas['fraccion_reproduce'] if cambiadas else None,
                fraccion_base_igual=cambiadas['fraccion_base_igual'] if cambiadas else None,
                casos_objetivo_ganados_por_reproduccion=gana_objetivo,
                casos_atribuibles=sorted(cambiados) if reproduce else None,
                estables_perdidos=p, estables_atribuibles=atribuibles,
                lpac_fuera_por_replica=[f['lpac_fuera'] for f in nueva],
                objetivos_aprobados=[sorted(i for i, o in f['objetivos'].items() if o['aprobado']) for f in nueva],
                etapas_objetivos=[{i: o['etapa'] for i, o in f['objetivos'].items()} for f in nueva],
                aciertos=[f['aciertos'] for f in nueva],
                norma_entra_en_reproduccion=cambiadas['norma_entra'] if reproduce else None)


def leer(rutas):
    lotes = collections.defaultdict(list)
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        lotes[r['lote']].append((r['revisionGit'], fila_norma(r)))
    exigir(lotes, 'sin informes')
    salida = {}
    for lote, pares in lotes.items():
        exigir(len({rev for rev, _ in pares}) == 1, 'una sola revisión por lote')
        salida[lote] = {'revision': pares[0][0], 'replicas': sorted((f for _, f in pares), key=lambda f: f['replica'])}
        exigir(len({f['concurrencia'] for _, f in pares}) == 1, 'concurrencia mezclada')
        salida[lote]['N_por_replica'] = [f['N'] for f in salida[lote]['replicas']]
        salida[lote]['N_peor'] = min(salida[lote]['N_por_replica'])
        salida[lote]['costeEur'] = round(sum(f['costeEur'] or 0 for f in salida[lote]['replicas']), 6)
    return salida


def azar(lotes):
    """El azar de la regla sobre las ternas guardadas (sin el cambio): la distribución de N_peor y el ruido de `norma_sale`."""
    completos = {k: v for k, v in lotes.items() if sorted(f['replica'] for f in v['replicas']) == [1, 2, 3]}
    exigir(len(completos) >= 2, 'hacen falta al menos dos lotes completos')
    n_peor = collections.Counter(v['N_peor'] for v in completos.values())
    pares = {i: [0, 0] for i in OBJETIVOS}
    for v in completos.values():
        for f in v['replicas']:
            for i in OBJETIVOS:
                pares[i][1] += 1
                pares[i][0] += not f['objetivos'][i]['dentro']
    malos = {k: set(peor_de_3(v['replicas'], 'sin_norma')) for k, v in completos.items()}
    ruido = collections.Counter(len(malos[b] - malos[a]) for a in completos for b in completos if a != b)
    p_obj = {i: pares[i][0] / pares[i][1] for i in OBJETIVOS}
    p_todo_dentro = ((1 - p_obj[OBJETIVOS[0]]) ** 3) * ((1 - p_obj[OBJETIVOS[1]]) ** 3)
    return {'lotes': sorted(completos), 'N_peor_por_lote': dict(sorted(n_peor.items())),
            'N_peor_de_cada_lote': {re.search(r'Z-([0-9a-f]{8})-', k).group(1): v['N_peor'] for k, v in sorted(completos.items())},
            'pares_objetivo_con_la_norma_fuera': {i: '%d de %d' % tuple(pares[i]) for i in OBJETIVOS},
            'azar_N_peor_2_por_modelo': round(p_todo_dentro, 4), 'azar_N_peor_2_empirico': '%d de %d' % (n_peor.get(2, 0), len(completos)),
            'norma_sale_pares_ordenados': dict(sorted(ruido.items())), 'pares_ordenados': sum(ruido.values()),
            'norma_sale_maximo': max(ruido), 'umbral_norma_sale': PERDIDAS_MAX,
            'frecuencia_por_encima_del_umbral': '%d de %d' % (sum(n for k, n in ruido.items() if k > PERDIDAS_MAX), sum(ruido.values()))}
    # Los 72 pares ordenados salen de 9 lotes y no son independientes: no se da una cota, solo el máximo observado.


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con los informes de uno o más lotes')
    if sys.argv[1] == '--decidir':
        resto = sys.argv[4:]
        rutas_repro = None
        if resto[:1] == ['--reproduccion']:
            exigir(len(resto) >= 4, 'Uso: --reproduccion <base.json> <variante.json> <informes...>')
            rutas_repro, resto = resto[1:3], resto[3:]
        exigir(len(sys.argv) >= 5 and resto, 'Uso: --decidir <base 8 hex> <nueva 8 hex> [--reproduccion <base.json> <variante.json>] <informes...>')
        lotes = leer(resto)
        elegir = lambda p: [v for k, v in lotes.items() if '-%s-' % p in k]
        b, n = elegir(sys.argv[2]), elegir(sys.argv[3])
        exigir(len(b) == 1 and len(n) == 1, 'un lote por prefijo')
        alcance = cargar_cambiadas(*rutas_repro, sys.argv[3], [r for r in resto if '-%s-' % sys.argv[3] in Path(r).name]) if rutas_repro else None
        print(json.dumps(decidir(b[0]['replicas'], n[0]['replicas'], alcance), ensure_ascii=False, indent=1))
    elif sys.argv[1] == '--azar':
        print(json.dumps(azar(leer(sys.argv[2:])), ensure_ascii=False, indent=1))
    else:
        print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=1))
