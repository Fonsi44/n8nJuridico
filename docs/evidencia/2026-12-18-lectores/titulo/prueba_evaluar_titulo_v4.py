"""Prueba evaluar_titulo_v4.py (1 o 2 ternas, clave lote-caso-réplica). Uso: python3 -I <este archivo>."""
import runpy
from pathlib import Path

E = runpy.run_path(str(Path(__file__).with_name('evaluar_titulo_v4.py')))
evaluar = E['evaluar']
oro = {'c1': {'N1#a1'}, 'c2': {'N2#a1'}, 'aprob': {'P#a2'}, 'quieto': {'Q#a1'}}
BUSQUEDA = [{'source': 'boe', 'tituloWords': ['Ley', 'Uno'], 'textoPhrases': ['frase']}]


def base(caso, replica, cands, bloques, aprobado=False, reproduce=True):
    return dict(caseId=caso, replica=replica, aprobado=aprobado, candidatasPipeline=cands, bloquesPrevios=bloques,
                searches=BUSQUEDA, control=dict(candidatas=reproduce, bloques=reproduce),
                ocho=dict(candidatas=cands, bloques=bloques, consultas=['Ley Uno frase']))


def variante(filas, cambios):
    return [{**f, 'ocho': {**f['ocho'], **cambios.get((f['caseId'], f['replica']), {})}} for f in filas]


def terna(lote, filas, cambios):
    return dict(lote=lote, base=filas, variante=variante(filas, cambios))


relleno = lambda n: [base('quieto', 10 + i, ['Q'], ['Q#a1'], aprobado=True) for i in range(n)]
llega = lambda caso: dict(candidatas=['N'], bloques=[f'N{caso[-1]}#a1'])

# 1. Pendiente en la primera terna; con la segunda, el oro llega en 2 pares de 2 casos: adoptar.
t1 = terna('L1', [base('c1', 1, ['X'], ['X#b']), *relleno(9)], {('c1', 1): llega('c1')})
t2 = terna('L2', [base('c2', 1, ['X'], ['X#b']), *relleno(9)], {('c2', 1): llega('c2')})
assert evaluar([t1], oro)['decision'] == 'pendiente'
r = evaluar([t1, t2], oro)
assert r['decision'] == 'adoptar' and r['oro_llega_a_las_8'] == [('L1', 'c1', 1), ('L2', 'c2', 1)], r
assert r['pares'] == 20 and r['por_lote'] == {'L1': dict(pares=10, reproducen=10), 'L2': dict(pares=10, reproducen=10)}, r

# 2. Pendiente en la primera; la segunda saca un oro de un aprobado: ninguna.
t3 = terna('L2', [base('aprob', 1, ['P'], ['P#a2'], aprobado=True), *relleno(9)], {('aprob', 1): dict(bloques=['P#x'])})
r = evaluar([t1, t3], oro)
assert r['decision'] == 'ninguna' and r['oros_sacados_de_aprobados'] == [('L2', 'aprob', 1)], r

# 3. El mismo caso y réplica en dos lotes son pares distintos, pero el mismo caso: con 2 ternas, 2 pares de 1 caso es ninguna.
t4 = terna('L2', [base('c1', 1, ['X'], ['X#b']), *relleno(9)], {('c1', 1): llega('c1')})
r = evaluar([t1, t4], oro)
assert r['oro_llega_a_las_8'] == [('L1', 'c1', 1), ('L2', 'c1', 1)] and r['decision'] == 'ninguna', r

# 3b. Con 2 ternas, lo que con una sería «pendiente» es «ninguna»; con 1 terna sigue siendo «pendiente».
t_nada = terna('L2', [base('c2', 1, ['X'], ['X#b']), *relleno(9)], {})
assert evaluar([t1], oro)['decision'] == 'pendiente'
assert evaluar([t1, t_nada], oro)['decision'] == 'ninguna'

# 4. La reproducción se mide sobre la unión: 18 de 20 reproducen (0,9) decide; 17 no.
t5 = terna('L2', [base('c2', 1, ['X'], ['X#b']), *[base('quieto', 30 + i, ['Q'], ['Q#a1'], reproduce=i >= 2) for i in range(9)]],
           {('c2', 1): llega('c2')})
r = evaluar([t1, t5], oro)
assert r['fraccion_reproduce'] == 0.9 and r['decision'] == 'adoptar', r
t5['base'][3]['control'] = dict(candidatas=False, bloques=True)
# Medición inválida: se informa como «no concluyente» también con 2 ternas, no como «ninguna».
assert evaluar([t1, t5], oro)['decision'] == 'no concluyente'

# 5. Las consultas se suman sobre la unión.
t6 = terna('L2', [base('c2', 1, ['X'], ['X#b']), *relleno(9)], {('c2', 1): dict(consultas=[])})
assert evaluar([t1, t6], oro)['consultas']['dejadas'] == 1

# 6. Fallos cerrados: lote repetido, base y variante con pares distintos, ninguna terna.
t_l3 = terna('L3', [base('c2', 1, ['X'], ['X#b']), *relleno(9)], {})
for malo in ([t1, t1], [dict(t1, variante=t1['variante'][:-1])], [], [t1, t2, t_l3]):
    try:
        evaluar(malo, oro)
        raise AssertionError(f'debía fallar: {len(malo)} ternas')
    except ValueError:
        pass
print('prueba_evaluar_titulo_v4: ok')
