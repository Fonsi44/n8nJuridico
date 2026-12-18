"""Pruebas de lineas-citas.py, sin API ni red. Desde la raíz del repo: python3 -IB <este archivo>.
Dobles construidos a mano para la regla de decisión y la forma de sin_cita; y los informes guardados de 07cd1ca1, e975eb40 y
eb1d8e3f (tracked) para las cifras base de la regla. Cada contraejemplo de nj-calidad (informe 2155) y de nj-auditoria (2140)
queda como aserción: el azar con la base real, la precondición de 2 de 3 réplicas, la sustitución de cita_corta por sin_cita
y cita_no_literal y cifra_sin_respaldo como descriptivos que no deciden."""
import glob
import json
import math
import runpy
from pathlib import Path

L = runpy.run_path('docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py')
forma_sin_cita, terna, decidir, leer = (L[k] for k in ('forma_sin_cita', 'terna', 'decidir', 'leer'))


def lanza(f, *a):
    try:
        f(*a)
    except (ValueError, SystemExit, KeyError, AssertionError):
        return True
    return False


def rep(n, M, G, aciertos=55, valida=True, sin_texto=(), estables=None, MG=None, nl=0, cifra=0):
    """MG por defecto = M + G (pares distintos); `nl` y `cifra`: líneas retiradas por cita_no_literal y cifra_sin_respaldo."""
    return dict(replica=n, valida=valida, aciertos=aciertos, M=M, G=G, MG=M + G if MG is None else MG,
                cita_no_literal_lineas=nl, cifra_sin_respaldo_lineas=cifra,
                sin_texto=list(sin_texto), sin_quitadas=[], estables_no_aprobados=dict(estables or {}))


def tres(M, G, aciertos=(55, 55, 55), estables=(None, None, None), nl=(0, 0, 0), cifra=(0, 0, 0), **k):
    return [rep(i + 1, M[i], G[i], aciertos[i], estables=estables[i], nl=nl[i], cifra=cifra[i], **k) for i in range(3)]


def motivos_de(r):
    return ' | '.join(r['motivos'])


# --- 1. forma de sin_cita ---
assert forma_sin_cita('La norma dice [E1] «el plazo es de un mes» y basta') == 'marcador_antes'
assert forma_sin_cita('Es de un mes [E2]') == 'sin_comillas'
assert forma_sin_cita('Dice «un mes» [E2]') == 'comillas_sin_patron'
assert forma_sin_cita('texto [E12]«con pegado»') == 'marcador_antes'

# --- 2. la regla de decisión, escrita antes de ver la terna ---
BASE = tres((0, 1, 1), (1, 1, 0))                                   # 07cd1ca1: M 0,1,1; G 1,1,0; M y G suman 4 pares
assert [f['MG'] for f in BASE] == [1, 2, 1]
r = decidir(BASE, tres((0, 0, 0), (1, 0, 2)))
assert r['veredicto'] == 'integrar' and r['umbral_G'] == 5 and r['umbral_MG_suma'] == 4 and r['motivos'] == [], r
# M: gana solo la peor réplica en 0
r = decidir(BASE, tres((0, 1, 0), (0, 0, 0)))
assert r['veredicto'] == 'no_integrar' and r['terna']['cumple_M'] is False, r
# G por réplica: el umbral es 5 (el máximo visto en las 9 réplicas con texto, contando quitadas), y 6 lo rompe
r = decidir(BASE, tres((0, 0, 0), (0, 6, 0)))
assert r['veredicto'] == 'no_integrar' and r['terna']['cumple_G'] is False and 'G: la peor' in motivos_de(r), r
# G con una base que ya pasaba de 5: el umbral sube a la peor réplica de la base, no más
base_alta = tres((1, 2, 0), (7, 0, 0))                              # M 1,2,0 (dos réplicas con M); MG 8,2,0 = 10
assert decidir(base_alta, tres((0, 0, 0), (7, 1, 0)))['umbral_G'] == 7
assert decidir(base_alta, tres((0, 0, 0), (7, 1, 0)))['veredicto'] == 'integrar'
assert decidir(base_alta, tres((0, 0, 0), (8, 1, 0)))['veredicto'] == 'no_integrar'

# P2-2 de nj-calidad y de nj-auditoria: M baja a costa de más líneas por sin_cita. La guarda de G por réplica no lo ve;
# la de M y G juntas, sí: la suma de pares con cita_corta o sin_cita debe BAJAR respecto de la base (4).
for G, quiere in (((5, 5, 5), 'no_integrar'),                       # nj-auditoria y nj-calidad: suma 15
                  ((3, 3, 3), 'no_integrar'),                       # nj-calidad: suma 9
                  ((2, 2, 1), 'no_integrar'),                       # nj-auditoria: suma 5
                  ((1, 2, 1), 'no_integrar'),                       # sustitución pura 1:1 (cita_corta -> sin_cita): suma 4, no baja
                  ((1, 1, 1), 'integrar'),                          # suma 3: baja
                  ((1, 1, 0), 'integrar'),                          # G igual que la base y M a 0: suma 2
                  ((0, 0, 0), 'integrar')):
    r = decidir(BASE, tres((0, 0, 0), G))
    assert r['veredicto'] == quiere, (G, r['veredicto'], r['motivos'])
    assert (r['terna']['cumple_MG'] is False) == (quiere == 'no_integrar' and sum(G) >= 4), (G, r['terna'])
    if quiere == 'no_integrar':
        assert 'M y G juntas' in motivos_de(r), (G, r['motivos'])
r = decidir(BASE, tres((0, 0, 0), (5, 5, 5)))
assert r['terna']['cumple_G'] is True and r['terna']['cumple_MG'] is False, r['terna']      # G por réplica pasa; M y G, no
# la suma cuenta pares distintos: un par con cita_corta y sin_cita a la vez cuenta uno (MG), no dos
una_vez = tres((0, 0, 0), (1, 1, 1)); una_vez[0].update(M=0, G=1, MG=1)
assert decidir(BASE, una_vez)['terna']['MG_suma'] == 3

# P2-1 de nj-calidad y de nj-auditoria: la precondición pide M >= 1 en 2 de 3 réplicas de la base, y la regla da su azar
for M, lanza_ in (((0, 0, 0), False), ((0, 0, 1), False), ((1, 0, 0), False), ((0, 1, 1), True), ((1, 1, 1), True), ((3, 0, 2), True)):
    r = decidir(tres(M, (1, 1, 0)), tres((0, 0, 0), (0, 0, 0)))
    assert (r['veredicto'] != 'no_lanzar') == lanza_, (M, r['veredicto'], r['motivos'])
    if not lanza_ and sum(M) > 0:
        assert 'réplicas de la base' in motivos_de(r), r['motivos']
r = decidir(tres((0, 0, 0), (1, 1, 0)), tres((0, 0, 0), (0, 0, 0)))
assert r['veredicto'] == 'no_lanzar' and 'M' in r['motivos'][0] and r['azar'] is None, r
# el azar de ganar sin efecto se calcula con la base real (no con el pool): empírico (réplicas en 0 / 3)^3 y Poisson e^-(suma de M)
a = decidir(BASE, tres((0, 0, 0), (0, 0, 0)))['azar']
assert math.isclose(a['empirico'], (1 / 3) ** 3) and round(a['empirico'], 3) == 0.037, a
assert math.isclose(a['poisson'], math.exp(-2)) and round(a['poisson'], 3) == 0.135, a
a = decidir(tres((1, 1, 1), (0, 0, 0)), tres((0, 0, 0), (0, 0, 0)))['azar']
assert a['empirico'] == 0 and round(a['poisson'], 3) == 0.050, a
a = decidir(tres((3, 0, 2), (0, 0, 0)), tres((0, 0, 0), (0, 0, 0)))['azar']
assert math.isclose(a['empirico'], (1 / 3) ** 3) and math.isclose(a['poisson'], math.exp(-5)), a

# P2-3 de nj-auditoria: cita_no_literal y cifra_sin_respaldo NO deciden (nj-calidad: un tope sin ruido propio sería arbitrario), pero
# salen en `decidir` por réplica y en suma, para la base y la terna, para que el anuncio los cite
base_nl = tres((0, 1, 1), (1, 1, 0), nl=(1, 0, 2), cifra=(0, 3, 1))
r = decidir(base_nl, tres((0, 0, 0), (0, 0, 0), nl=(9, 9, 9), cifra=(9, 9, 9)))
assert r['veredicto'] == 'integrar' and r['motivos'] == [], r                      # valores muy altos: no cambian el veredicto
assert r['base']['cita_no_literal_por_replica'] == [1, 0, 2] and r['base']['cita_no_literal_suma'] == 3, r['base']
assert r['base']['cifra_sin_respaldo_por_replica'] == [0, 3, 1] and r['base']['cifra_sin_respaldo_suma'] == 4, r['base']
assert r['terna']['cita_no_literal_por_replica'] == [9, 9, 9] and r['terna']['cifra_sin_respaldo_suma'] == 27, r['terna']
assert not any(k.startswith('umbral_c') for k in r), [k for k in r if k.startswith('umbral_')]    # sin umbrales de literalidad
# y el azar da la mayor de las dos cifras, que es la que manda en el anuncio (un empírico de 0 % no es «sin azar»)
a = decidir(tres((1, 1, 1), (0, 0, 0)), tres((0, 0, 0), (0, 0, 0)))['azar']
assert a['empirico'] == 0 and a['mayor'] == a['poisson'], a
assert decidir(BASE, tres((0, 0, 0), (0, 0, 0)))['azar']['mayor'] == decidir(BASE, tres((0, 0, 0), (0, 0, 0)))['azar']['poisson']
a = decidir(tres((3, 0, 2), (0, 0, 0)), tres((0, 0, 0), (0, 0, 0)))['azar']
assert a['mayor'] == a['empirico'] and a['mayor'] > a['poisson'], a

# base sin el texto de las líneas (o sin `quitadas`): no se lanza, no se aborta (P3-3 de nj-calidad)
r = decidir(tres((0, 1, 1), (1, 1, 0), sin_texto=['x']), tres((0, 0, 0), (0, 0, 0)))
assert r['veredicto'] == 'no_lanzar' and 'base' in motivos_de(r) and r['azar'] is None, r
# validez de la terna: una réplica sin texto de las líneas, o inválida, no deja veredicto
assert decidir(BASE, tres((0, 0, 0), (0, 0, 0), sin_texto=['x']))['veredicto'] == 'invalida'
assert decidir(BASE, tres((0, 0, 0), (0, 0, 0), valida=False))['veredicto'] == 'invalida'
sq = tres((0, 0, 0), (0, 0, 0)); sq[1]['sin_quitadas'] = ['x']
assert decidir(BASE, sq)['veredicto'] == 'invalida'
# suelo: las tres réplicas por debajo de 45
assert decidir(BASE, tres((0, 0, 0), (0, 0, 0), aciertos=(44, 44, 40)))['veredicto'] == 'no_integrar'
assert decidir(BASE, tres((0, 0, 0), (0, 0, 0), aciertos=(44, 50, 50)))['veredicto'] == 'integrar'

# --- 3. estables: aprobados en 1 o menos de 3 y atribuibles al redactor ---
def est(*casos_por_replica):
    return tuple(dict(c) for c in casos_por_replica)

nuevo = tres((0, 0, 0), (0, 0, 0), estables=est({'a': 'auditoria', 'b': 'emitida'}, {'a': 'auditoria', 'b': 'emitida'}, {}))
r = decidir(BASE, nuevo)
assert r['terna']['estables_perdidos_atribuibles'] == ['a', 'b'], r['terna']       # dos casos perdidos en 2 de 3
assert r['veredicto'] == 'no_integrar' and r['terna']['cumple_estables'] is False
# solo se atribuye al prompt lo que se juzga del texto del redactor: etapas auditoria y emitida. Las previas (fecha, norma,
# artículo, verificador, técnica) y las que no son del texto (no_respondible, indeterminada) se informan, no cuentan
previo = tres((0, 0, 0), (0, 0, 0), estables=est({'a': 'norma', 'b': 'no_respondible'}, {'a': 'articulo', 'b': 'indeterminada'}, {}))
r = decidir(BASE, previo)
assert r['terna']['estables_perdidos'] != {} and r['terna']['estables_perdidos_atribuibles'] == [], r['terna']
assert r['veredicto'] == 'integrar'
# un caso con una sola réplica no aprobada (2 de 3 aprobadas) no está perdido
una = tres((0, 0, 0), (0, 0, 0), estables=est({'a': 'auditoria'}, {}, {}))
assert decidir(BASE, una)['terna']['estables_perdidos'] == {}
# un estable que la base ya perdía (2 de 3 no aprobadas) no se atribuye a este cambio, pero se informa
base_con = tres((0, 1, 1), (1, 1, 0), estables=est({'a': 'auditoria'}, {'a': 'auditoria'}, {}))
mal = tres((0, 0, 0), (0, 0, 0), estables=est({'a': 'auditoria', 'b': 'auditoria'}, {'a': 'auditoria', 'b': 'auditoria'}, {}))
r = decidir(base_con, mal)
assert r['terna']['estables_perdidos_atribuibles'] == ['b'] and r['terna']['estables_perdidos_ya_en_la_base'] == ['a'], r['terna']
assert r['veredicto'] == 'integrar'
# todos los motivos de un no_integrar quedan escritos
r = decidir(BASE, tres((0, 1, 0), (0, 6, 0), aciertos=(40, 40, 40)))
assert len(r['motivos']) == 4, r['motivos']   # M, G (6 > 5), M y G juntas (7 >= 4) y suelo

# --- 4. cifras base sobre los informes guardados (sin API), contando abstenciones y quitadas de las respuestas ---
rutas = sorted(glob.glob('eval/resultados/*-07cd1ca1-*-r[123].json'))
assert len(rutas) == 3, rutas
lote = leer(rutas)
(clave, v), = lote.items()
assert v['revision'].startswith('0aed238d')
assert [f['M'] for f in v['replicas']] == [0, 1, 1] and v['terna']['M_peor'] == 1
assert [f['M_abstencion'] for f in v['replicas']] == [0, 1, 0] and [f['M_respuesta'] for f in v['replicas']] == [0, 0, 1]
assert v['replicas'][2]['M_casos'] == ['pre-lau-nulidad'] and v['replicas'][1]['M_casos'] == ['pre-lpac-dudas']
assert [f['G'] for f in v['replicas']] == [1, 1, 0] and v['terna']['G_peor'] == 1
assert v['replicas'][0]['G_casos'] == ['lit-rgpd-menores']
assert v['terna']['validas'] and v['terna']['estables_perdidos'] == {}
assert all(f['sin_quitadas'] == [] for f in v['replicas'])
assert decidir(v['replicas'], v['replicas'])['veredicto'] == 'no_integrar'      # la misma terna: M peor 1
# M y G juntas, cita_no_literal y cifra_sin_respaldo en los tres lotes con texto (ilustración histórica; la base real es la terna 1)
for pref, M, G, MG, nl, cifra in (('07cd1ca1', [0, 1, 1], [1, 1, 0], [1, 2, 1], 1, 6),
                                  ('e975eb40', [2, 3, 2], [0, 2, 5], [2, 4, 7], 4, 2),
                                  ('eb1d8e3f', [1, 1, 0], [2, 0, 1], [2, 1, 1], 1, 0)):
    (_, w), = leer(sorted(glob.glob('eval/resultados/*-%s-*-r[123].json' % pref))).items()
    assert [f['M'] for f in w['replicas']] == M and [f['G'] for f in w['replicas']] == G, (pref, [f['M'] for f in w['replicas']], [f['G'] for f in w['replicas']])
    assert [f['MG'] for f in w['replicas']] == MG, (pref, [f['MG'] for f in w['replicas']])
    assert (w['terna']['cita_no_literal_suma'], w['terna']['cifra_sin_respaldo_suma']) == (nl, cifra), (pref, w['terna'])
# con la base real 07cd1ca1 y filas reales, los contraejemplos de los revisores: M a 0 y G alta, y la base [0,0,1] ya no se lanza
real = v['replicas']
def con(filas, cambios):
    return [dict(f, **cambios[f['replica']]) if f['replica'] in cambios else dict(f) for f in filas]
alta = con(real, {n: dict(M=0, G=5, MG=5) for n in (1, 2, 3)})
assert decidir(real, alta)['veredicto'] == 'no_integrar' and decidir(real, alta)['terna']['cumple_G'] is True
sust = con(real, {n: dict(M=0, G=g, MG=g) for n, g in ((1, 1), (2, 2), (3, 1))})
assert decidir(real, sust)['veredicto'] == 'no_integrar'
base001 = con(real, {1: dict(M=0), 2: dict(M=0), 3: dict(M=1)})
assert decidir(base001, con(real, {n: dict(M=0, G=0, MG=0) for n in (1, 2, 3)}))['veredicto'] == 'no_lanzar'
buena = con(real, {n: dict(M=0, G=g, MG=g) for n, g in ((1, 1), (2, 1), (3, 0))})
assert decidir(real, buena)['veredicto'] == 'integrar'
# una respuesta sin `quitadas` hace la réplica inválida para esta regla (no se supone 0)
r3 = json.loads(Path(rutas[2]).read_bytes())
r3['respuestas'] = [dict((k, x[k]) for k in x if k != 'quitadas') if x['kind'] == 'answer' and i == 0 else x
                    for i, x in enumerate(r3['respuestas'])]
f = L['fila_citas'](r3)
assert len(f['sin_quitadas']) == 1 and not f['sin_texto'], f['sin_quitadas']
# y una línea retirada por cita_corta en una respuesta suma un par a M, y otra por sin_cita, uno a G
r3 = json.loads(Path(rutas[2]).read_bytes())
base3 = L['fila_citas'](r3)
sin = next(x for x in r3['respuestas'] if x['kind'] == 'answer' and not x['quitadas'])
sin['quitadas'] = ['cita_corta', 'sin_cita']
f = L['fila_citas'](r3)
assert f['M'] == base3['M'] + 1 and f['G'] == base3['G'] + 1 and sin['caseId'] in f['M_casos'] and sin['caseId'] in f['G_casos']
assert f['MG'] == base3['MG'] + 1                     # un par con las dos cuenta una vez en M y G juntas
# y una línea por cita_no_literal o cifra_sin_respaldo en una respuesta suma a esos descriptivos, en las dos vías
sin['quitadas'] = ['cita_no_literal', 'cifra_sin_respaldo', 'cifra_sin_respaldo']
f = L['fila_citas'](r3)
assert f['cita_no_literal_lineas'] == base3['cita_no_literal_lineas'] + 1
assert f['cifra_sin_respaldo_lineas'] == base3['cifra_sin_respaldo_lineas'] + 2
# descriptivo: casos de abstención esperada que responden (el prompt podría hacer sobrevivir una línea)
assert isinstance(f['esperadas_respondidas'], list)

print('prueba_lineas_citas: ok')
