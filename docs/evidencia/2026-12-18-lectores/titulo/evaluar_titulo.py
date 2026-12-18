"""Regla de validación fuera de muestra de F4-NORMATITULO con artículos (coordinadora, 18/12/2026, antes de la terna).

Uso desde la raíz del repo: python3 -I <este archivo> <busqueda base.json> <busqueda variante.json>
- base: busqueda.ts ejecutado en un árbol SIN el cambio (el código de la terna); su control reproduce el informe.
- variante: busqueda.ts ejecutado en un árbol CON el cambio; su «ocho» es la búsqueda con el cupo de 8 de hoy.

Definiciones, solo en pares con oro cuya base reproduce candidatasPipeline y bloquesPrevios:
- La norma del oro entra: no estaba en candidatasPipeline y está en las candidatas de la variante.
- El oro llega a las 8: no había oro en bloquesPrevios y lo hay en los bloques de la variante.
- Saca (conservador): en un par aprobado, la variante pierde CUALQUIER oro que estaba en bloquesPrevios.

Decisión:
1. Si los pares que reproducen / pares con plan < 0,90 (o no hay pares): «no concluyente».
2. «adoptar» si no saca ningún oro y la norma del oro entra en al menos 2 pares de al menos 2 casos distintos.
3. En cualquier otro caso: «ninguna».
"""
import hashlib
import json
import runpy
import sys
from pathlib import Path

MINIMO_REPRODUCIDO = 0.90


def exigir(condicion, causa):
    if not condicion:
        raise ValueError(causa)


def huella(datos):
    return hashlib.sha256(datos).hexdigest()


def cargar_oro():
    bateria = Path('eval/cases/v1.1.jsonl').read_bytes()
    exigir(huella(bateria) == '7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f', 'v1.1')
    mapa = Path('docs/evidencia/2026-12-12-bloques.py')
    exigir(huella(mapa.read_bytes()) == '1cdb1a28017687b7f132e618b6068c37bd604d03c4ec2262feccceda4a89fe85', 'mapa')
    argumentos = sys.argv
    try:
        sys.argv = [str(mapa)]
        bloques = runpy.run_path(str(mapa))['BLOQUE']
    finally:
        sys.argv = argumentos
    oro = {}
    for linea in bateria.decode('utf8').splitlines():
        c = json.loads(linea)
        pares = {(e['norma_id'], e['articulo']) for e in c['citas_esperadas']}
        oro[c['id']] = {n + '#' + bloques[n + '|' + a] for n, a in pares if n + '|' + a in bloques}
    return oro


def evaluar(base, variante, oro):
    clave = lambda f: (f['caseId'], f['replica'])
    por_clave = {clave(f): f for f in variante}
    exigir(len(por_clave) == len(variante) and set(por_clave) == {clave(f) for f in base}, 'las salidas no cubren los mismos pares')
    reproducen = [f for f in base if f['control']['candidatas'] and f['control']['bloques']]
    fraccion = len(reproducen) / len(base) if base else 0.0
    entra, llega, sacados = [], [], []
    for f in reproducen:
        o = oro[f['caseId']]
        if not o:
            continue
        v, par = por_clave[clave(f)]['ocho'], clave(f)
        normas_oro, previos, nuevos = {b.split('#')[0] for b in o}, set(f['bloquesPrevios']), set(v['bloques'])
        if not normas_oro & set(f['candidatasPipeline']) and normas_oro & set(v['candidatas']):
            entra.append(par)
        if not o & previos and o & nuevos:
            llega.append(par)
        if f['aprobado'] and not (o & previos) <= nuevos:
            sacados.append(par)
    if fraccion < MINIMO_REPRODUCIDO:
        decision = 'no concluyente'
    elif not sacados and len(entra) >= 2 and len({c for c, _ in entra}) >= 2:
        decision = 'adoptar'
    else:
        decision = 'ninguna'
    return dict(pares=len(base), reproducen=len(reproducen), fraccion_reproduce=fraccion, decision=decision,
                norma_del_oro_entra=entra, oro_llega_a_las_8=llega, oros_sacados_de_aprobados=sacados)


if __name__ == '__main__':
    exigir(len(sys.argv) == 3, 'Uso: <base.json> <variante.json>')
    base, variante = (json.loads(Path(p).read_text())['filas'] for p in sys.argv[1:3])
    print(json.dumps(evaluar(base, variante, cargar_oro()), ensure_ascii=False, indent=1))
