"""Prueba evaluar_titulo_v2.py con filas construidas a mano. Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar_titulo_v2.py')))
evaluar = E['evaluar']
oro = {'c1': {'N1#a1'}, 'c2': {'N2#a1'}, 'c3': {'N3#a1'}, 'aprob': {'P#a2', 'P#a3'}, 'quieto': {'Q#a1'}, 'sinoro': set()}
BUSQUEDA = [{'source': 'boe', 'tituloWords': ['Ley', 'Uno'], 'textoPhrases': ['frase']}]


def base(caso, replica, cands, bloques, aprobado=False, reproduce=True, consultas=('Ley Uno frase',)):
    return dict(caseId=caso, replica=replica, aprobado=aprobado, candidatasPipeline=cands, bloquesPrevios=bloques,
                searches=BUSQUEDA, control=dict(candidatas=reproduce, bloques=reproduce),
                ocho=dict(candidatas=cands, bloques=bloques, consultas=list(consultas)))


def relleno(n):
    return [base('quieto', 10 + i, ['Q'], ['Q#a1'], aprobado=True) for i in range(n)]


def variante(filas, cambios):
    """cambios: {(caso, réplica): dict con candidatas, bloques o consultas de la variante}."""
    out = []
    for f in filas:
        c = cambios.get((f['caseId'], f['replica']), {})
        out.append({**f, 'ocho': {**f['ocho'], **c}})
    return out


# 1. El oro llega a las 8 en 2 pares de 2 casos y nada sale: adoptar. Que la norma entre sin que llegue el oro no cuenta.
fb = [base('c1', 1, ['X'], ['X#b']), base('c2', 2, ['Y'], ['Y#b']), base('c3', 1, ['Z'], ['Z#b']), *relleno(7)]
fv = variante(fb, {('c1', 1): dict(candidatas=['N1'], bloques=['N1#a1']), ('c2', 2): dict(candidatas=['N2'], bloques=['N2#a1']),
                   ('c3', 1): dict(candidatas=['N3'], bloques=['N3#a9'])})
r = evaluar(fb, fv, oro)
assert r['decision'] == 'adoptar' and r['oro_llega_a_las_8'] == [('c1', 1), ('c2', 2)], r
assert r['norma_del_oro_entra'] == [('c1', 1), ('c2', 2), ('c3', 1)]

# 2. Sin oros sacados pero sin llegar al umbral: pendiente (2 pares del mismo caso, o la norma entra sin el oro).
fv = variante(fb, {('c1', 1): dict(candidatas=['N1'], bloques=['N1#a1']), ('c3', 1): dict(candidatas=['N3'], bloques=['N3#a9'])})
assert evaluar(fb, fv, oro)['decision'] == 'pendiente'
fb2 = [base('c1', 1, ['X'], ['X#b']), base('c1', 2, ['X'], ['X#b']), *relleno(8)]
fv2 = variante(fb2, {('c1', 1): dict(candidatas=['N1'], bloques=['N1#a1']), ('c1', 2): dict(candidatas=['N1'], bloques=['N1#a1'])})
assert evaluar(fb2, fv2, oro)['decision'] == 'pendiente'
assert evaluar(fb, fb, oro)['decision'] == 'pendiente'

# 3. Sacar cualquier oro de un aprobado que reproduce, aunque llegue el umbral: ninguna.
fb3 = fb[:3] + [base('aprob', 1, ['P'], ['P#a2', 'P#a3'], aprobado=True), *relleno(6)]
fv3 = variante(fb3, {('c1', 1): dict(candidatas=['N1'], bloques=['N1#a1']), ('c2', 2): dict(candidatas=['N2'], bloques=['N2#a1']),
                     ('aprob', 1): dict(bloques=['P#a2'])})
r = evaluar(fb3, fv3, oro)
assert r['oros_sacados_de_aprobados'] == [('aprob', 1)] and r['decision'] == 'ninguna', r

# 4. Por debajo del 90 % de pares que reproducen, no concluyente; con el 90 % justo sí decide.
fb4 = [base('c1', 1, ['X'], ['X#b']), base('c2', 1, ['Y'], ['Y#b']), base('c3', 1, ['Z'], ['Z#b'], reproduce=False), *relleno(7)]
fv4 = variante(fb4, {('c1', 1): dict(candidatas=['N1'], bloques=['N1#a1']), ('c2', 1): dict(candidatas=['N2'], bloques=['N2#a1'])})
r = evaluar(fb4, fv4, oro)
assert r['fraccion_reproduce'] == 0.9 and r['decision'] == 'adoptar', r
fb4[3]['control'] = dict(candidatas=False, bloques=True)
assert evaluar(fb4, variante(fb4, {}), oro)['decision'] == 'no concluyente'
assert evaluar([], [], oro)['decision'] == 'no concluyente'

# 5. Consultas: cuenta las que la variante deja de hacer y las nuevas; las «por título» son las de solo tituloWords.
fb5 = [base('c1', 1, ['X'], ['X#b'], consultas=['Ley Uno frase', 'Ley Uno', 'Ley Uno']),
       base('c2', 1, ['Y'], ['Y#b'], consultas=['Ley Uno frase']), *relleno(8)]
fv5 = variante(fb5, {('c1', 1): dict(consultas=['Ley Uno frase', 'Ley Uno']), ('c2', 1): dict(consultas=['Ley Uno frase', 'otra'])})
r = evaluar(fb5, fv5, oro)
assert r['consultas'] == dict(base=12, variante=12, dejadas=1, nuevas=1, por_titulo_dejadas=1,
                              pares_con_consultas_por_titulo_dejadas=[('c1', 1)]), r['consultas']

# 6. Las dos salidas deben cubrir los mismos pares; los pares sin oro no cuentan para el oro.
try:
    evaluar(fb, fb[:-1], oro)
    raise AssertionError('debía fallar')
except ValueError:
    pass
fb6 = [base('sinoro', 1, ['X'], ['X#b']), *relleno(9)]
assert evaluar(fb6, variante(fb6, {('sinoro', 1): dict(candidatas=['N9'], bloques=['N9#a1'])}), oro)['norma_del_oro_entra'] == []
print('prueba_evaluar_titulo_v2: ok')
