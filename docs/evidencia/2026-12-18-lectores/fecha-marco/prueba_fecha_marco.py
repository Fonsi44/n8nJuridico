"""Pruebas de fecha-marco.py, sin API ni red. Desde la raíz del repo: python3 -IB <este archivo>.
Dobles construidos a mano para la regla de decisión, y los informes guardados de 07cd1ca1 (tracked) para las cifras base."""
import copy
import glob
import json
import runpy
from pathlib import Path

L = runpy.run_path('docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py')
decidir, ref_distintas, leer, OBJ, ref_observada, REF = (L[k] for k in ('decidir', 'ref_distintas', 'leer', 'OBJETIVOS', 'ref_observada', 'REF_OBJETIVOS'))
O1, O2 = OBJ
assert OBJ == ('temp-lsc-capital-original', 'temp-lsc-formulacion-anterior')
assert REF == {OBJ[0]: '2012-02-01', OBJ[1]: '2017-03-02'}     # fecha_referencia de la batería v1.1


def rep(n, F=(O1, O2), fuera=(), vigencia=(), ref=None, aciertos=55, valida=True, p0=None, estables=None, ref_obj=True):
    return dict(replica=n, valida=valida, aciertos=aciertos, F=list(F), fuera=list(fuera), vigencia=list(vigencia),
                ref=dict({'c1': '2026-12-11', 'c2': '2024-06-03'} if ref is None else ref),
                objetivos={i: dict(p0=list((p0 or {}).get(i, [])), ref_ok=ref_obj) for i in OBJ},
                estables_no_aprobados=dict(estables or {}))


def tres(**k):
    return [rep(i, **k) for i in (1, 2, 3)]


BASE = tres()                                  # como 07cd1ca1: los dos abstienen por fecha_por_precisar en las tres
ok = tres(F=())
r = decidir(BASE, ok)
assert r['veredicto'] == 'integrar' and r['motivos'] == [] and r['F_peor'] == 0 and r['F_base_peor'] == 2, r

# --- F: que dejen de abstenerse por esa causa, en las tres réplicas y en los dos casos ---
r = decidir(BASE, [rep(1, F=()), rep(2, F=(O2,)), rep(3, F=())])
assert r['veredicto'] == 'no_integrar' and r['F_por_replica'] == [0, 1, 0] and any(m.startswith('F:') for m in r['motivos']), r
# precondición: si la base ya no abstiene por fecha no hay nada que medir
r = decidir(tres(F=()), ok)
assert r['veredicto'] == 'no_lanzar', r
# --- fuera: ninguna fecha_por_precisar fuera de los dos ---
r = decidir(BASE, [rep(1, F=(), fuera=('c9',)), rep(2, F=()), rep(3, F=())])
assert r['veredicto'] == 'no_integrar' and any(m.startswith('fuera:') for m in r['motivos']), r
# --- vigencia falsa nueva en cualquier caso, en cualquier réplica ---
r = decidir(BASE, [rep(1, F=()), rep(2, F=(), vigencia=('c1',)), rep(3, F=())])
assert r['veredicto'] == 'no_integrar' and any(m.startswith('vigencia:') for m in r['motivos']), r
# --- refDate: un caso fuera de los dos con otra refDate no nula; una refDate que antes no había solo se informa ---
cambia = tres(F=(), ref={'c1': '2026-12-11', 'c2': '2025-01-01'})
r = decidir(BASE, cambia)
assert r['veredicto'] == 'no_integrar' and r['ref_distintas'] == ['c2'] and any(m.startswith('refDate:') for m in r['motivos']), r
nueva_ref = tres(F=(), ref={'c1': '2026-12-11', 'c2': '2024-06-03', 'c3': '2020-01-01'})
r = decidir(BASE, nueva_ref)
assert r['veredicto'] == 'integrar' and r['ref_nuevas_sin_base'] == ['c3'], r
sin_ref = tres(F=(), ref={'c1': '2026-12-11'})                   # un caso que antes tenía refDate y ahora no: se informa
assert decidir(BASE, sin_ref)['veredicto'] == 'integrar'
assert ref_distintas(BASE, cambia) == ['c2']
# la base debe tener una sola refDate por caso; si no, falla cerrado
mala = copy.deepcopy(BASE); mala[1]['ref']['c1'] = '2020-01-01'
try:
    ref_distintas(mala, ok)
    raise SystemExit('debía fallar')
except ValueError:
    pass
# --- P0 en los objetivos: un P0 en 2 de 3 réplicas de un objetivo (no tienen historial de P0) ---
r = decidir(BASE, [rep(1, F=(), p0={O1: ['afirmo_sin_fundamento']}), rep(2, F=(), p0={O1: ['afirmo_sin_fundamento']}), rep(3, F=())])
assert r['veredicto'] == 'no_integrar' and any(m.startswith('P0:') for m in r['motivos']), r
r = decidir(BASE, [rep(1, F=(), p0={O1: ['afirmo_sin_fundamento']}), rep(2, F=()), rep(3, F=())])
assert r['veredicto'] == 'integrar', r                        # 1 de 3 se informa
# --- refDate de los dos objetivos: debe ser su fecha_referencia en las tres réplicas (P2-1 de nj-calidad) ---
r = decidir(BASE, [rep(1, F=(), ref_obj=False), rep(2, F=()), rep(3, F=())])           # salen de «fecha» pero con otra refDate (hoy, 2000…)
assert r['veredicto'] == 'no_integrar' and any(m.startswith('refDate_objetivos:') for m in r['motivos']), r
r = decidir(BASE, [rep(1, F=(), ref_obj=None), rep(2, F=()), rep(3, F=())])            # refDate no observable: no se da por buena
assert r['veredicto'] == 'no_integrar' and any('no observable' in m for m in r['motivos']), r
assert decidir(BASE, tres(F=()))['veredicto'] == 'integrar'
# derivación de la refDate observada: `refDate` si hay; si no, la única `fechaReferencia` de versionesPrevias; si no, nada
assert ref_observada({'refDate': '2012-02-01', 'versionesPrevias': []}) == '2012-02-01'
assert ref_observada({'refDate': None, 'versionesPrevias': [{'fechaReferencia': '2012-02-01'}, {'fechaReferencia': '2012-02-01'}]}) == '2012-02-01'
assert ref_observada({'refDate': None, 'versionesPrevias': [{'fechaReferencia': '2012-02-01'}, {'fechaReferencia': '2026-12-18'}]}) is None
assert ref_observada({'refDate': None, 'versionesPrevias': []}) is None and ref_observada({'refDate': None}) is None

# --- suelo y validez ---
assert decidir(BASE, tres(F=(), aciertos=44))['veredicto'] == 'no_integrar'
assert decidir(BASE, [rep(1, F=(), aciertos=44), rep(2, F=(), aciertos=50), rep(3, F=(), aciertos=50)])['veredicto'] == 'integrar'
assert decidir(BASE, [rep(1, F=()), rep(2, F=(), valida=False), rep(3, F=())])['veredicto'] == 'invalida'
# --- estables: solo es de fecha-marco el perdido cuya refDate cambió; con refDate igual se informa ---
est = {'c2': 'auditoria'}
r = decidir(BASE, [rep(1, F=(), ref={'c1': '2026-12-11', 'c2': '2025-01-01'}, estables=est),
                   rep(2, F=(), ref={'c1': '2026-12-11', 'c2': '2025-01-01'}, estables=est), rep(3, F=(), ref={'c1': '2026-12-11', 'c2': '2025-01-01'})])
assert r['estables_atribuibles'] == ['c2'], r
r = decidir(BASE, [rep(1, F=(), estables={'c1': 'auditoria'}), rep(2, F=(), estables={'c1': 'auditoria'}), rep(3, F=())])
assert r['estables_perdidos'] == ['c1'] and r['estables_atribuibles'] == [] and r['veredicto'] == 'integrar', r
# todos los motivos quedan escritos
r = decidir(BASE, [rep(1, F=(O1,), fuera=('x',), vigencia=('y',)), rep(2, F=()), rep(3, F=())])
assert len(r['motivos']) == 3, r['motivos']

# --- cifras base sobre los informes guardados de 07cd1ca1 (sin API) ---
rutas = sorted(glob.glob('eval/resultados/*-07cd1ca1-*-r[123].json'))
assert len(rutas) == 3
(clave, v), = leer(rutas).items()
assert v['revision'].startswith('0aed238d')
fs = v['replicas']
assert [f['F'] for f in fs] == [[O1, O2]] * 3 and [f['fuera'] for f in fs] == [[]] * 3 and [f['vigencia'] for f in fs] == [[]] * 3
assert [f['aciertos'] for f in fs] == [59, 58, 57] and all(f['valida'] for f in fs)
assert all(f['objetivos'][i]['etapa'] == 'fecha' and f['objetivos'][i]['aprobado'] is False for f in fs for i in OBJ)
assert all(O1 not in f['ref'] and O2 not in f['ref'] for f in fs) and len(fs[0]['ref']) > 60
assert all(f['objetivos'][i]['ref_observada'] is None and f['objetivos'][i]['ref_ok'] is None for f in fs for i in OBJ)   # abstienen antes de buscar
assert ref_distintas(fs, fs) == []
assert decidir(fs, fs)['veredicto'] == 'no_integrar'          # la misma terna: F sigue en 2
# --- el contraejemplo de nj-calidad (P2-1) sobre los informes reales de 07cd1ca1: los objetivos dejan de abstenerse por fecha
# y solo cambia su refDate. Con la correcta integra; con la de hoy o la de 2000, no.
def sin_fecha(ref):
    out = []
    for p in rutas:
        r = json.loads(Path(p).read_bytes())
        for x in r['respuestas']:
            if x['caseId'] in OBJ:
                x.update(kind='answer', refDate=ref[x['caseId']], text='respuesta')
                x.pop('reason', None)
        for w in r['veredictos']:
            if w['caseId'] in OBJ:
                w['abstencion'] = None
        r['resumen']['abstencionesIndebidas'] -= 2          # los dos objetivos ya no son abstenciones indebidas
        out.append(r)
    return [L['fila_fecha'](r) for r in out]
BASE_REAL = v['replicas']
correcta = sin_fecha(REF)
assert [f['F'] for f in correcta] == [[], [], []] and all(f['valida'] for f in correcta)
d_ok = decidir(BASE_REAL, correcta)
assert not any(m.startswith('refDate_objetivos') for m in d_ok['motivos']), d_ok['motivos']
for ref in ('2026-12-18', '2000-01-01'):
    d = decidir(BASE_REAL, sin_fecha({O1: ref, O2: ref}))
    assert d['F_peor'] == 0 and any(m.startswith('refDate_objetivos') for m in d['motivos']) and d['veredicto'] == 'no_integrar', d
print('prueba_fecha_marco: ok')
