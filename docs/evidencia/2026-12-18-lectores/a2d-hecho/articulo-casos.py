"""Pérdidas por la etapa «artículo» por réplica y por caso. Desde raíz: python3 -IB <este archivo> <informe.json>...

Solo lectura (laboratorio, 18/12). Mide el mecanismo de A2d activo: los pares (caso, réplica) respondibles no
aprobados cuya traza tiene la norma esperada entre las candidatas pero ningún bloque oro en `bloquesPrevios`,
con el criterio `paso` del embudo congelado (2026-12-16-embudo-replicas.py, acf17b76). Cuenta igual las
abstenciones indebidas y las respuestas rechazadas: es causas["articulo"] + rechazadas_por["articulo"] de `contar`,
y exige que el total coincida. Esa suma no depende de HECHOPREGUNTA: `paso` clasifica con las candidatas y los
bloques previos, que existen antes de que se abstenga.

Por réplica informa además:
- las pérdidas anteriores a `selectBlocks` (etapas fecha y norma), que A2d no puede cambiar;
- los 8 casos nombrados por la validación fuera de muestra de A2d (aprobados y pérdidas por etapa);
- los 50 estables de la guarda: cuántos no se aprueban y en qué etapa se pierden.
"""
import collections
import hashlib
import json
import runpy
import sys
from pathlib import Path

RUTA = Path('docs/evidencia/2026-12-16-embudo-replicas.py')
if hashlib.sha256(RUTA.read_bytes()).hexdigest() != 'acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d':
    raise SystemExit('revisar versión del embudo')
_argumentos = sys.argv
try:
    sys.argv = [str(RUTA)]
    EMB = runpy.run_path(str(RUTA))
finally:
    sys.argv = _argumentos
exigir = EMB['exigir']

NOMBRADOS = ('lit-lec-verbal', 'lit-lpac-registro', 'lit-rgpd-confidencialidad', 'pre-et-despido',
             'temp-lsc-capital-formacion', 'temp-rgpd-apercibimiento', 'turn-lpac-expediente', 'turn-rgpd-acceso')
ESTABLES = frozenset('''der-lau-competencia-2001 der-lau-competencia-2026 der-lau-procedimiento-2001
der-lau-procedimiento-2026 der-lau-retracto der-lau-retracto-2026 der-ley30-objeto der-lsc-nueva-empresa
lit-et-fiestas lit-et-jornada lit-et-vacaciones lit-lau-desgaste lit-lau-fianza lit-lau-obras lit-lau-tanteo
lit-lgt-cuota lit-lgt-plazo lit-lgt-prescripcion lit-lpac-audiencia lit-lpac-reposicion lit-lrjsp-competencia
lit-lrjsp-convenio lit-lrjsp-dano lit-lsc-capital-sa lit-rgpd-bloqueo lit-rgpd-confidencialidad lit-rgpd-imagenes
pre-et-despido pre-lsc-capital sin-et-acta sin-et-convenio sin-et-horas-efectivas sin-lau-fianza-ingreso sin-lau-uso
sin-lgt-interrupcion sin-lpac-entrada sin-lpac-materia sin-lpac-texto sin-lph-acuerdo sin-lph-cuota sin-lrjsp-importe
sin-rgpd-captura temp-lgt-recargo-mensual temp-lsc-capital-euro temp-lsc-retribucion-anterior
temp-lsc-retribucion-posterior turn-et-disfrute turn-lsc-informacion turn-lsc-liquidacion turn-rgpd-acceso'''.split())
exigir(len(ESTABLES) == 50, 'estables')


def leer_replica(r):
    xs = {x['caseId']: x for x in r['respuestas']}
    vs = {v['caseId']: v for v in r['veredictos']}
    # Falla cerrado: una respuesta ausente de un par no aprobado no puede bajar el recuento en silencio.
    exigir(len(xs) == len(r['respuestas']) and len(vs) == len(r['veredictos']) and xs.keys() == vs.keys(),
           'respuestas y veredictos no coinciden')
    etapa = {}
    for i in sorted(EMB['responden'] & vs.keys()):
        v = vs[i]
        if v.get('abstencion') in EMB['tecnicas'] or v['aprobado']:
            continue
        etapa[i] = EMB['paso'](xs[i])[0]
    return xs, vs, etapa


def fila(r):
    exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == EMB['sha'], 'batería')
    c = EMB['contar'](r)
    exigir(c['causas']['indeterminada'] == 0 and c['rechazadas_por']['indeterminada'] == 0, 'pares indeterminados')
    xs, vs, etapa = leer_replica(r)
    articulo = sorted(i for i, e in etapa.items() if e == 'articulo')
    exigir(len(articulo) == c['causas']['articulo'] + c['rechazadas_por']['articulo'] == sum(c['perdidas_articulo'].values()),
           'cuadre con contar')
    previas = sorted(i for i, e in etapa.items() if e in ('fecha', 'norma'))
    exigir(len(previas) == c['causas']['fecha'] + c['causas']['norma'] + c['rechazadas_por']['norma'], 'cuadre previas')
    def donde(i):
        if vs[i]['aprobado']:
            return 'aprobado'
        if i in etapa:
            return etapa[i]
        return 'tecnica' if vs[i].get('abstencion') in EMB['tecnicas'] else 'no_respondible'
    nombrados = {i: donde(i) for i in NOMBRADOS}
    estables_perdidos = {i: donde(i) for i in sorted(ESTABLES) if i in vs and not vs[i]['aprobado']}
    return {'replica': r['replica'], 'valida': c['valida'], 'aciertos': c['aciertos'],
            'articulo': len(articulo), 'articulo_casos': articulo,
            'antes_de_selectBlocks': len(previas), 'antes_casos': previas,
            'nombrados_aprobados': sum(v == 'aprobado' for v in nombrados.values()),
            'nombrados_perdidos_en_articulo': sum(v == 'articulo' for v in nombrados.values()),
            'nombrados': nombrados, 'estables_no_aprobados': estables_perdidos}


def leer(rutas):
    filas, revisiones = [], set()
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        revisiones.add(r['revisionGit'])
        filas.append(fila(r))
    exigir(len(revisiones) == 1, 'una sola revisión')
    return {'revision': revisiones.pop(), 'replicas': filas,
            'articulo_por_replica': [f['articulo'] for f in filas],
            'articulo_suma': sum(f['articulo'] for f in filas),
            'articulo_peor_replica': max(f['articulo'] for f in filas),
            'nombrados_aprobados_suma': sum(f['nombrados_aprobados'] for f in filas),
            'por_caso_articulo': dict(collections.Counter(i for f in filas for i in f['articulo_casos']).most_common())}


if __name__ == '__main__':
    exigir(len(sys.argv) >= 2, 'Uso desde raíz con uno o más informes de un mismo lote')
    print(json.dumps(leer(sys.argv[1:]), ensure_ascii=False, indent=2))
