"""Alcance de la búsqueda en un informe de evaluación (regla de eval/PRERREGISTRO.md, 2026-12-12).

Uso: python3 -I docs/evidencia/2026-12-12-alcance.py <informe.json> [...]
Respondibles: los casos de la batería sellada con tipo distinto de SIN_RESPUESTA y DEROGADO y con citas esperadas; el
denominador sale de la batería, no del informe (A03 P1): un caso ausente del informe cuenta como no alcanzado. Alcanzado:
alguna norma esperada está en las candidatas (abstención) o en las evidencias (respuesta). Falla si el informe repite un
caso o trae uno que no está en la batería.
"""
import json, sys

casos = {c['id']: c for c in (json.loads(l) for l in open('eval/cases/v1.1.jsonl'))}
for ruta in sys.argv[1:]:
    informe = json.load(open(ruta))
    ids = [r['caseId'] for r in informe['respuestas']]
    if len(ids) != len(set(ids)) or not set(ids) <= casos.keys():
        sys.exit(f'{ruta}: casos repetidos o ajenos a la batería')
    respondibles = {i for i, c in casos.items()
                    if c['tipo'] not in ('SIN_RESPUESTA', 'DEROGADO') and c.get('citas_esperadas')}
    n, cand, evid, hueco = len(respondibles), 0, 0, 0
    for r in informe['respuestas']:
        if r['caseId'] not in respondibles:
            continue
        esperadas = {e['norma_id'] for e in casos[r['caseId']]['citas_esperadas']}
        if r['kind'] == 'answer':
            alcanzada = bool(esperadas & {e['normaId'] for e in r['evidencias']})
            evid += alcanzada
            hueco += not alcanzada
        else:
            cand += bool(esperadas & set(r['candidatas']))
    print(f'{ruta}: respondibles {n} (en el informe {len(respondibles & set(ids))}), alcance {(cand + evid) / n:.1%} ({cand + evid}), '
          f'mitad candidatas {cand}, mitad evidencias {evid}, respuestas sin la norma esperada en la evidencia {hueco}')
