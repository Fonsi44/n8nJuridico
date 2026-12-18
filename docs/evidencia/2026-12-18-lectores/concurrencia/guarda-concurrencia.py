"""Guarda de concurrencia de las ternas 2 (cita-corta) y 3 (fecha-marco). Desde raíz:
python3 -IB <este archivo> <informe.json>...   (los tres informes de un lote; varios lotes, cada uno por separado)

Solo lectura (laboratorio, 18/12). No usa API ni lee más que el informe. Aplica la decisión del propietario del 18/12:
con concurrencia 10, un 429 no recuperado, o más de un 1 % de errores técnicos, invalida la terna y se vuelve a concurrencia 1.

- 429 no recuperado: una causa técnica final con `estadoHttp` 429 (el proveedor reintenta los 429 por dentro; lo que llega a
  `causaTecnica` es lo que los reintentos no resolvieron: `eval/run.ts` `describirRespuesta`, `src/llm/anthropic.ts`). Se busca la
  clave `estadoHttp` == 429 en `respuestas`, `erroresPipeline` y `fallosVerificador`, SEA CUAL SEA el `sitio`: un 429 de
  `etapa_busqueda` no entra en `resumen.erroresTecnicos` (run.ts:947-948) y también invalida. Además, un barrido de texto sobre
  `erroresPipeline` busca el número 429 suelto: es conservador, y un falso positivo solo cuesta una repetición.
- Más de un 1 %: `resumen.erroresTecnicos / resumen.total` > 0,01 en alguna réplica, leído por réplica: con `total` 100, 2 o más
  errores técnicos. Exactamente 1 (1 %) no lo dispara.
- Con concurrencia 1 la guarda no se aplica (`aplica` falso): se informa y nada más.
- Descriptivos para la nota de lanzamiento: duración estimada de la réplica, p95 y mediana de `resumen` y p95 por caso (rango más
  cercano sobre `respuestas[].duracionMs`). No deciden.
Falla cerrado ante una réplica que falta o repetida, lotes mezclados, concurrencia mezclada o un informe sin `resumen.total`.
"""
import collections
import json
import math
import re
import sys
from pathlib import Path

NUMERO_429 = re.compile(r'(?<![\d.])429(?!\d)')
PCT_MAX = 1           # % de errores técnicos por réplica que no se supera


def exigir(c, m):
    if not c:
        raise SystemExit('guarda-concurrencia: ' + m)


def p95(xs):
    xs = sorted(xs)
    return xs[math.ceil(0.95 * len(xs)) - 1] if xs else None


def con_estado_429(o):
    """Cuántas causas con `estadoHttp` 429 hay en una estructura (claves y listas anidadas)."""
    if isinstance(o, dict):
        return sum((1 if k == 'estadoHttp' and v == 429 else con_estado_429(v)) for k, v in o.items())
    if isinstance(o, list):
        return sum(con_estado_429(x) for x in o)
    return 0


def fila(r):
    res = r.get('resumen')
    exigir(isinstance(res, dict) and type(res.get('total')) is int and res['total'] > 0
           and type(res.get('erroresTecnicos')) is int, 'sin resumen.total o resumen.erroresTecnicos')
    exigir(type(r.get('concurrencia')) is int and type(r.get('replica')) is int and isinstance(r.get('lote'), str),
           'sin concurrencia, replica o lote')
    pipeline = r.get('erroresPipeline', [])
    exigir(isinstance(pipeline, list) and isinstance(r.get('respuestas'), list), 'sin respuestas o erroresPipeline')
    n429 = (con_estado_429(r['respuestas']) + con_estado_429(pipeline) + con_estado_429(r.get('fallosVerificador', []))
            + sum(bool(NUMERO_429.search(x if isinstance(x, str) else json.dumps(x, ensure_ascii=False))) for x in pipeline
                  if not con_estado_429(x)))
    duraciones = [x['duracionMs'] for x in r['respuestas'] if type(x.get('duracionMs')) in (int, float)]
    return {'lote': r['lote'], 'replica': r['replica'], 'concurrencia': r['concurrencia'], 'total': res['total'],
            'errores_tecnicos': res['erroresTecnicos'], 'n429': n429,
            'duracion_estimada_s': r.get('duracionEstimadaSegundos'), 'p95_por_caso_ms': p95(duraciones),
            'p95_resumen_ms': res.get('duracionP95Ms'), 'mediana_resumen_ms': res.get('duracionMedianaMs')}


def evaluar(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas o hay repetidas')
    exigir(len({f['lote'] for f in filas}) == 1, 'lotes mezclados')
    exigir(len({f['concurrencia'] for f in filas}) == 1, 'concurrencia mezclada entre réplicas')
    filas = sorted(filas, key=lambda f: f['replica'])
    c = filas[0]['concurrencia']
    aplica = c > 1
    motivos = []
    if aplica:
        for f in filas:
            if f['n429']:
                motivos.append('429 no recuperado en la réplica %d (%d causas)' % (f['replica'], f['n429']))
            if f['errores_tecnicos'] * 100 > PCT_MAX * f['total']:
                motivos.append('más de un 1 %% de errores técnicos en la réplica %d (%d de %d)'
                               % (f['replica'], f['errores_tecnicos'], f['total']))
    return {'lote': filas[0]['lote'], 'concurrencia': c, 'aplica': aplica, 'invalida_concurrencia': bool(motivos),
            'motivos': motivos, 'n429': [f['n429'] for f in filas],
            'replicas_con_error_tecnico': [f['replica'] for f in filas if f['errores_tecnicos'] > 0], 'replicas': filas}


def leer(rutas):
    lotes = collections.defaultdict(list)
    for ruta in rutas:
        f = fila(json.loads(Path(ruta).read_bytes()))
        lotes[f['lote']].append(f)
    exigir(lotes, 'sin informes')
    return {lote: evaluar(fs) for lote, fs in lotes.items()}


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con los tres informes de un lote')
    print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=1))
