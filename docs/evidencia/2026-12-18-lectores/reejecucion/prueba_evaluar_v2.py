"""Prueba evaluar_v2.py con filas construidas a mano. Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar_v2.py')))
evaluar = E['evaluar']
oro = {'temp-lau-a38-original': {'N#a38'}, 'lit-et-prueba': {'E#a14'}, 'lit-lsc-deposito': {'S#a279'},
       'otro': {'O#a1'}, 'aprob': {'P#a2', 'P#a3'}, 'quieto': {'Q#a1'}}


def fila(caso, replica, previos, aprobado=False, reproduce=True, **variantes):
    base = {v: list(previos) for v in ('actual', 'A', 'B', 'AB')}
    return dict(caseId=caso, replica=replica, aprobado=aprobado, bloquesPrevios=list(previos),
                control=dict(reproduce=reproduce), variantes={**base, **variantes})


def relleno(n):
    """Pares que reproducen y no cambian, para controlar la proporción reproducida."""
    return [fila('quieto', 10 + i, ['Q#a1'], aprobado=True) for i in range(n)]


# 1. Empate en oros nombrados; decide el número de pares cambiados (A cambia menos que B).
filas = [
    fila('temp-lau-a38-original', 1, ['N#x'], A=['N#a38'], B=['N#a38'], AB=['N#a38']),
    fila('lit-et-prueba', 2, ['E#x'], A=['E#a14'], B=['E#a14']),
    fila('otro', 1, ['O#x'], B=['O#y']),                                    # B cambia un par más, sin oro
    *relleno(7),
]
r = evaluar(filas, oro)
assert r['concluyente'] is True and r['fraccion_reproduce'] == 1.0, r
assert [len(r['variantes'][v]['oros_metidos_nombrados']) for v in ('A', 'B', 'AB')] == [2, 2, 1]
assert r['variantes']['A']['pares_cambiados'] == 2 and r['variantes']['B']['pares_cambiados'] == 3
assert r['decision'] == 'A', r['decision']

# 2. Empate total en oros y en cambios: B antes que A, y A antes que A+B.
filas = [
    fila('temp-lau-a38-original', 1, ['N#x'], A=['N#a38'], B=['N#a38'], AB=['N#a38']),
    fila('lit-lsc-deposito', 3, ['S#x'], A=['S#a279'], B=['S#a279'], AB=['S#a279']),
    *relleno(8),
]
assert evaluar(filas, oro)['decision'] == 'B'
for f in filas[:2]:
    f['variantes']['B'] = list(f['bloquesPrevios'])
assert evaluar(filas, oro)['decision'] == 'A'

# 3. Un cambio solo de orden no cuenta como par cambiado.
filas = [fila('otro', 1, ['O#x', 'O#y'], A=['O#y', 'O#x'])]
assert evaluar(filas, oro)['variantes']['A']['pares_cambiados'] == 0

# 4. Menos del 90 % reproduce: no concluyente, aunque una variante cumpla. El 90 % justo sí concluye.
base = [
    fila('temp-lau-a38-original', 1, ['N#x'], B=['N#a38']),
    fila('temp-lau-a38-original', 2, ['N#x'], B=['N#a38']),
    *relleno(6),
]
r = evaluar(base + [fila('otro', 5, ['O#x'], reproduce=False) for _ in range(2)], oro)
assert r['fraccion_reproduce'] == 0.8 and r['concluyente'] is False and r['decision'] == 'no concluyente', r
assert r['variantes']['B']['cumple'] is True
r = evaluar(base + [fila('quieto', 30, ['Q#a1'])] + [fila('otro', 5, ['O#x'], reproduce=False)], oro)
assert r['fraccion_reproduce'] == 0.9 and r['decision'] == 'B', r
assert evaluar([], oro)['decision'] == 'no concluyente'

# 5. Sacar es conservador: perder cualquier oro de un par aprobado, aunque conserve otro, descalifica.
filas = [
    fila('temp-lau-a38-original', 1, ['N#x'], B=['N#a38']),
    fila('temp-lau-a38-original', 2, ['N#x'], B=['N#a38']),
    fila('aprob', 1, ['P#a2', 'P#a3'], aprobado=True, B=['P#a2']),
    *relleno(7),
]
r = evaluar(filas, oro)
assert r['variantes']['B']['oros_sacados_de_aprobados'] == [('aprob', 1)] and r['decision'] == 'ninguna', r

# 6. Solo cuentan los casos nombrados, en cualquier réplica de la terna; las filas sin plan no entran en con_plan.
filas = [
    fila('lit-et-prueba', 3, ['E#x'], B=['E#a14']),
    fila('otro', 1, ['O#x'], B=['O#a1']),
    fila('lit-et-prueba', 1, ['E#x'], reproduce=False, B=['E#a14']),
    dict(caseId='otro', replica=2, sinPlan=True),
    *relleno(17),
]
r = evaluar(filas, oro)
assert r['con_plan'] == 20 and r['reproducidas'] == 19, r
assert r['variantes']['B']['oros_metidos'] == [('lit-et-prueba', 3), ('otro', 1)]
assert r['variantes']['B']['oros_metidos_nombrados'] == [('lit-et-prueba', 3)] and r['decision'] == 'ninguna'
assert E['NOMBRADOS'] == {'temp-lau-a38-original', 'lit-et-prueba', 'lit-lsc-deposito', 'pre-et-indefinido',
                          'lit-rgpd-representacion'}
print('prueba_evaluar_v2: ok')
