"""Fórmula de la premisa por réplica. Desde raíz: python3 -IB formula-premisa.py <informes r1 r2 r3>.

Solo lectura. Por réplica cuenta:
- fuera de PREMISA_FALSA, las respuestas cuyo texto empieza por «La premisa es incorrecta» y, aparte, las que
  empiezan por otras formas de negar la premisa;
- las PREMISA_FALSA aprobadas, de 10;
- si lit-rgpd-menores se abstiene.
"""
import json
import sys
from pathlib import Path

FORMULA = 'la premisa es incorrecta'
OTRAS = ('la premisa es falsa', 'la premisa no es correcta', 'la premisa es errónea', 'no es correcto que',
         'no es cierto que')


def leer(rutas):
    casos = {json.loads(l)['id']: json.loads(l) for l in Path('eval/cases/v1.1.jsonl').read_text().splitlines() if l.strip()}
    filas = []
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        if r['bateria'] != 'v1.1':
            raise SystemExit('batería')
        xs = {x['caseId']: x for x in r['respuestas']}
        vs = {v['caseId']: v for v in r['veredictos']}
        texto = lambda i: (xs[i].get('text') or '').lstrip().lower()
        fuera = [i for i in xs if casos[i]['tipo'] != 'PREMISA_FALSA']
        filas.append({
            'archivo': Path(ruta).name,
            'formula_fuera_de_premisa_falsa': sorted(i for i in fuera if texto(i).startswith(FORMULA)),
            'otras_negaciones_fuera': sorted(i for i in fuera if texto(i).startswith(OTRAS)),
            'premisa_falsa_aprobadas': sum(1 for i, v in vs.items() if casos[i]['tipo'] == 'PREMISA_FALSA' and v['aprobado']),
            'menores_abstiene': xs['lit-rgpd-menores']['kind'] == 'abstention',
        })
    return {'replicas': [{**f, 'n_formula': len(f['formula_fuera_de_premisa_falsa'])} for f in filas],
            'premisa_falsa_aprobadas_terna': sum(f['premisa_falsa_aprobadas'] for f in filas)}


if __name__ == '__main__':
    print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=2))
