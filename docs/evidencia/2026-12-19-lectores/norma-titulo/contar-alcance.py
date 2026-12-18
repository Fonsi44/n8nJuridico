"""Contador propio del alcance de la variante, con la regla escrita en prediccion.md (ec55ca12) antes de medir. Solo lectura.

Uso desde la raíz del worktree: python3 -I <este> <lote> <base.json> <variante.json> [<lote> <base.json> <variante.json> ...]
Cada base/variante es la salida de docs/evidencia/2026-12-18-lectores/titulo/busqueda_v2.ts (base en árbol limpio, variante con el cambio).
No reutiliza la decisión de evaluar_titulo_v4.py (ya se usó para decidir); solo su carga del oro (cargar_oro).
«Con oro» = tiene citas esperadas y no se espera abstención (los casos sin/der quedan fuera de las cuentas de pérdidas y ganancias).
"""
import json
import runpy
import sys
from pathlib import Path

V4 = runpy.run_path('docs/evidencia/2026-12-18-lectores/titulo/evaluar_titulo_v4.py')
exigir, cargar_oro = V4['exigir'], V4['cargar_oro']


def normas_esperadas():
    out = {}
    for linea in Path('eval/cases/v1.1.jsonl').read_text(encoding='utf8').splitlines():
        c = json.loads(linea)
        out[c['id']] = set() if c['respuesta_oro']['abstencion_esperada'] else {e['norma_id'] for e in c['citas_esperadas']}
    return out


def contar(lote, base, variante, oro, normas):
    vs = {(f['caseId'], f['replica']): f for f in variante}
    exigir(len(vs) == len(variante) == len(base) and set(vs) == {(f['caseId'], f['replica']) for f in base}, 'pares distintos')
    r = dict(lote=lote, pares=len(base), reproducen=0, cambiadas_con_oro=[], cambiadas_sin_oro=[], norma_entra=[], norma_sale=[],
             bloque_oro_entra=[], bloque_oro_sale=[], bloque_oro_sale_de_aprobado=[])
    for b in base:
        k = (b['caseId'], b['replica'])
        v = vs[k]
        if b['control']['candidatas'] and b['control']['bloques']:
            r['reproducen'] += 1
        con_oro = bool(normas[b['caseId']])
        if b['ocho']['candidatas'] != v['ocho']['candidatas']:
            r['cambiadas_con_oro' if con_oro else 'cambiadas_sin_oro'].append(list(k))
        if not con_oro:
            continue
        nb, nv = set(b['ocho']['candidatas']), set(v['ocho']['candidatas'])
        if normas[b['caseId']] & nv and not normas[b['caseId']] & nb:
            r['norma_entra'].append(list(k))
        if normas[b['caseId']] & nb and not normas[b['caseId']] & nv:
            r['norma_sale'].append(list(k))
        bb, bv = oro[b['caseId']] & set(b['ocho']['bloques']), oro[b['caseId']] & set(v['ocho']['bloques'])
        if bv - bb:
            r['bloque_oro_entra'].append(list(k))
        if bb - bv:
            r['bloque_oro_sale'].append(list(k))
            if b['aprobado']:
                r['bloque_oro_sale_de_aprobado'].append(list(k))
    r['casos_norma_entra'] = sorted({k[0] for k in r['norma_entra']})
    r['casos_bloque_oro_entra'] = sorted({k[0] for k in r['bloque_oro_entra']})
    r['fraccion_reproduce'] = r['reproducen'] / r['pares']
    return r


if __name__ == '__main__':
    args = sys.argv[1:]
    exigir(len(args) >= 3 and len(args) % 3 == 0, 'Uso: <lote> <base.json> <variante.json> [...]')
    oro, normas = cargar_oro(), normas_esperadas()
    salida = []
    for i in range(0, len(args), 3):
        lote, b, v = args[i:i + 3]
        base, var = json.loads(Path(b).read_text())['filas'], json.loads(Path(v).read_text())['filas']
        salida.append(contar(lote, base, var, oro, normas))
    print(json.dumps(salida, ensure_ascii=False, indent=1))
