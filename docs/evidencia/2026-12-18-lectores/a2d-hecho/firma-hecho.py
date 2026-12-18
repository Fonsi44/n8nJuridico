"""Firma de HECHOPREGUNTA en el informe y su coherencia con el disparo. Desde raíz:
python3 -IB <este archivo> <disparos.json> <informe.json>...     (los informes de uno o más lotes, con sus tres réplicas)
donde <disparos.json> es la salida de disparos-hecho.ts sobre esos mismos informes:
  node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/a2d-hecho/disparos-hecho.ts <informes...> > <disparos.json>

Solo lectura (laboratorio, 18/12). No usa API. Reutiliza el embudo congelado (acf17b76…) solo para la batería y los casos
respondibles; NO usa articulo-casos.py, de modo que se lee aunque ese lector aborte.

Firma de HECHOPREGUNTA, tal como la graba eval/run.ts: abstención con reason `sin_evidencia`, `text` que empieza por «La
pregunta pide un hecho de su caso» (run.ts:574 guarda el mensaje; el informe sí lo trae) y `veredictoVerificador` null
(run.ts:685: solo el mensaje exacto del verificador da false). La selección del verificador va presente (`seleccionVerificador`).

Por réplica informa:
- estado de cada par marcado por el disparo: `firma`, `verificador_antes` (abstención por el verificador, false), `responde`,
  `abstiene_otra` o `texto_de_hecho_incoherente` (mensaje de hecho con otra razón o con el verificador distinto de null);
- firmas fuera de los pares marcados, y pares marcados que no abstienen por sin_evidencia (`disparos_sin_abstencion`);
- fuera_respondibles / fuera_no_respondibles: pares con disparo o firma fuera de sin-lsc-firma y sin-et-acta, según estén o no
  entre los 75 respondibles del embudo (la regla solo revierte por los respondibles);
- validez de lo que graba eval/run.ts: `planEfectivo` en toda respuesta con candidatas, selección presente con verificador true
  y con la firma, y ausente con false;
- `coherente`: ninguna de las anteriores falla. Una réplica incoherente significa que el cambio no está aplicado: invalida.
"""
import collections
import hashlib
import json
import runpy
import sys
from pathlib import Path

RUTA_EMBUDO = Path('docs/evidencia/2026-12-16-embudo-replicas.py')
if hashlib.sha256(RUTA_EMBUDO.read_bytes()).hexdigest() != 'acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d':
    raise SystemExit('revisar versión del embudo')
_argumentos = sys.argv
try:
    sys.argv = [str(RUTA_EMBUDO)]
    EMB = runpy.run_path(str(RUTA_EMBUDO))
finally:
    sys.argv = _argumentos
exigir = EMB['exigir']

PREFIJO = 'La pregunta pide un hecho de su caso'
PROPIOS = ('sin-et-acta', 'sin-lsc-firma')
MENSAJE_VERIFICADOR = 'La evidencia encontrada no responde a la pregunta'


def clasificar(x):
    if x['kind'] == 'answer':
        return 'responde'
    texto = x.get('text') or ''
    if texto.startswith(PREFIJO):
        ok = x.get('reason') == 'sin_evidencia' and x.get('veredictoVerificador') is None
        return 'firma' if ok else 'texto_de_hecho_incoherente'
    if x.get('reason') == 'sin_evidencia' and x.get('veredictoVerificador') is False and texto == MENSAJE_VERIFICADOR:
        return 'verificador_antes'
    return 'abstiene_otra'


def fila(r, disparos, sin_plan=None):
    exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == EMB['sha'], 'batería')
    xs = {x['caseId']: x for x in r['respuestas']}
    exigir(len(xs) == len(r['respuestas']), 'casos repetidos')
    disparos = sorted(disparos)
    exigir(all(i in xs for i in disparos), 'disparo de un caso ausente del informe')
    if sin_plan is not None:
        exigir(sum(1 for x in r['respuestas'] if not x.get('planEfectivo')) == sin_plan, 'los disparos no son de este informe (sinPlan)')
    clases = {i: clasificar(x) for i, x in xs.items()}
    firmas = sorted(i for i, c in clases.items() if c == 'firma')
    texto_incoherente = sorted(i for i, c in clases.items() if c == 'texto_de_hecho_incoherente')
    estado = {i: clases[i] for i in disparos}
    fuera_de_disparos = sorted(set(firmas) - set(disparos))
    sin_abstencion = sorted(i for i in disparos if clases[i] not in ('firma', 'verificador_antes'))
    fuera = sorted((set(disparos) | set(firmas)) - set(PROPIOS))
    seleccion = []
    for i, x in xs.items():
        con = bool(x.get('seleccionVerificador'))
        v = x.get('veredictoVerificador')
        if (v is True or clases[i] == 'firma') and not con or v is False and con:
            seleccion.append(i)
    plan_ausente = sorted(i for i, x in xs.items() if x.get('candidatasPipeline') and not x.get('planEfectivo'))
    coherente = not (fuera_de_disparos or sin_abstencion or texto_incoherente or seleccion or plan_ausente)
    return {'replica': r['replica'], 'valida_batería': True, 'disparos': disparos, 'estado': estado, 'firmas': firmas,
            'firma_en_sin_lsc_firma': 'sin-lsc-firma' in firmas, 'firma_en_sin_et_acta': 'sin-et-acta' in firmas,
            'firmas_fuera_de_disparos': fuera_de_disparos, 'disparos_sin_abstencion': sin_abstencion,
            'texto_de_hecho_incoherente': texto_incoherente, 'seleccion_incoherente': sorted(seleccion),
            'plan_ausente_con_candidatas': plan_ausente,
            'fuera_respondibles': [i for i in fuera if i in EMB['responden']],
            'fuera_no_respondibles': [i for i in fuera if i not in EMB['responden']], 'coherente': coherente}


def terna(filas):
    exigir(sorted(f['replica'] for f in filas) == [1, 2, 3], 'faltan réplicas')
    con = sum(f['firma_en_sin_lsc_firma'] for f in filas)
    return {'firmas_por_replica': [len(f['firmas']) for f in sorted(filas, key=lambda f: f['replica'])],
            'replicas_con_firma_en_sin_lsc_firma': con, 'firma_en_al_menos_2': con >= 2,
            'coherente': all(f['coherente'] for f in filas),
            'fuera_respondibles': sorted({i for f in filas for i in f['fuera_respondibles']}),
            'fuera_no_respondibles': sorted({i for f in filas for i in f['fuera_no_respondibles']})}


def leer(rutas, disparos_json):
    por_archivo = {d['archivo']: d for d in disparos_json}
    exigir(len(por_archivo) == len(disparos_json), 'disparos repetidos')
    lotes = collections.defaultdict(list)
    for ruta in rutas:
        r = json.loads(Path(ruta).read_bytes())
        d = por_archivo.get(Path(ruta).name)
        exigir(d is not None, 'sin disparos para ' + Path(ruta).name)
        exigir(d['replica'] == r['replica'] and d['revision'] == r['revisionGit'][:8] and d['respuestas'] == len(r['respuestas']),
               'los disparos no son de este informe')
        lotes[r['lote']].append((r['revisionGit'], fila(r, d['disparos'], d['sinPlan'])))
    exigir(lotes, 'sin informes')
    salida = {}
    for lote, pares in lotes.items():
        exigir(len({rev for rev, _ in pares}) == 1, 'una sola revisión por lote')
        filas = sorted((f for _, f in pares), key=lambda f: f['replica'])
        salida[lote] = {'revision': pares[0][0], 'replicas': filas, 'terna': terna(filas)}
    exigir(len(por_archivo) == len(rutas), 'hay disparos de informes que no se leen')
    return salida


if __name__ == '__main__':
    exigir(len(sys.argv) >= 3, 'Uso desde raíz: <disparos.json> <informes...>')
    print(json.dumps(leer(sys.argv[2:], json.loads(Path(sys.argv[1]).read_bytes())), ensure_ascii=False, indent=1))
