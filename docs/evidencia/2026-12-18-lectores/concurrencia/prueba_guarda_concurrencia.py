"""Pruebas de guarda-concurrencia.py con informes sintéticos, sin API ni red. Desde la raíz del repo: python3 -IB <este archivo>.
Además lee los tres informes guardados de 07cd1ca1 (concurrencia 1, sin errores) como control sobre datos reales.
La forma de un 429 final sale de `eval/run.ts` (`describirRespuesta`): una abstención `llm_no_disponible` con `causaTecnica.estadoHttp`."""
import glob
import json
import runpy
import tempfile
from pathlib import Path

G = runpy.run_path('docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py')
fila, evaluar, p95, leer = G['fila'], G['evaluar'], G['p95'], G['leer']


def lanza(f, *a):
    try:
        f(*a)
    except (ValueError, SystemExit, KeyError, AssertionError, TypeError):
        return True
    return False


def informe(replica, concurrencia=10, total=100, errores=0, estados=(), sitio='redactor', pipeline=(), duraciones=None, lote='L'):
    """Informe mínimo con lo que graba eval/run.ts: `concurrencia`, `resumen`, `respuestas`, `erroresPipeline`, `fallosVerificador`."""
    respuestas = [{'caseId': 'c%03d' % i, 'kind': 'answer', 'duracionMs': (duraciones or [1000] * total)[i]} for i in range(total)]
    for i, e in enumerate(estados):                              # abstenciones técnicas con su causa final
        respuestas[i] = {'caseId': 'c%03d' % i, 'kind': 'abstention', 'reason': 'llm_no_disponible', 'duracionMs': 5,
                         'causaTecnica': {'sitio': sitio, 'estadoHttp': e}}
    return {'lote': lote, 'replica': replica, 'concurrencia': concurrencia, 'duracionEstimadaSegundos': 600 + replica,
            'resumen': {'total': total, 'erroresTecnicos': errores, 'duracionP95Ms': 9000, 'duracionMedianaMs': 4000},
            'respuestas': respuestas, 'erroresPipeline': list(pipeline), 'fallosVerificador': []}


def tres(**k):
    return [informe(i, **k) for i in (1, 2, 3)]


def veredicto(rs):
    return evaluar([fila(r) for r in rs])


# --- p95 por caso: rango más cercano ---
assert p95([1000] * 100) == 1000 and p95(list(range(1, 101))) == 95 and p95([7]) == 7 and p95([]) is None
assert p95(list(range(1, 11))) == 10 and p95([5, 1, 3]) == 5          # rango más cercano: ceil(0,95 n), no floor, y ordena

# --- sin errores: la guarda no salta ---
v = veredicto(tres())
assert v['aplica'] is True and v['invalida_concurrencia'] is False and v['motivos'] == [] and v['concurrencia'] == 10, v

# --- exactamente 1 error técnico (1 %): no es «más de un 1 %»; invalida el embudo, no esta guarda ---
rs = tres(); rs[1] = informe(2, errores=1, estados=(500,))
v = veredicto(rs)
assert v['invalida_concurrencia'] is False and v['replicas_con_error_tecnico'] == [2], v
# --- 2 errores en 100 (2 %) en una réplica: más de un 1 %, invalida y se vuelve a concurrencia 1 ---
rs = tres(); rs[0] = informe(1, errores=2, estados=(500, 503))
v = veredicto(rs)
assert v['invalida_concurrencia'] is True and any('1 %' in m for m in v['motivos']), v
# --- un 429 final, aunque sea el único error: invalida ---
rs = tres(); rs[2] = informe(3, errores=1, estados=(429,))
v = veredicto(rs)
assert v['invalida_concurrencia'] is True and v['n429'] == [0, 0, 1] and any('429' in m for m in v['motivos']), v
# --- un 429 con sitio `etapa_busqueda` no entra en `erroresTecnicos` (run.ts:947-948), pero cuenta igual ---
rs = tres(); rs[1] = informe(2, errores=0, estados=(429,), sitio='etapa_busqueda')
v = veredicto(rs)
assert v['invalida_concurrencia'] is True and v['n429'] == [0, 1, 0], v
# --- un 429 en erroresPipeline (texto) o anidado en una causa de fallosVerificador también cuenta ---
rs = tres(); rs[1] = informe(2, errores=1, pipeline=['HTTP 429 al llamar al modelo'])
assert veredicto(rs)['n429'] == [0, 1, 0]
rs = tres(); rs[0]['fallosVerificador'] = [{'caseId': 'c001', 'causaTecnica': {'estadoHttp': 429}}]
assert veredicto(rs)['invalida_concurrencia'] is True
# un 14290 o un 4290 no es un 429; otro estado (500) tampoco
rs = tres(); rs[1] = informe(2, errores=1, pipeline=['id 14290 y 4290 ms'])
assert veredicto(rs)['n429'] == [0, 0, 0]
rs = tres(); rs[1] = informe(2, errores=1, estados=(500,))
assert veredicto(rs)['n429'] == [0, 0, 0]
# --- el umbral es relativo a `total`: 2 en 200 es 1 %, no más ---
rs = [informe(i, total=200, errores=2 if i == 1 else 0, estados=(500, 503) if i == 1 else ()) for i in (1, 2, 3)]
assert veredicto(rs)['invalida_concurrencia'] is False
rs = [informe(i, total=200, errores=3 if i == 1 else 0, estados=(500, 503, 500) if i == 1 else ()) for i in (1, 2, 3)]
assert veredicto(rs)['invalida_concurrencia'] is True
# --- concurrencia 1: se informa y la guarda no se aplica (es la vuelta atrás, no hay otra más segura) ---
rs = tres(concurrencia=1); rs[0] = informe(1, concurrencia=1, errores=3, estados=(500, 500, 429))
v = veredicto(rs)
assert v['concurrencia'] == 1 and v['aplica'] is False and v['invalida_concurrencia'] is False and v['n429'] == [1, 0, 0], v
# --- descriptivos: duración estimada de la réplica y p95 por caso ---
f = fila(tres(duraciones=list(range(1, 101)))[0])
assert f['duracion_estimada_s'] == 601 and f['p95_por_caso_ms'] == 95 and f['p95_resumen_ms'] == 9000 and f['mediana_resumen_ms'] == 4000, f
# --- falla cerrado: sin `resumen.total`, con réplicas que faltan, de lotes distintos o con concurrencia mezclada ---
sin = informe(1); del sin['resumen']['total']
assert lanza(fila, sin)
assert lanza(evaluar, [fila(informe(1)), fila(informe(2))])
assert lanza(evaluar, [fila(informe(1, lote='A')), fila(informe(2, lote='B')), fila(informe(3, lote='A'))])
assert lanza(evaluar, [fila(informe(1, concurrencia=1)), fila(informe(2)), fila(informe(3))])
assert lanza(evaluar, [fila(informe(1)), fila(informe(1)), fila(informe(3))])

# --- por la orden: archivos reales guardados de 07cd1ca1 (concurrencia 1, sin errores) ---
rutas = sorted(glob.glob('eval/resultados/*-07cd1ca1-*-r[123].json'))
assert len(rutas) == 3, rutas
real = leer(rutas)
(k, w), = real.items()
assert w['concurrencia'] == 1 and w['aplica'] is False and w['invalida_concurrencia'] is False and w['n429'] == [0, 0, 0], w
assert all(f['errores_tecnicos'] == 0 for f in w['replicas']), w
# el lector no escribe en el informe
with tempfile.TemporaryDirectory() as d:
    p = Path(d) / 'i.json'
    p.write_text(json.dumps(informe(1, errores=2, estados=(429, 500))))
    antes = p.read_bytes()
    fila(json.loads(p.read_bytes()))
    assert p.read_bytes() == antes

print('prueba_guarda_concurrencia: ok')
