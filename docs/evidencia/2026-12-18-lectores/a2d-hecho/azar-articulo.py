"""Azar del umbral de A2d. Desde raíz: python3 -IB <este archivo> <informes de varias ternas completas>...

Solo lectura (laboratorio, 18/12). Agrupa los informes por lote, exige tres réplicas válidas por lote, mide las
pérdidas en la etapa «artículo» de cada réplica con articulo-casos.py y calcula:
- la frecuencia por réplica de quedar en T o menos y, suponiendo réplicas independientes, la probabilidad de que
  las tres queden en T o menos (lo peor de 3 en T o menos). Las réplicas no son independientes (5 casos fallan en las
  tres réplicas de 07cd1ca1), así que el azar real es mayor que el calculado;
- cuántas ternas observadas habrían cumplido «la peor réplica en T o menos».
"""
import collections
import json
import runpy
import statistics
import sys
from pathlib import Path

L = runpy.run_path(str(Path(__file__).with_name('articulo-casos.py')))
exigir = L['exigir']
lotes = collections.defaultdict(list)
for ruta in sys.argv[1:]:
    r = json.loads(Path(ruta).read_bytes())
    lotes[r['lote']].append(L['fila'](r))
exigir(lotes, 'sin informes')
for lote, filas in lotes.items():
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3] and all(f['valida'] for f in filas), 'terna incompleta o inválida ' + lote)
reps = [f['articulo'] for filas in lotes.values() for f in filas]
peores = {lote: max(f['articulo'] for f in filas) for lote, filas in lotes.items()}
sumas = {lote: sum(f['articulo'] for f in filas) for lote, filas in lotes.items()}
tabla = {}
for t in range(4, 14):
    p = sum(x <= t for x in reps) / len(reps)
    tabla[t] = {'p_replica': round(p, 3), 'p_peor_de_3_si_independientes': round(p ** 3, 4),
                'ternas_observadas_que_cumplirian': sum(v <= t for v in peores.values())}
print(json.dumps({'ternas': len(lotes), 'replicas': len(reps), 'media': round(statistics.mean(reps), 2),
                  'desviacion': round(statistics.stdev(reps), 2), 'valores_ordenados': sorted(reps),
                  'peor_replica_por_terna': {k[-36:-28]: v for k, v in peores.items()},
                  'suma_por_terna': {k[-36:-28]: v for k, v in sumas.items()},
                  'suma_media': round(statistics.mean(sumas.values()), 2),
                  'suma_desviacion': round(statistics.stdev(sumas.values()), 2), 'umbral': tabla},
                 ensure_ascii=False, indent=1))
