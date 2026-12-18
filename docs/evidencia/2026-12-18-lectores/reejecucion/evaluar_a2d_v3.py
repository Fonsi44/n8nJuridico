"""Regla v3 de validación fuera de muestra de A2d (coordinadora, 18/12/2026, fijada antes de la terna).

v2: el umbral exige además 2 casos distintos; la v1 solo contaba pares.
v3: informa también de los oros perdidos en pares no aprobados (P3 de la revisora). No decide.

Uso desde la raíz del repo: python3 -I <este archivo> <salida.json de reejecutar_v2.ts>

Definiciones:
- Par: (caso, réplica) de la terna reejecutada. Con plan: la fila trae planEfectivo. Reproduce: la variante actual da
  exactamente los bloquesPrevios y sus huellas (control de reejecutar_v2.ts).
- Mete / saca: criterio del embudo congelado, sobre los bloques oro del mapa sellado 2026-12-12-bloques.py, y solo en
  los pares que reproducen.
  - Mete: el par no tenía ningún oro en bloquesPrevios y A2d tiene alguno. Cuenta cualquier caso.
  - Saca (conservador): en un par aprobado, A2d pierde CUALQUIER oro que estaba en bloquesPrevios, aunque conserve otro.

Decisión:
1. Si reproducidas / con_plan < 0,90 (o no hay pares con plan): «no concluyente».
2. «adoptar» si A2d no saca ningún oro y mete el oro en al menos 3 pares de al menos 2 casos distintos.
3. En cualquier otro caso: «ninguna».
Los aprobados con oro que no reproducen se informan aparte y no bloquean.
"""
import hashlib
import json
import runpy
import sys
from pathlib import Path

VARIANTE = 'A2d'
MINIMO_REPRODUCIDO = 0.90
MINIMO_METIDOS = 3
MINIMO_CASOS = 2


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


def evaluar(filas, oro):
    con_plan = [f for f in filas if not f.get('sinPlan')]
    reproducidas = [f for f in con_plan if f['control']['reproduce']]
    fraccion = len(reproducidas) / len(con_plan) if con_plan else 0.0
    sacados, sacados_no_aprobados, metidos, cambiados = [], [], [], 0
    for f in reproducidas:
        o, previos, nuevos = oro[f['caseId']], set(f['bloquesPrevios']), set(f['variantes'][VARIANTE])
        par = (f['caseId'], f['replica'])
        cambiados += nuevos != previos
        if not (o & previos) <= nuevos:
            (sacados if f['aprobado'] else sacados_no_aprobados).append(par)
        if not o & previos and o & nuevos:
            metidos.append(par)
    if fraccion < MINIMO_REPRODUCIDO:
        decision = 'no concluyente'
    elif not sacados and len(metidos) >= MINIMO_METIDOS and len({c for c, _ in metidos}) >= MINIMO_CASOS:
        decision = 'adoptar'
    else:
        decision = 'ninguna'
    aprobadas_sin_reproducir = sorted((f['caseId'], f['replica']) for f in con_plan
                                      if f['aprobado'] and not f['control']['reproduce']
                                      and oro[f['caseId']] & set(f['bloquesPrevios']))
    return dict(filas=len(filas), con_plan=len(con_plan), reproducidas=len(reproducidas), fraccion_reproduce=fraccion,
                decision=decision, oros_sacados_de_aprobados=sacados, oros_sacados_de_no_aprobados=sacados_no_aprobados,
                oros_metidos=metidos,
                casos_metidos=sorted({c for c, _ in metidos}), pares_cambiados=cambiados,
                aprobadas_con_oro_sin_reproducir=aprobadas_sin_reproducir)


if __name__ == '__main__':
    exigir(len(sys.argv) == 2, 'Uso: <salida.json>')
    datos = json.loads(Path(sys.argv[1]).read_text())
    print(json.dumps(dict(lote=datos['lote'], **evaluar(datos['filas'], cargar_oro())), ensure_ascii=False, indent=1))
