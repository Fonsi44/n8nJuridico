"""Alcance de la búsqueda en un informe de evaluación (regla de eval/PRERREGISTRO.md, 2026-12-12).

Uso: python3 -I docs/evidencia/2026-12-12-alcance.py <informe.json> [...]
Respondibles: tipo distinto de SIN_RESPUESTA y DEROGADO y con citas esperadas. Alcanzado: alguna norma esperada está en
las candidatas (abstención) o en las evidencias (respuesta).
"""
import json, sys

casos = {c['id']: c for c in (json.loads(l) for l in open('eval/cases/v1.1.jsonl'))}
for ruta in sys.argv[1:]:
    informe = json.load(open(ruta))
    n = cand = evid = 0
    for r in informe['respuestas']:
        caso = casos[r['caseId']]
        esperadas = {e['norma_id'] for e in caso.get('citas_esperadas') or []}
        if caso['tipo'] in ('SIN_RESPUESTA', 'DEROGADO') or not esperadas:
            continue
        n += 1
        if r['kind'] == 'answer':
            evid += bool(esperadas & {e['normaId'] for e in r['evidencias']})
        else:
            cand += bool(esperadas & set(r['candidatas']))
    print(f'{ruta}: respondibles {n}, alcance {(cand + evid) / n:.1%} ({cand + evid}), '
          f'mitad candidatas {cand}, mitad evidencias {evid}')
