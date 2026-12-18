"""Prueba evaluar_titulo.py con filas construidas a mano. Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar_titulo.py')))
evaluar = E['evaluar']
oro = {'c1': {'N1#a1'}, 'c2': {'N2#a1'}, 'c3': {'N3#a1'}, 'aprob': {'P#a2', 'P#a3'}, 'quieto': {'Q#a1'}}


def base(caso, replica, cands, bloques, aprobado=False, reproduce=True):
    return dict(caseId=caso, replica=replica, aprobado=aprobado, candidatasPipeline=cands, bloquesPrevios=bloques,
                control=dict(candidatas=reproduce, bloques=reproduce), ocho=dict(candidatas=cands, bloques=bloques))


def variante(fila, cands=None, bloques=None):
    return {**fila, 'ocho': dict(candidatas=fila['candidatasPipeline'] if cands is None else cands,
                                 bloques=fila['bloquesPrevios'] if bloques is None else bloques)}


def relleno(n):
    return [base('quieto', 10 + i, ['Q'], ['Q#a1'], aprobado=True) for i in range(n)]


def par(filas_base, cambios):
    """cambios: {(caso, réplica): (candidatas, bloques)} de la variante."""
    filas_var = [variante(f, *cambios.get((f['caseId'], f['replica']), (None, None))) for f in filas_base]
    return filas_base, filas_var


# 1. La norma del oro entra en 2 pares de 2 casos y nada sale: adoptar.
fb = [base('c1', 1, ['X'], ['X#b']), base('c2', 2, ['Y'], ['Y#b']), *relleno(8)]
b, v = par(fb, {('c1', 1): (['N1', 'X'], ['N1#a5', 'X#b']), ('c2', 2): (['N2', 'Y'], ['N2#a1'])})
r = evaluar(b, v, oro)
assert r['decision'] == 'adoptar' and r['norma_del_oro_entra'] == [('c1', 1), ('c2', 2)], r
assert r['oro_llega_a_las_8'] == [('c2', 2)] and r['oros_sacados_de_aprobados'] == []

# 2. Dos pares del mismo caso no bastan; un solo par tampoco.
fb = [base('c1', 1, ['X'], ['X#b']), base('c1', 2, ['X'], ['X#b']), *relleno(8)]
b, v = par(fb, {('c1', 1): (['N1'], ['N1#a1']), ('c1', 2): (['N1'], ['N1#a1'])})
assert evaluar(b, v, oro)['decision'] == 'ninguna'

# 3. Sacar cualquier oro de un aprobado que reproduce, aunque conserve otro: ninguna.
fb = [base('c1', 1, ['X'], ['X#b']), base('c2', 1, ['Y'], ['Y#b']), base('aprob', 1, ['P'], ['P#a2', 'P#a3'], aprobado=True),
      *relleno(7)]
b, v = par(fb, {('c1', 1): (['N1'], []), ('c2', 1): (['N2'], []), ('aprob', 1): (['P'], ['P#a2'])})
r = evaluar(b, v, oro)
assert r['oros_sacados_de_aprobados'] == [('aprob', 1)] and r['decision'] == 'ninguna', r

# 4. Solo cuentan los pares cuya base reproduce el informe; por debajo del 90 %, no concluyente.
fb = [base('c1', 1, ['X'], ['X#b']), base('c2', 1, ['Y'], ['Y#b']), base('c3', 1, ['Z'], ['Z#b'], reproduce=False),
      *relleno(7)]
b, v = par(fb, {('c1', 1): (['N1'], []), ('c2', 1): (['N2'], []), ('c3', 1): (['N3'], [])})
r = evaluar(b, v, oro)
assert r['fraccion_reproduce'] == 0.9 and r['norma_del_oro_entra'] == [('c1', 1), ('c2', 1)] and r['decision'] == 'adoptar', r
fb[3]['control'] = dict(candidatas=False, bloques=True)
assert evaluar(*par(fb, {}), oro)['decision'] == 'no concluyente'
assert evaluar([], [], oro)['decision'] == 'no concluyente'

# 5. La norma ya candidata en la base no cuenta como entrada; los pares sin oro no cuentan.
fb = [base('c1', 1, ['N1'], ['N1#x']), base('sinoro', 1, ['X'], []), base('c2', 1, ['Y'], []), *relleno(7)]
b, v = par(fb, {('c1', 1): (['N1'], ['N1#a1']), ('sinoro', 1): (['N9'], []), ('c2', 1): (['N2'], [])})
r = evaluar(b, v, {**oro, 'sinoro': set()})
assert r['norma_del_oro_entra'] == [('c2', 1)] and r['oro_llega_a_las_8'] == [('c1', 1)], r

# 6. Las dos salidas deben cubrir los mismos pares.
try:
    evaluar(fb, fb[:-1], oro)
    raise AssertionError('debía fallar')
except ValueError:
    pass
print('prueba_evaluar_titulo: ok')
