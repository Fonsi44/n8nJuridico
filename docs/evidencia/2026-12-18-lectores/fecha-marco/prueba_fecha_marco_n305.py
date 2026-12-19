"""Pruebas de fecha-marco-n305.py con filas sintéticas (sin informes reales, sin API). Desde la raíz del repo:
python3 -IB docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_fecha_marco_n305.py
"""
import copy
import runpy
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
N = runpy.run_path(str(AQUI / 'fecha-marco-n305.py'))
FM = N['FM']
decidir, OBJ, REF = N['decidir'], N['OBJETIVOS'], N['REF_OBJETIVOS']
A, B = OBJ


def fila(rep, **kw):
    """Fila sintética de una réplica; `kw` se guarda en `_kw` para que `con` pueda cambiar un campo sin perder los otros."""
    a = dict(F=(), fuera=(), vigencia=(), ref=None, ref_ok=(True, True), p0=(False, False), aciertos=55, estables=(), valida=True)
    a.update(kw)
    objetivos = {i: {'etapa': 'x', 'aprobado': False, 'p0': ['p0'] if a['p0'][k] else [], 'reason': None, 'refDate': None,
                     'ref_observada': REF[i] if a['ref_ok'][k] is not None else None, 'ref_ok': a['ref_ok'][k]} for k, i in enumerate(OBJ)}
    return {'replica': rep, 'valida': a['valida'], 'aciertos': a['aciertos'], 'F': list(a['F']), 'fuera': list(a['fuera']),
            'vigencia': list(a['vigencia']), 'ref': dict(a['ref'] if a['ref'] is not None else {'c1': '2020-01-01', 'c2': '2021-02-02'}),
            'objetivos': objetivos, 'estables_no_aprobados': list(a['estables']), '_kw': kw}


def tres(**kw):
    return [fila(r, **kw) for r in (1, 2, 3)]


def con(filas, k, **kw):
    f = list(filas)
    f[k] = fila(f[k]['replica'], **{**f[k]['_kw'], **kw})
    return f


def motivos(res):
    return [m.split(':')[0] for m in res['motivos']]


# --- 1. base con F = 0 (el caso real de la segunda terna): `decidir` de fecha-marco.py da no_lanzar; este lector decide ---
base0 = tres()
assert FM['decidir'](base0, tres())['veredicto'] == 'no_lanzar'
r = decidir(base0, tres())
assert (r['veredicto'], r['motivos'], r['F_base_peor'], r['F_peor']) == ('integrar', [], 0, 0)
assert r['ref_distintas'] == [] and r['estables_atribuibles'] == [] and r['P0_objetivos_por_replicas'] == {A: 0, B: 0}

# --- 2. cada guarda, una a una, da no_integrar con su motivo ---
def uno(nueva, esperado, base=base0):
    r = decidir(base, nueva)
    assert r['veredicto'] == 'no_integrar' and motivos(r) == esperado, (r['veredicto'], r['motivos'], esperado)
    return r

uno(con(tres(), 1, F=[A]), ['F'])                                            # un objetivo vuelve a abstenerse por fecha en una réplica
uno(con(tres(), 2, F=[A, B]), ['F'])
uno(con(tres(), 0, fuera=['x1']), ['fuera'])
uno(con(tres(), 0, vigencia=['x2']), ['vigencia'])
uno(con(tres(), 2, fuera=['x1']), ['fuera'])                                    # en cualquier réplica, también la tercera
uno(con(tres(), 2, vigencia=['x2']), ['vigencia'])
uno(con(tres(), 1, ref_ok=(True, False)), ['refDate_objetivos'])                # el segundo objetivo también
uno(con(tres(), 1, ref_ok=(None, True)), ['refDate_objetivos'])
assert decidir(tres(F=[A]) [:1] + tres()[1:], tres())['F_base_peor'] == 1                                     # la peor réplica de la base, no la mejor
assert decidir(tres(F=[A, B]), tres())['F_base_peor'] == 2
uno(con(tres(), 1, ref={'c1': '2020-01-01', 'c2': '2022-02-02'}), ['refDate'])            # la refDate de un caso fuera cambia respecto de la base
uno(con(tres(), 1, ref_ok=(False, True)), ['refDate_objetivos'])
uno(con(tres(), 1, ref_ok=(True, None)), ['refDate_objetivos'])
uno(con(con(tres(), 0, p0=(True, False)), 1, p0=(True, False)), ['P0'])           # el mismo objetivo con P0 en dos réplicas
assert decidir(base0, con(con(tres(), 0, p0=(True, False)), 1, p0=(False, True)))['veredicto'] == 'integrar'   # uno en cada objetivo: 1 y 1, se informa
assert decidir(base0, con(tres(), 0, p0=(True, True)))['veredicto'] == 'integrar'                            # 1 de 3 se informa
uno([fila(r, aciertos=44) for r in (1, 2, 3)], ['suelo'])
assert decidir(base0, con(tres(aciertos=44), 1, aciertos=45))['veredicto'] == 'integrar'                      # una réplica en 45 basta

# estables: atribuible = perdido en 2 de 3 réplicas, que la base no perdía y cuya refDate cambió (o es un objetivo)
nueva = tres(); nueva[0]['estables_no_aprobados'] = ['c1', 'c2']; nueva[1]['estables_no_aprobados'] = ['c1', 'c2']
sin_cambio = decidir(base0, nueva)
assert sin_cambio['estables_perdidos'] == ['c1', 'c2'] and sin_cambio['estables_atribuibles'] == [] and sin_cambio['veredicto'] == 'integrar'  # pérdida sin refDate nueva: se informa
nueva2 = copy.deepcopy(nueva)
for f in nueva2:
    f['ref'] = {'c1': '2020-01-02', 'c2': '2021-02-03'}
r2 = decidir(base0, nueva2)
assert r2['estables_atribuibles'] == ['c1', 'c2'] and motivos(r2) == ['refDate', 'estables']
nueva3 = copy.deepcopy(nueva); nueva3[2]['estables_no_aprobados'] = ['c1']
assert decidir(base0, nueva3)['estables_perdidos'] == ['c1', 'c2']
n1 = copy.deepcopy(nueva); n1[0]['ref'] = {'c1': '2020-01-02', 'c2': '2021-02-02'}; n1[1]['ref'] = {'c1': '2020-01-02', 'c2': '2021-02-02'}
n1[0]['estables_no_aprobados'] = ['c1']; n1[1]['estables_no_aprobados'] = ['c1']; n1[2]['estables_no_aprobados'] = []
r1 = decidir(base0, n1)
assert r1['estables_atribuibles'] == ['c1'] and motivos(r1) == ['refDate'] and r1['veredicto'] == 'no_integrar'      # uno solo se informa, no decide
no = copy.deepcopy(base0)
for f in no:
    f['estables_no_aprobados'] = []
nobj = tres(); nobj[0]['estables_no_aprobados'] = [A, B]; nobj[1]['estables_no_aprobados'] = [A, B]
ro = decidir(no, nobj)
assert ro['estables_atribuibles'] == [A, B] and motivos(ro) == ['estables']                                         # un objetivo perdido es de la rama aunque su refDate no cambie
base_ya = copy.deepcopy(base0)
for f in base_ya[:2]:
    f['estables_no_aprobados'] = ['c1', 'c2']
assert decidir(base_ya, nueva)['estables_atribuibles'] == [] and decidir(base_ya, nueva2)['estables_atribuibles'] == []   # los ya perdidos por la base no son de la rama

# --- 3. inválidas: la base aborta, la nueva da `invalida` ---
r = decidir(base0, con(tres(), 1, valida=False))
assert r['veredicto'] == 'invalida' and r['motivos'] == ['validez: una réplica no es válida']
try:
    decidir(con(tres(), 0, valida=False), tres())
    raise AssertionError('la base inválida debe abortar')
except (SystemExit, ValueError):
    pass

# --- 4. equivalencia con `decidir` de fecha-marco.py cuando la base sí abstiene (el único cambio es la precondición de F) ---
base2 = tres(F=[A, B])
for nueva in (tres(), con(tres(), 0, F=[B]), con(tres(), 1, fuera=['x']), con(tres(), 2, vigencia=['x']), con(tres(), 1, ref={'c1': '2020-01-01', 'c2': '2099-01-01'}),
              con(tres(), 0, ref_ok=(False, True)), tres(aciertos=40), con(tres(), 1, valida=False)):
    a, b = decidir(base2, nueva), FM['decidir'](base2, nueva)
    sin_F = lambda r: dict(r, motivos=[m for m in r['motivos'] if not m.startswith('F:')])          # solo cambia el texto del motivo de F
    assert sin_F(a) == sin_F(b) and [m[:2] for m in a['motivos']] == [m[:2] for m in b['motivos']], (a, b)

# --- 5. línea de órdenes ---
def correr(*args):
    return subprocess.run([sys.executable, '-IB', str(AQUI / 'fecha-marco-n305.py'), *args], capture_output=True, text=True)

for args in ((), ('--decidir',), ('--decidir', 'aaaaaaaa'), ('--decidir', 'aaaaaaaa', 'bbbbbbbb'), ('--otra', 'aaaaaaaa', 'bbbbbbbb', 'x.json')):
    p = correr(*args)
    assert p.returncode != 0 and 'Uso' in (p.stderr + p.stdout), (args, p.returncode, p.stderr[-200:])
print('prueba_fecha_marco_n305: ok')
