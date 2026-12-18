"""P0 por caso: historial de los informes v1.1 guardados y lectura de una terna. Desde raíz:
python3 -IB <este archivo> <informe.json> [<informe.json>...]   (los informes de la terna a leer)

Solo lectura (laboratorio, 18/12). Historial = todos los informes de eval/resultados con bateria v1.1 y sha256Bateria
igual al del embudo congelado, excluidos los de la terna que se lee (por nombre de archivo). «P0 nuevo» es la regla de
siempre: un caso sin P0 en ningún informe del historial que lo da en al menos 2 de las 3 réplicas de la terna.
"""
import collections
import hashlib
import json
import sys
from pathlib import Path

SHA_V11 = '7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f'
terna = {Path(a).name for a in sys.argv[1:]}
if not terna or len(terna) != len(sys.argv) - 1:
    raise SystemExit('Uso: informes de la terna a leer')
if hashlib.sha256(Path('eval/cases/v1.1.jsonl').read_bytes()).hexdigest() != SHA_V11:
    raise SystemExit('batería')


def p0_de(r):
    return {v['caseId'] for v in r['veredictos'] if v['p0']}


historial, n = collections.Counter(), 0
for ruta in sorted(Path('eval/resultados').glob('*.json')):
    if ruta.name in terna:
        continue
    r = json.loads(ruta.read_bytes())
    if r.get('bateria') != 'v1.1' or r.get('sha256Bateria') != SHA_V11 or 'veredictos' not in r:
        continue
    n += 1
    historial.update(p0_de(r))
lecturas = [json.loads(Path(a).read_bytes()) for a in sys.argv[1:]]
leidas = collections.Counter(i for r in lecturas for i in p0_de(r))
print(json.dumps({
    'informes_historial': n, 'replicas_terna': len(lecturas),
    'p0_en_terna': dict(sorted(leidas.items())),
    'p0_nuevo_que_decide': sorted(i for i, k in leidas.items() if k >= 2 and historial[i] == 0),
    'p0_historial_de_los_casos_de_la_terna': {i: historial[i] for i in sorted(leidas)},
}, ensure_ascii=False, indent=1))
