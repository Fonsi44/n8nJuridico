"""Prueba evaluar_a2d_v3.py con filas construidas a mano. Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar_a2d_v3.py')))
evaluar = E['evaluar']
oro = {'c1': {'N#a1'}, 'c2': {'N#a2'}, 'c3': {'N#a3'}, 'aprob': {'P#a2', 'P#a3'}, 'quieto': {'Q#a1'}}


def fila(caso, replica, previos, a2d=None, aprobado=False, reproduce=True):
    return dict(caseId=caso, replica=replica, aprobado=aprobado, bloquesPrevios=list(previos),
                control=dict(reproduce=reproduce),
                variantes={'actual': list(previos), 'A2d': list(previos if a2d is None else a2d)})


def relleno(n):
    return [fila('quieto', 10 + i, ['Q#a1'], aprobado=True) for i in range(n)]


tres = [fila('c1', 1, ['N#x'], ['N#a1']), fila('c2', 1, ['N#x'], ['N#a2']), fila('c3', 2, ['N#x'], ['N#a3'])]

# 1. Tres pares metidos, de cualquier caso, y ningún oro sacado: adoptar.
r = evaluar(tres + relleno(7), oro)
assert r['decision'] == 'adoptar' and r['oros_metidos'] == [('c1', 1), ('c2', 1), ('c3', 2)], r
assert r['oros_sacados_de_aprobados'] == [] and r['fraccion_reproduce'] == 1.0

# 2. Dos pares metidos no bastan; tres pares del mismo caso tampoco (hacen falta 2 casos distintos); 3 pares de 2 casos sí.
assert evaluar(tres[:2] + relleno(8), oro)['decision'] == 'ninguna'
mismo = [fila('c1', k, ['N#x'], ['N#a1']) for k in (1, 2, 3)]
r = evaluar(mismo + relleno(7), oro)
assert r['decision'] == 'ninguna' and r['casos_metidos'] == ['c1'], r
dos = [fila('c1', 1, ['N#x'], ['N#a1']), fila('c1', 2, ['N#x'], ['N#a1']), fila('c2', 1, ['N#x'], ['N#a2'])]
r = evaluar(dos + relleno(7), oro)
assert r['decision'] == 'adoptar' and r['casos_metidos'] == ['c1', 'c2'], r

# 3. Sacar cualquier oro de un aprobado que reproduce, aunque conserve otro: ninguna.
r = evaluar(tres + [fila('aprob', 1, ['P#a2', 'P#a3'], ['P#a2'], aprobado=True)] + relleno(6), oro)
assert r['oros_sacados_de_aprobados'] == [('aprob', 1)] and r['decision'] == 'ninguna', r
# Perder un oro de un par no aprobado no descalifica, pero se informa (P3 de la revisora).
r = evaluar(tres + [fila('aprob', 1, ['P#a2', 'P#a3'], ['P#a2'])] + relleno(6), oro)
assert r['decision'] == 'adoptar' and r['oros_sacados_de_no_aprobados'] == [('aprob', 1)], r
assert r['oros_sacados_de_aprobados'] == []
assert evaluar(tres + relleno(7), oro)['oros_sacados_de_no_aprobados'] == []

# 4. Un par que no reproduce no cuenta ni para meter ni para sacar; por debajo del 90 %, no concluyente.
r = evaluar(tres + [fila('aprob', 1, ['P#a2'], ['P#x'], aprobado=True, reproduce=False)] + relleno(6), oro)
assert r['fraccion_reproduce'] == 0.9 and r['decision'] == 'adoptar', r
assert r['aprobadas_con_oro_sin_reproducir'] == [('aprob', 1)]
r = evaluar(tres + [fila('c9', 1, ['N#x'], reproduce=False) for _ in range(2)] + relleno(5), {**oro, 'c9': {'N#a9'}})
assert r['fraccion_reproduce'] == 0.8 and r['decision'] == 'no concluyente', r
assert evaluar([], oro)['decision'] == 'no concluyente'

# 5. Las filas sin plan quedan fuera de con_plan.
r = evaluar(tres + relleno(7) + [dict(caseId='c1', replica=3, sinPlan=True)], oro)
assert r['con_plan'] == 10 and r['filas'] == 11 and r['decision'] == 'adoptar', r
print('prueba_evaluar_a2d_v3: ok')
