"""Regla v2 de validación fuera de muestra de F4-NORMATITULO con artículos (coordinadora y revisora, 18/12/2026).

Uso desde la raíz del repo: python3 -I <este archivo> <busqueda_v2 base.json> <busqueda_v2 variante.json>
- base: busqueda_v2.ts en un árbol SIN el cambio (el código de la terna); su control reproduce el informe.
- variante: busqueda_v2.ts en el árbol CON el cambio; su «ocho» es la búsqueda con el cupo de 8 de hoy.

v2: decide con oro_llega_a_las_8 (no con norma_del_oro_entra), añade «pendiente» e informa de las consultas.

Definiciones, solo en pares con oro cuya base reproduce candidatasPipeline y bloquesPrevios:
- La norma del oro entra: no estaba en candidatasPipeline y está en las candidatas de la variante (solo se informa).
- El oro llega a las 8: no había oro en bloquesPrevios y lo hay en los bloques de la variante.
- Saca (conservador): en un par aprobado, la variante pierde CUALQUIER oro que estaba en bloquesPrevios.

Decisión:
1. Si los pares que reproducen / pares con plan < 0,90 (o no hay pares): «no concluyente».
2. Si saca algún oro: «ninguna».
3. «adoptar» si el oro llega a las 8 en al menos 2 pares de al menos 2 casos distintos.
4. Si no, «pendiente»: no saca nada, pero no llega al umbral.

Consultas (en todos los pares, se informa y no decide): eventos «searching» de base y variante comparados por par como
multiconjuntos. «dejadas» las hace la base y no la variante; «nuevas», al revés. «por título»: las dejadas cuyos términos
son exactamente las tituloWords de una búsqueda del plan.
"""
import hashlib
import json
import runpy
import sys
from collections import Counter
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


def consultas(base, por_clave):
    total_b = total_v = dejadas = nuevas = por_titulo = 0
    pares_titulo = []
    for f in base:
        v = por_clave[(f['caseId'], f['replica'])]
        cb, cv = Counter(f['ocho']['consultas']), Counter(v['ocho']['consultas'])
        total_b, total_v = total_b + sum(cb.values()), total_v + sum(cv.values())
        menos, mas = cb - cv, cv - cb
        dejadas, nuevas = dejadas + sum(menos.values()), nuevas + sum(mas.values())
        titulos = {' '.join(s['tituloWords']) for s in f['searches'] if s['tituloWords']}
        n = sum(k for t, k in menos.items() if t in titulos)
        if n:
            por_titulo += n
            pares_titulo.append((f['caseId'], f['replica']))
    return dict(base=total_b, variante=total_v, dejadas=dejadas, nuevas=nuevas, por_titulo_dejadas=por_titulo,
                pares_con_consultas_por_titulo_dejadas=pares_titulo)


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
    elif sacados:
        decision = 'ninguna'
    elif len(llega) >= 2 and len({c for c, _ in llega}) >= 2:
        decision = 'adoptar'
    else:
        decision = 'pendiente'
    return dict(pares=len(base), reproducen=len(reproducen), fraccion_reproduce=fraccion, decision=decision,
                norma_del_oro_entra=entra, oro_llega_a_las_8=llega, oros_sacados_de_aprobados=sacados,
                consultas=consultas(base, por_clave))


if __name__ == '__main__':
    exigir(len(sys.argv) == 3, 'Uso: <base.json> <variante.json>')
    base, variante = (json.loads(Path(p).read_text())['filas'] for p in sys.argv[1:3])
    print(json.dumps(evaluar(base, variante, cargar_oro()), ensure_ascii=False, indent=1))
