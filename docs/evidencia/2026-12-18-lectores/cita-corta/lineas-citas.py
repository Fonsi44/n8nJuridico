"""Terna de cita-corta: métrica del mecanismo, guarda propia y guarda de estables. Desde raíz:
python3 -IB <este archivo> <informe.json>...   (uno o más lotes; cada lote con sus tres réplicas)

Solo lectura (laboratorio, 18/12). No usa API. Reutiliza, con su hash fijado, el embudo congelado (acf17b76…) y
articulo-casos.py (ece5ca44…, lista de los 50 estables y etapa `paso` de cada par).

Qué cuenta, por réplica (pares (caso, réplica); un par cuenta una vez aunque tenga varias líneas):
- ABSTENCIONES con reason «auditoria» (cualquier caso y etapa): `diagnosticoAuditoria.lineasRetiradas`, con texto.
- RESPUESTAS que salen: `quitadas`, la lista de motivos de sus líneas retiradas (eval/run.ts:590), sin texto.
- M (métrica del mecanismo): pares con `cita_corta` (en una abstención o en `quitadas`), o con `sin_cita` con el marcador
  antes de una cita (regex `\\[E\\d+\\]\\s*«` sobre el texto de la línea; solo se ve en abstenciones).
- G (guarda propia): pares con `sin_cita`, sea cual sea su forma, en una abstención o en `quitadas`.
- Descriptivos: líneas por motivo y forma de `sin_cita`, M y G por vía (abstención / respuesta), etapa `paso` de cada par,
  casos de abstención esperada que responden (`esperadas_respondidas`) y el recuento de `motivos` del diagnóstico.
Corrección (enmienda, antes de datos): la versión anterior de este lector y de la regla decía que una respuesta con una línea
retirada no deja rastro. Estaba mal: las respuestas traen `quitadas` (lo señaló nj-calidad, P2-1). M y G quedaban medidas por debajo.
Una abstención con `retiradas` > 0 sin `lineasRetiradas` de ese número, o una respuesta sin `quitadas`, deja la réplica
`sin_texto` / `sin_quitadas` y la terna no es válida para esta regla (no se supone 0).

Con un lote, además, aplica los umbrales de REGLA-terna-cita-corta.md (fijados antes de lanzar): M peor réplica = 0,
G peor réplica <= max(5, G peor de la base), M y G juntas (pares con cita_corta o sin_cita, MG) con suma menor que la de la
base, estables perdidos atribuibles < 2 (sin contar los que la base ya perdía) y suelo (las tres réplicas por debajo de 45).
`cita_no_literal` y `cifra_sin_respaldo` (líneas por réplica, abstención y `quitadas`) NO deciden: se dan, para la base y la terna, en
`terna` (`..._por_replica` y `..._suma`) y en `lineas` de cada réplica (por vía), y el anuncio los cita (P2-3 de nj-auditoria; nj-calidad
rechazó un tope sin ruido propio). El P0 nuevo se lee aparte con a2d-hecho/p0-historial.py.

Con `--decidir <base> <nueva> <informes...>` (prefijos de 8 hex de cada lote) aplica `decidir`: la regla entera menos el
diff, el P0 y la validez de eval/run.ts, que se leen aparte. No se lanza (`no_lanzar`) si la base no trae el texto ni
`quitadas`, o si M >= 1 en menos de 2 de sus 3 réplicas. Da el azar de ganar sin efecto, calculado con la base usada.

Enmienda 2 (antes de datos de la terna 1; P2 de nj-calidad 2155 y de nj-auditoria 2140): precondición de 2 de 3 réplicas
con M, azar con la base real, M y G juntas, y cita_no_literal y cifra_sin_respaldo como descriptivos de la salida.
"""
import collections
import hashlib
import json
import math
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

MARCADOR_ANTES = re.compile(r'\[E\d+\]\s*«')
COMILLAS = '«“„"'
UMBRAL_G = 5          # peor réplica de G admitida: el máximo visto en las 9 réplicas con texto, contando quitadas (e975eb40 r3)
UMBRAL_M = 0          # peor réplica de M para ganar
REPLICAS_CON_M = 2    # réplicas de la base con M >= 1 que exige la precondición (P2-1 de nj-calidad)
SUELO = 45
# Solo se atribuye al prompt lo que se juzga del texto del redactor: el par se pierde por la auditoría de sus líneas o
# se emite y se rechaza. El resto (fecha, norma, artículo, verificador, técnica, no_respondible, indeterminada) se informa.
ATRIBUIBLES_AL_PROMPT = frozenset({'auditoria', 'emitida'})


def forma_sin_cita(texto):
    if MARCADOR_ANTES.search(texto):
        return 'marcador_antes'
    return 'comillas_sin_patron' if any(c in texto for c in COMILLAS) else 'sin_comillas'


def fila_citas(r):
    exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == EMB['sha'], 'batería')
    c = EMB['contar'](r)
    xs = {x['caseId']: x for x in r['respuestas']}
    exigir(len(xs) == len(r['respuestas']), 'casos repetidos')
    lineas = collections.Counter()
    formas = collections.Counter()
    pares_m, pares_g, sin_texto, etapas, motivos = [], [], [], {}, collections.Counter()
    m_resp, g_resp, cc_resp, cc_abst, sin_quitadas = [], [], [], [], []
    for i, x in sorted(xs.items()):
        if x['kind'] != 'abstention' or x.get('reason') != 'auditoria':
            continue
        d = x.get('diagnosticoAuditoria')
        exigir(type(d) is dict and d.get('origen') in ('auditoria', 'rechazo', 'indeterminado'), 'diagnóstico de ' + i)
        etapas[i] = EMB['paso'](x)[0] if i in EMB['responden'] else 'canario' if i in EMB['canarios'] else 'esperada'
        if d['origen'] != 'auditoria':
            sin_texto.append(i)
            continue
        exigir(type(d['retiradas']) is int and type(d['motivos']) is dict, 'recuento de ' + i)
        motivos.update(d['motivos'])
        if d['motivos'].get('cita_corta', 0) > 0:
            cc_abst.append(i)
        ls = d.get('lineasRetiradas')
        if d['retiradas'] > 0 and (ls is None or len(ls) != d['retiradas']):
            sin_texto.append(i)
            continue
        ls = ls or []
        por_motivo = collections.Counter(l['motivo'] for l in ls)
        exigir(all(por_motivo[k] == d['motivos'].get(k, 0) for k in set(por_motivo) | set(d['motivos'])),
               'líneas y motivos de ' + i)
        m = g = False
        for l in ls:
            lineas[l['motivo']] += 1
            if l['motivo'] == 'cita_corta':
                m = True
            elif l['motivo'] == 'sin_cita':
                g = True
                f = forma_sin_cita(l['texto'])
                formas[f] += 1
                m = m or f == 'marcador_antes'
        if m:
            pares_m.append(i)
        if g:
            pares_g.append(i)
    for i, x in sorted(xs.items()):                      # respuestas que salen: `quitadas` (motivos, sin texto)
        if x['kind'] != 'answer':
            continue
        q = x.get('quitadas')
        if type(q) is not list:
            sin_quitadas.append(i)
            continue
        lineas.update('respuesta:' + m for m in q)
        if 'cita_corta' in q:
            m_resp.append(i)
            cc_resp.append(i)
        if 'sin_cita' in q:
            g_resp.append(i)
    m_abst, g_abst = list(pares_m), list(pares_g)
    pares_m, pares_g = sorted(set(pares_m) | set(m_resp)), sorted(set(pares_g) | set(g_resp))
    esperadas = EMB['ordinarios'] - EMB['responden']
    esperadas_respondidas = sorted(i for i in esperadas if i in xs and xs[i]['kind'] == 'answer')
    # Estables: etapa de cada par no aprobado y atribución al prompt del redactor.
    ficha = ART['fila'](r)
    return {'replica': r['replica'], 'valida': c['valida'], 'aciertos': c['aciertos'],
            'abstenciones_auditoria': len(etapas), 'etapa_de_cada_par': etapas,
            'M': len(pares_m), 'M_casos': pares_m, 'M_abstencion': len(m_abst), 'M_respuesta': len(m_resp),
            'G': len(pares_g), 'G_casos': pares_g, 'G_abstencion': len(g_abst), 'G_respuesta': len(g_resp),
            'MG': len(set(pares_m) | set(pares_g)),
            'cita_no_literal_lineas': lineas['cita_no_literal'] + lineas['respuesta:cita_no_literal'],
            'cifra_sin_respaldo_lineas': lineas['cifra_sin_respaldo'] + lineas['respuesta:cifra_sin_respaldo'],
            'cita_corta_pares': len(set(cc_abst) | set(cc_resp)),
            'lineas': dict(lineas), 'sin_cita_por_forma': dict(formas),
            'cita_corta_motivos_del_diagnostico': motivos['cita_corta'],
            'sin_cita_motivos_del_diagnostico': motivos['sin_cita'],
            'sin_texto': sin_texto, 'sin_quitadas': sin_quitadas,
            'esperadas_respondidas': esperadas_respondidas, 'estables_no_aprobados': ficha['estables_no_aprobados']}


def perdidos_de(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas')
    por_caso = collections.defaultdict(list)
    for f in filas:
        for i, e in f['estables_no_aprobados'].items():
            por_caso[i].append(e)
    return {i: es for i, es in por_caso.items() if len(es) >= 2}              # aprobados en 1 o menos de 3


def terna(filas, umbral_g=UMBRAL_G, ya_perdidos=(), umbral_mg=None):
    """`umbral_mg`: suma de M y G juntas de la base; la de la terna debe ser MENOR. Sin él (la base misma, un lote suelto) no se aplica."""
    perdidos = perdidos_de(filas)
    ya = set(ya_perdidos)
    # Un estable que la base ya perdía no se atribuye a este cambio (se informa); una pérdida fuera de las etapas
    # auditoria y emitida tampoco (ATRIBUIBLES_AL_PROMPT).
    atribuibles = sorted(i for i, es in perdidos.items()
                         if i not in ya and any(e in ATRIBUIBLES_AL_PROMPT for e in es))
    m_peor, g_peor = max(f['M'] for f in filas), max(f['G'] for f in filas)
    suelo_falla = all(f['aciertos'] < SUELO for f in filas)
    mg_suma = sum(f['MG'] for f in filas)
    nl = [f['cita_no_literal_lineas'] for f in filas]
    cifra = [f['cifra_sin_respaldo_lineas'] for f in filas]
    return {'umbral_G': umbral_g, 'estables_perdidos_ya_en_la_base': sorted(i for i in perdidos if i in ya),
            'M_por_replica': [f['M'] for f in filas], 'M_peor': m_peor, 'M_suma': sum(f['M'] for f in filas),
            'G_por_replica': [f['G'] for f in filas], 'G_peor': g_peor, 'G_suma': sum(f['G'] for f in filas),
            'MG_por_replica': [f['MG'] for f in filas], 'MG_suma': mg_suma,
            'cita_no_literal_por_replica': nl, 'cita_no_literal_suma': sum(nl),
            'cifra_sin_respaldo_por_replica': cifra, 'cifra_sin_respaldo_suma': sum(cifra),
            'cumple_MG': umbral_mg is None or mg_suma < umbral_mg,
            'aciertos': [f['aciertos'] for f in filas],
            'validas': all(f['valida'] and not f['sin_texto'] and not f['sin_quitadas'] for f in filas),
            'estables_perdidos': {i: sorted(es) for i, es in sorted(perdidos.items())},
            'estables_perdidos_atribuibles': atribuibles,
            'cumple_M': m_peor <= UMBRAL_M, 'cumple_G': g_peor <= umbral_g,
            'cumple_estables': len(atribuibles) < 2, 'cumple_suelo': not suelo_falla}


def decidir(filas_base, filas_nueva):
    """Regla de la terna de cita-corta, fijada antes de ver datos y válida para las dos bases posibles (07cd1ca1, o la
    terna de A2d y HECHOPREGUNTA). `filas_*`: las tres réplicas de `fila_citas`. No hay grados de libertad: el umbral de G
    sale de la base, y la precondición decide si se lanza. El diff, el P0 nuevo y la validez de eval/run.ts quedan fuera."""
    base = terna(filas_base)
    sin_umbrales = {'terna': None, 'umbral_G': None, 'umbral_MG_suma': None, 'azar': None, 'base': base}
    if not base['validas']:
        return dict(sin_umbrales, veredicto='no_lanzar', motivos=[
            'base: no trae el texto de las líneas retiradas ni `quitadas` en las tres réplicas, o una réplica no es válida'])
    con_m = sum(m >= 1 for m in base['M_por_replica'])
    if con_m < REPLICAS_CON_M:
        return dict(sin_umbrales, veredicto='no_lanzar', motivos=[
            'M: %d de 3 réplicas de la base tienen M >= 1 (%s) y se piden %d; sin ese mecanismo en la base, ganar es azar' % (
                con_m, base['M_por_replica'], REPLICAS_CON_M)])
    # Azar de que M dé 0 en las tres réplicas sin efecto del cambio, con la base REAL (no con el pool de ternas antiguas):
    # empírico, (réplicas de la base en 0 / 3)^3; Poisson, con la media de M de la base, e^-(suma de M). Las réplicas no son
    # independientes (un mismo caso se repite), así que ambas son cotas optimistas.
    en_cero = sum(m == 0 for m in base['M_por_replica'])
    azar_base = {'empirico': (en_cero / 3) ** 3, 'poisson': math.exp(-base['M_suma']), 'M_base': base['M_por_replica']}
    azar_base['mayor'] = max(azar_base['empirico'], azar_base['poisson'])     # la que manda en el anuncio: un 0 % empírico no es «sin azar»
    umbral_g = max(UMBRAL_G, base['G_peor'])
    umbral_mg = base['MG_suma']
    nueva = terna(filas_nueva, umbral_g, perdidos_de(filas_base), umbral_mg)
    fijos = {'umbral_G': umbral_g, 'umbral_MG_suma': umbral_mg, 'azar': azar_base, 'base': base}
    if not nueva['validas']:
        return dict(fijos, veredicto='invalida', terna=nueva,
                    motivos=['validez: una réplica no es válida o no trae el texto de las líneas retiradas ni `quitadas`'])
    motivos = []
    if not nueva['cumple_M']:
        motivos.append('M: la peor réplica es %d, y debe ser %d' % (nueva['M_peor'], UMBRAL_M))
    if not nueva['cumple_G']:
        motivos.append('G: la peor réplica es %d y el umbral es %d' % (nueva['G_peor'], umbral_g))
    if not nueva['cumple_MG']:
        motivos.append('M y G juntas: %d pares con cita_corta o sin_cita y deben ser menos que los %d de la base (no basta moverlos de un motivo a otro)'
                       % (nueva['MG_suma'], umbral_mg))
    if not nueva['cumple_estables']:
        motivos.append('estables: %s atribuibles, y debe haber menos de 2' % nueva['estables_perdidos_atribuibles'])
    if not nueva['cumple_suelo']:
        motivos.append('suelo: las tres réplicas están por debajo de %d' % SUELO)
    return dict(fijos, veredicto='no_integrar' if motivos else 'integrar', terna=nueva, motivos=motivos)


def leer(rutas):
    lotes = collections.defaultdict(list)
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        lotes[r['lote']].append((r['revisionGit'], fila_citas(r)))
    exigir(lotes, 'sin informes')
    salida = {}
    for lote, pares in lotes.items():
        exigir(len({rev for rev, _ in pares}) == 1, 'una sola revisión por lote')
        filas = sorted((f for _, f in pares), key=lambda f: f['replica'])
        salida[lote] = {'revision': pares[0][0], 'replicas': filas, 'terna': terna(filas)}
    if len(salida) > 1:
        salida['azar'] = azar(salida)
    return salida


def azar(salida):
    """Con varios lotes: frecuencia por réplica de M, de G y de cita_corta en 0, y la cota (p al cubo) de 0 en las tres.
    Las réplicas no son independientes, así que es una cota optimista. Todo cuenta abstenciones y `quitadas` de las respuestas;
    M y G solo entran con los lotes con texto de las líneas y con `quitadas` (sin_texto y sin_quitadas vacíos); `cita_corta_pares`
    solo exige `quitadas`, porque el recuento de cita_corta del diagnóstico existe sin el texto. `cita_corta_pares` es la medida
    completa de cita_corta (M añade la forma «marcador antes» de sin_cita, que solo se ve con texto)."""
    con_texto = {l: v for l, v in salida.items() if not any(f['sin_texto'] or f['sin_quitadas'] for f in v['replicas'])}
    con_quitadas = {l: v for l, v in salida.items() if not any(f['sin_quitadas'] for f in v['replicas'])}
    cc = {l: [f['cita_corta_pares'] for f in v['replicas']] for l, v in con_quitadas.items()}
    m = {l: [f['M'] for f in v['replicas']] for l, v in con_texto.items()}
    g = {l: [f['G'] for f in v['replicas']] for l, v in con_texto.items()}
    def tasa(d):
        xs = [x for v in d.values() for x in v]
        p = sum(x == 0 for x in xs) / len(xs)
        return {'replicas': len(xs), 'en_cero': sum(x == 0 for x in xs), 'p_cero': round(p, 3),
                'p_cero_en_las_tres': round(p ** 3, 4), 'ternas_con_peor_en_cero': sum(max(v) == 0 for v in d.values()),
                'ternas': len(d), 'valores': {l[-36:-28]: v for l, v in d.items()}}
    return {'cita_corta_pares': tasa(cc) if cc else None, 'M_con_texto': tasa(m) if m else None,
            'G_con_texto': {'max_visto': max(max(v) for v in g.values()), 'valores': {l[-36:-28]: v for l, v in g.items()}}
            if g else None}


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con los informes de uno o más lotes')
    if sys.argv[1] == '--decidir':
        exigir(len(sys.argv) >= 5, 'Uso: --decidir <base 8 hex> <nueva 8 hex> <informes...>')
        lotes = leer(sys.argv[4:])
        elegir = lambda p: [v for k, v in lotes.items() if k != 'azar' and '-%s-' % p in k]
        b, n = elegir(sys.argv[2]), elegir(sys.argv[3])
        exigir(len(b) == 1 and len(n) == 1, 'un lote por prefijo')
        print(json.dumps(decidir(b[0]['replicas'], n[0]['replicas']), ensure_ascii=False, indent=1))
    else:
        print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=1))
