"""Pruebas de norma-titulo.py, sin API ni red. Desde la raíz del repo: python3 -IB <este archivo>.
Dobles construidos a mano para la regla de decisión, un informe real de 9822d9af (tracked, anterior a las 23:24 del 18/12) modificado
en memoria para el lector por réplica, y las cifras de las nueve ternas guardadas del azar."""
import copy
import glob
import json
import runpy
import tempfile
from pathlib import Path

L = runpy.run_path(str(Path(__file__).with_name('norma-titulo.py')))
decidir, fila_norma, azar, leer, OBJ, LPAC, EMB = (L[k] for k in ('decidir', 'fila_norma', 'azar', 'leer', 'OBJETIVOS', 'LPAC', 'EMB'))
S, R = OBJ
assert OBJ == ('turn-lpac-silencio', 'lit-lpac-resolver') and len(LPAC) == 9 and set(OBJ) <= set(LPAC)
assert L['PERDIDAS_MAX'] == 3 and L['SUELO'] == 45 and L['MIN_REPRODUCE'] == 0.90


def rep(n, dentro=(S, R), sin_norma=(), lpac=(), valida=True, aciertos=55, estables=None, aprobados=()):
    return dict(replica=n, valida=valida, aciertos=aciertos, N=len(dentro),
                objetivos={i: dict(dentro=i in dentro, etapa='emitida', aprobado=i in aprobados, p0=[]) for i in OBJ},
                sin_norma=list(sin_norma), lpac_fuera=list(lpac), estables_no_aprobados=dict(estables or {}), costeEur=0.19,
                concurrencia=1)


def tres(**k):
    return [rep(i, **k) for i in (1, 2, 3)]


def repro(entra=((S, 2), (R, 3)), sale=(), sale_aprobado=(), reproduce=1.0, cambiadas=((S, 2), (R, 3)), base_igual=0.98, no_repro=()):
    return dict(fraccion_base_igual=base_igual, casos_no_reproducidos=list(no_repro),norma_entra=[list(x) for x in entra], norma_sale=[list(x) for x in sale],
                bloque_oro_sale_de_aprobado=[list(x) for x in sale_aprobado], fraccion_reproduce=reproduce,
                cambiadas_con_oro=[list(x) for x in cambiadas], cambiadas_sin_oro=[])


# base como 9822d9af: la peor réplica no tiene ninguno de los dos
BASE = [rep(1), rep(2, dentro=(R,)), rep(3, dentro=())]
ok = tres()
r = decidir(BASE, ok, repro())
assert r['veredicto'] == 'integrar' and r['motivos'] == [] and r['N_peor'] == 2 and r['N_base_peor'] == 0, r
assert r['casos_objetivo_ganados_por_reproduccion'] == sorted(OBJ) and r['reproduccion_valida'], r

# --- N: la peor réplica (lo peor de 3) debe tener los dos ---
r = decidir(BASE, [rep(1), rep(2, dentro=(S,)), rep(3)], repro())
assert r['veredicto'] == 'no_integrar' and r['N_por_replica'] == [2, 1, 2] and r['motivos'][0].startswith('N:'), r
# --- precondición: si la base ya los tiene en las tres, no se lanza ---
assert decidir(tres(), ok, repro())['veredicto'] == 'no_lanzar'
# --- sin reproducción (o que no reproduce) no puede integrar: el azar de N es alto ---
r = decidir(BASE, ok)
assert r['veredicto'] == 'no_concluyente' and not r['reproduccion_valida'] and r['motivos'][0].startswith('reproducción:'), r
r = decidir(BASE, ok, repro(reproduce=0.89))
assert r['veredicto'] == 'no_concluyente' and not r['reproduccion_valida'], r
assert decidir(BASE, ok, repro(reproduce=0.90, base_igual=0.90))['veredicto'] == 'integrar'
# orientación (P2-2 de nj-calidad): la variante debe repetir el informe tanto o más que la base; intercambiadas, no vale
r = decidir(BASE, ok, repro(reproduce=0.98, base_igual=1.0))
assert r['veredicto'] == 'no_concluyente' and not r['reproduccion_valida'] and 'invertida' in r['motivos'][0], r
assert decidir(BASE, ok, repro(reproduce=1.0, base_igual=1.0))['veredicto'] == 'integrar'     # el arreglo no mueve nada: igual vale
assert decidir(BASE, ok, repro(reproduce=0.95, base_igual=0.95))['veredicto'] == 'integrar'
r = decidir(BASE, ok, repro(reproduce=0.95, base_igual=0.96))
assert r['veredicto'] == 'no_concluyente' and r['fraccion_reproduce'] == 0.95 and r['fraccion_base_igual'] == 0.96, r
# la reproducción no mueve ningún par de los dos casos: N a 2 puede ser azar (31 %)
r = decidir(BASE, ok, repro(entra=(('lit-otro', 1),), cambiadas=(('lit-otro', 1),)))
assert r['veredicto'] == 'no_concluyente' and 'azar' in r['motivos'][0], r
assert decidir(BASE, ok, repro(entra=(), cambiadas=()))['veredicto'] == 'no_concluyente'
assert decidir(BASE, ok, repro(entra=((R, 3),)))['veredicto'] == 'integrar'          # basta un par de uno de los dos
# --- validez ---
assert decidir(BASE, [rep(1), rep(2, valida=False), rep(3)], repro())['veredicto'] == 'invalida'
try:
    decidir(BASE, [rep(1), rep(2)], repro())
    raise SystemExit('debía fallar con una réplica que falta')
except ValueError:
    pass
try:
    decidir([rep(1, valida=False), rep(2), rep(3)], ok, repro())
    raise SystemExit('debía fallar con una base inválida')
except ValueError:
    pass
# --- norma_sale: casos con la norma fuera en 2 de 3 réplicas que la base no tenía; 3 es ruido histórico, 4 falla ---
perd = lambda *cs: [rep(1, sin_norma=cs), rep(2, sin_norma=cs), rep(3)]
assert decidir(BASE, perd('a', 'b', 'c'), repro())['veredicto'] == 'integrar'
r = decidir(BASE, perd('a', 'b', 'c', 'd'), repro())
assert r['veredicto'] == 'no_integrar' and any(m.startswith('norma_sale:') for m in r['motivos']) and r['perdidas_norma'] == list('abcd'), r
# una sola réplica fuera no es «peor de 3»; y los que la base ya perdía no cuentan
assert decidir(BASE, [rep(1, sin_norma='abcde'), rep(2), rep(3)], repro())['veredicto'] == 'integrar'
base_mala = [rep(i, dentro=(), sin_norma=('a', 'b')) for i in (1, 2, 3)]
assert decidir(base_mala, perd('a', 'b', 'c', 'd'), repro())['veredicto'] == 'integrar'     # a y b ya los perdía la base: quedan 2
# --- reproducción determinista: sale la norma esperada de un par, o un bloque oro de un par aprobado ---
r = decidir(BASE, ok, repro(sale=(('lit-x', 1),)))
assert r['veredicto'] == 'no_integrar' and any(m.startswith('reproducción: sale') for m in r['motivos']), r
r = decidir(BASE, ok, repro(sale_aprobado=(('lit-x', 2),)))
assert r['veredicto'] == 'no_integrar', r
assert decidir(BASE, ok)['veredicto'] == 'no_concluyente'                              # sin reproducción no hay pérdidas que ver, pero tampoco integra
# --- estables: 2 o más atribuibles; sin reproducción se atribuyen todos; con ella, solo los que el arreglo movió ---
est = lambda *cs: [rep(i, estables={c: 'norma' for c in cs}) for i in (1, 2, 3)]
r = decidir(BASE, est('e1', 'e2'), repro(cambiadas=((S, 2), ('e1', 1), ('e2', 2)), entra=((S, 2),)))
assert r['veredicto'] == 'no_integrar' and r['estables_atribuibles'] == ['e1', 'e2'], r
r = decidir(BASE, est('e1', 'e2'), repro(cambiadas=((S, 2), ('e1', 1))))
assert r['veredicto'] == 'integrar' and r['estables_perdidos'] == ['e1', 'e2'] and r['estables_atribuibles'] == ['e1'], r
r = decidir(BASE, est('e1', 'e2'))                                                      # sin reproducción: todo se atribuye
assert r['veredicto'] == 'no_integrar' and r['estables_atribuibles'] == ['e1', 'e2'], r
base_e1 = [rep(i, dentro=(), estables={'e1': 'x'}) for i in (1, 2, 3)]
r = decidir(base_e1, est('e1', 'e2'), repro(cambiadas=((S, 2), ('e1', 1), ('e2', 2))))
assert r['veredicto'] == 'integrar' and r['estables_atribuibles'] == ['e2'], r         # e1 ya lo perdía la base
# aprobados en 1 o menos de 3: perdido en 2 réplicas cuenta, en 1 no
dos = lambda *cs: [rep(1, estables={c: 'norma' for c in cs}), rep(2, estables={c: 'norma' for c in cs}), rep(3)]
una = lambda *cs: [rep(1, estables={c: 'norma' for c in cs}), rep(2), rep(3)]
assert decidir(BASE, dos('e1', 'e2'), repro())['estables_perdidos'] == ['e1', 'e2']
assert decidir(BASE, una('e1', 'e2'), repro())['estables_perdidos'] == [] and decidir(BASE, una('e1', 'e2'), repro())['veredicto'] == 'integrar'
# pares que la variante no repite (hasta el 10 %): sus casos se atribuyen, aunque `contar` no los vea cambiados
r = decidir(BASE, est('e1', 'e2'), repro(cambiadas=((S, 2),), entra=((S, 2),), no_repro=('e2',)))
assert r['estables_atribuibles'] == ['e2'] and 'e2' in r['casos_atribuibles'] and r['veredicto'] == 'integrar', r
r = decidir(BASE, est('e1', 'e2'), repro(cambiadas=((S, 2),), entra=((S, 2),), no_repro=('e1', 'e2')))
assert r['veredicto'] == 'no_integrar' and r['estables_atribuibles'] == ['e1', 'e2'], r
# --- suelo ---
assert decidir(BASE, tres(aciertos=44), repro())['veredicto'] == 'no_integrar'
assert decidir(BASE, [rep(1, aciertos=44), rep(2, aciertos=50), rep(3, aciertos=50)], repro())['veredicto'] == 'integrar'

# --- lector por réplica sobre un informe real de 9822d9af, modificado en memoria ---
rutas = sorted(glob.glob('eval/resultados/*-9822d9af-*-r1.json'))
assert len(rutas) == 1 and Path(rutas[0]).name < '2026-12-18T22-24', rutas
real = json.loads(Path(rutas[0]).read_bytes())
f = fila_norma(real)
assert f['N'] == 2 and f['valida'] and all(o['dentro'] for o in f['objetivos'].values()) and f['concurrencia'] == 1, f
assert not (set(f['sin_norma']) & {c for c in EMB['casos'] if c.startswith(('sin-', 'der-'))}), 'los casos sin oro no entran'
mod = copy.deepcopy(real)
for x in mod['respuestas']:
    if x['caseId'] == S:                                                             # saca la norma esperada de candidatas y de bloques
        x['candidatasPipeline'] = [n for n in x['candidatasPipeline'] if n != 'BOE-A-2015-10565']
        x['bloquesPrevios'] = [b for b in x['bloquesPrevios'] if not b.startswith('BOE-A-2015-10565')]
fm = fila_norma(mod)
assert fm['N'] == 1 and not fm['objetivos'][S]['dentro'] and fm['objetivos'][R]['dentro'], fm
# solo `bloquesPrevios` basta («o en las 8 evidencias»): la norma queda en los bloques aunque salga de las candidatas
solo = copy.deepcopy(real)
for x in solo['respuestas']:
    if x['caseId'] == S:
        x['candidatasPipeline'] = [n for n in x['candidatasPipeline'] if n != 'BOE-A-2015-10565']
assert fila_norma(solo)['objetivos'][S]['dentro'] is True
# un par ajeno con `fecha_por_precisar` y sin candidatas ni bloques es etapa «fecha»: no cuenta como norma fuera
ajeno = next(x['caseId'] for x in real['respuestas'] if x['caseId'] in EMB['responden'] and x['caseId'] not in OBJ and x['kind'] == 'answer')
fecha = copy.deepcopy(real)
for x in fecha['respuestas']:
    if x['caseId'] == ajeno:
        x.update(reason='fecha_por_precisar', candidatasPipeline=[], bloquesPrevios=[])
sin = copy.deepcopy(fecha)
for x in sin['respuestas']:
    if x['caseId'] == ajeno:
        x.pop('reason')
assert ajeno in fila_norma(sin)['sin_norma'] and ajeno not in fila_norma(fecha)['sin_norma']

# --- cifras de las nueve ternas guardadas (anteriores a las 23:24 del 18/12) ---
HEX = '75c99080 ea1bea78 16f93923 b64091cb 05cb1c0f e975eb40 eb1d8e3f 07cd1ca1 9822d9af'.split()
informes = sorted(a for h in HEX for a in glob.glob('eval/resultados/*-%s-*-r[123].json' % h))
assert len(informes) == 27 and all(Path(a).name < '2026-12-18T22-24' for a in informes)
lotes = leer(informes)
b = next(v for k, v in lotes.items() if '-9822d9af-' in k)
assert b['N_por_replica'] == [2, 1, 0] and b['N_peor'] == 0 and abs(b['costeEur'] - sum(f['costeEur'] for f in b['replicas'])) < 1e-9
a = azar(lotes)
assert a['N_peor_por_lote'] == {0: 1, 1: 5, 2: 3} and a['azar_N_peor_2_empirico'] == '3 de 9', a
assert a['pares_objetivo_con_la_norma_fuera'] == {S: '8 de 27', R: '1 de 27'} and a['azar_N_peor_2_por_modelo'] == 0.3112, a
assert a['norma_sale_pares_ordenados'] == {0: 30, 1: 22, 2: 12, 3: 8} and a['frecuencia_por_encima_del_umbral'] == '0 de 72', a
assert a['N_peor_de_cada_lote'] == {'75c99080': 1, 'ea1bea78': 1, '16f93923': 2, 'b64091cb': 1, '05cb1c0f': 1, 'e975eb40': 1,
                                    'eb1d8e3f': 2, '07cd1ca1': 2, '9822d9af': 0}, a

# --- una respuesta sin traza falla cerrado, con mensaje legible ---
sin_traza = copy.deepcopy(real)
for x in sin_traza['respuestas']:
    if x['caseId'] == R:
        del x['bloquesPrevios']
try:
    fila_norma(sin_traza)
    raise SystemExit('debía fallar sin traza')
except ValueError as e:
    assert 'indeterminada' in str(e) or 'sin traza' in str(e), e

# --- la reproducción está atada al lote que se decide ---
cargar = L['cargar_cambiadas']
informes9822 = sorted(glob.glob('eval/resultados/*-9822d9af-*-r[123].json'))
informes07cd = sorted(glob.glob('eval/resultados/*-07cd1ca1-*-r[123].json'))
assert len(informes9822) == len(informes07cd) == 3


def filas_de(informes, mueve=None):
    """Filas como las de busqueda_v2.ts. `mueve=(caso, réplica)` quita la Ley 39/2015 de las candidatas y los bloques de ese par
    (así sería la búsqueda sin el arreglo: `base`); sin `mueve`, repite el informe (la `variante`, el árbol que generó el lote)."""
    filas = []
    for ruta in informes:
        r = json.loads(Path(ruta).read_bytes())
        aprobados = {v['caseId']: v['aprobado'] for v in r['veredictos']}
        for x in r['respuestas']:
            if x.get('planEfectivo'):
                cand, blo = list(x['candidatasPipeline']), list(x['bloquesPrevios'])
                if mueve == (x['caseId'], r['replica']):
                    cand, blo = [n for n in cand if n != 'BOE-A-2015-10565'], [b for b in blo if not b.startswith('BOE-A-2015-10565')]
                filas.append(dict(caseId=x['caseId'], replica=r['replica'], aprobado=aprobados.get(x['caseId']),
                                  candidatasPipeline=x['candidatasPipeline'], bloquesPrevios=x['bloquesPrevios'], searches=[],
                                  control=dict(candidatas=True, bloques=True), ocho=dict(candidatas=cand, bloques=blo, consultas=[])))
    return filas


def al_inv_casos(a):
    return a['casos_no_reproducidos']


def escribir(carpeta, nombre, lote, filas):
    ruta = Path(carpeta, nombre)
    ruta.write_text(json.dumps({'lote': lote, 'filas': filas}))
    return str(ruta)


lote9822 = json.loads(Path(informes9822[0]).read_bytes())['lote']
lote07cd = json.loads(Path(informes07cd[0]).read_bytes())['lote']
with tempfile.TemporaryDirectory() as d:
    base = filas_de(informes9822)
    # orientación real: el lote lo generó el árbol con el arreglo; la variante lo repite y la base (sin arreglo) pierde la norma en un par
    ok_v, ok_b = escribir(d, 'v.json', lote9822, base), escribir(d, 'b.json', lote9822, filas_de(informes9822, mueve=(S, 1)))
    al = cargar(ok_b, ok_v, '9822d9af', informes9822)
    assert al['norma_entra'] == [[S, 1]] and al['norma_sale'] == [] and al['pares'] == len(base), al
    assert al['fraccion_reproduce'] == 1.0 and al['fraccion_base_igual'] == (len(base) - 1) / len(base) and al['casos_no_reproducidos'] == [], al
    assert decidir(BASE, ok, al)['reproduccion_valida'] is True and S in decidir(BASE, ok, al)['casos_atribuibles']
    assert al_inv_casos(cargar(ok_v, ok_b, '9822d9af', informes9822)) == [S]
    # intercambiadas (o un lote medido sin el arreglo, como el de nj-fuentes): la reproducción no vale y no puede integrar
    al_inv = cargar(ok_v, ok_b, '9822d9af', informes9822)
    assert al_inv['fraccion_reproduce'] < al_inv['fraccion_base_igual'], al_inv
    r = decidir(BASE, ok, al_inv)
    assert r['veredicto'] == 'no_concluyente' and not r['reproduccion_valida'] and 'invertida' in r['motivos'][0], r
    # reproducción de otro lote (la de otra terna): no se acepta, ni por el nombre del lote ni por los pares
    otro = escribir(d, 'o.json', lote07cd, filas_de(informes07cd))
    for malas in ((otro, otro), (ok_b, otro), (otro, ok_v)):
        try:
            cargar(*malas, '9822d9af', informes9822)
            raise SystemExit('debía rechazar la reproducción de otro lote')
        except ValueError as e:
            assert 'otro lote' in str(e), e
    # mismo nombre de lote pero filas de otro lote, un par que falta o candidatas distintas de las del informe
    for filas in (filas_de(informes07cd), base[1:], base[:-1] + [base[0]], base + [base[0]], [dict(base[0], candidatasPipeline=['BOE-X'])] + base[1:]):
        try:
            cargar(escribir(d, 'x.json', lote9822, filas), ok_v, '9822d9af', informes9822)
            raise SystemExit('debía rechazar filas que no son las del lote')
        except ValueError as e:
            assert 'filas' in str(e), e
try:                                                                       # el prefijo del lote debe ser el de los informes
    cargar(ok_b, ok_v, '07cd1ca1', informes9822)
    raise SystemExit('debía rechazar un lote distinto del de los informes')
except ValueError as e:
    assert 'informes de la reproducción' in str(e), e
try:                                                                       # faltan réplicas del lote: no se acepta una reproducción parcial
    cargar(ok_b, ok_v, '9822d9af', informes9822[:2])
    raise SystemExit('debía rechazar una reproducción con réplicas que faltan')
except ValueError as e:
    assert 'informes de la reproducción' in str(e), e
print('prueba_norma_titulo: ok')
