"""Prueba la regla de evaluar.py con filas construidas a mano. Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar.py')))
oro = {'temp-lau-a38-original': {'N#a38'}, 'lit-et-prueba': {'E#a14'}, 'otro': {'O#a1'}, 'aprob': {'P#a2'}}


def fila(caso, replica, previos, aprobado=False, reproduce=True, **variantes):
    base = {v: previos for v in ('actual', 'A', 'B', 'AB')}
    return dict(caseId=caso, replica=replica, aprobado=aprobado, bloquesPrevios=previos,
                control=dict(reproduce=reproduce), variantes={**base, **variantes})


filas = [
    fila('temp-lau-a38-original', 1, ['N#x'], B=['N#a38'], AB=['N#a38']),
    fila('temp-lau-a38-original', 2, ['N#x'], B=['N#a38']),
    fila('lit-et-prueba', 3, ['E#x'], A=['E#a14'], AB=['E#a14']),
    fila('lit-et-prueba', 1, ['E#x'], reproduce=False, A=['E#a14']),        # no reproduce: no cuenta
    fila('otro', 1, ['O#x'], A=['O#a1']),                                  # mete, pero no nombrado
    fila('aprob', 1, ['P#a2'], aprobado=True, AB=['P#x']),                  # AB saca un oro aprobado
    dict(caseId='otro', replica=2, sinPlan=True),
]
r = E['evaluar'](filas, oro)
assert r['reproducidas'] == 5 and r['con_plan'] == 6, r
assert r['variantes']['B']['oros_metidos_nombrados'] == [('temp-lau-a38-original', 1), ('temp-lau-a38-original', 2)]
assert r['variantes']['B']['cumple'] is True
assert r['variantes']['A']['oros_metidos_nombrados'] == [('lit-et-prueba', 3)] and r['variantes']['A']['cumple'] is False
assert r['variantes']['AB']['oros_sacados_de_aprobados'] == [('aprob', 1)] and r['variantes']['AB']['cumple'] is False
assert r['adoptar'] == ['B'], r['adoptar']
filas[0]['variantes']['A'] = ['N#a38']
r = E['evaluar'](filas, oro)
assert r['adoptar'] == ['A', 'B'], r['adoptar']                           # empate: se informa, decide la coordinadora
print('prueba_evaluar: ok')
