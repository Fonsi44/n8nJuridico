"""Lector de la terna de DOS_PLANES (laboratorio, 19/12). Solo lectura: sin API, sin red. Desde la raíz, con python3 -IB.

    python3 -IB <este archivo> --antes   <lote_base> <rev_base> <rev_a_lanzar>             --archivos <a,b,c>
    python3 -IB <este archivo> --decidir <lote_base> <rev_base> <lote1> <rev1> [<lote2> <rev2>] --archivos <a,b,c> [--ensayo]
    ...opcional en las dos órdenes: --embudo-v3 <ruta>   (solo para ensayar con un embudo aún sin sellar)

Aplica `REGLA-terna-dos-planes.md`. Base y terna a concurrencia 10. Reutiliza, con su hash fijado (si uno cambia, aborta): el embudo v3
de réplicas (validez, aciertos, etapas; es el v2 con los topes de candidatas y de bloques como parámetro, porque el v2 aborta ante la
lista fusionada de DOS_PLANES), la guarda de concurrencia (429, errores técnicos), `p0-historial.py` (P0 nuevo) y `articulo-casos.py`
(solo su lista de 50 estables). Veredictos: `no_lanzar`, `repetir`, `no_integrar` e `integrar`.

`--ensayo` (solo para el ensayo en seco, base contra base): no exige que el lote sea otro ni que conste `dosPlanes`, y lee con los
topes de la base. Nunca decide nada: la salida lleva `ensayo: true` y el código de salida no es 0 aunque el veredicto sea `integrar`.
"""
import collections
import glob
import hashlib
import importlib.util
import json
import re
import runpy
import subprocess
import sys
from pathlib import Path

CONCURRENCIA = 10
TOPES_BASE = (5, 8)        # candidatas y bloques de un plan único
TOPES_CANDIDATO = (10, 12)  # DOS_PLANES: dos brazos de 5 candidatas, y 1,5 × 8 bloques
# Umbrales de la regla (se justifican en ella, con `azar-dos-planes.py`). Aciertos: mínimo de las 3 réplicas; recuperación R: máximo.
DA_INTEGRAR, DR_INTEGRAR = 6, 4      # peor réplica: aciertos suben >= 6 y los fallos de recuperación bajan >= 4
DA_REPETIR, DR_REPETIR = 3, 3        # zona de repetición: ambos señalan el sentido y no llegan a lo de arriba
SUELO = 7                            # veto: la peor réplica pierde 7 aciertos o más respecto de la peor de la base
INDEBIDAS_VETO = 5                   # veto: la peor réplica de abstenciones indebidas sube 5 o más
ABSTENCIONES_MIN = 22                # veto: abstenciones correctas por réplica (de 25) menores que 22 (nunca vistas en 33 réplicas guardadas)
ABSTENCIONES_SUMA = 6                # veto: la suma de las 3 réplicas baja 5 o más respecto de la base
CITAS_MIN = 0.99                     # veto: precisión de citas por réplica
CITAS_MALAS_MAX = 2                  # veto: más de 2 citas incorrectas en total (la base: 0 en 11 lotes)
CANDIDATO = '8bcf1c5f6fab20b470729a9b5946076697822695'   # único commit que se lanza; 53214edb (NO APTA) y cualquier otro: no_lanzar o lote inválido
# P0 (corrección antes de datos, decisión de Dirección 03:51; la regla de las 03:40, suma o peor réplica por encima de la base, vetaba el 100 % de ternas sin cambio):
# (a) suma de las 3 réplicas > suma de la base + P0_SUMA_MARGEN, (b) alguna réplica > P0_MAX, (c) P0 nuevo, (d) caso con P0 en P0_CASO_REPLICAS de las 3 réplicas y en 0 de las 3 de la base.
P0_SUMA_MARGEN = 6
P0_MAX = 3
P0_CASO_REPLICAS = 3                 # (d): con 2 de 3 la falsa alarma medida era del 99 %; con 3 de 3, 61 % (casi todo `sin-lsc-firma`, defecto conocido de lotes viejos)
HECHO_MAX = 3                        # veto: más de 3 abstenciones por hecho en casos respondibles, en total (la base: 0)
HECHO_PREFIJO = 'La pregunta pide un hecho de su caso'   # texto de la abstención de la puerta de hecho (`NO_ACREDITA`, src/pipeline/hecho.ts)
FECHA_MAX = 3                        # veto: más de 3 `fecha_por_precisar` en total (la base: 0 de 6 réplicas)
ESTABLES_MAX = 2                     # veto: más de 2 estables perdidos (no aprobados en 2 o más de las 3 réplicas)
COSTE_MAX = 1.35                     # veto: coste por pregunta mayor que 1,35 veces el de la base (predicho: 1,09 a 1,32)
SHA40 = re.compile('[0-9a-f]{40}')
IDENTIFICADOR = re.compile(r'\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-[0-9a-f-]{36}')
RUTAS_CODIGO = (':(top)src', ':(top)tests', ':(top)eval', ':(top,exclude)eval/resultados', ':(top)package.json', ':(top)pnpm-lock.yaml')
# Lo único que puede cambiar el árbol a lanzar respecto de la base es la lista de archivos del candidato, que se pasa con `--archivos`
# (la fija la ficha, con el commit del candidato). Esto no se admite nunca, esté o no en la lista.
PROHIBIDOS = ('eval/judge.ts', 'eval/cases/', 'eval/PRERREGISTRO.md', 'src/core/')
OBLIGADO = 'src/pipeline/run.ts'
CLAVES_IGUALES = ('juez', 'bateria', 'sha256Bateria', 'fuente', 'umbral', 'modelo', 'esfuerzoRedactor', 'verificador',
                  'implicacion', 'precios', 'concurrencia')
RUTA_EMBUDO = 'docs/evidencia/2026-12-19-lectores/dos-planes/embudo-replicas-v3.py'
RUTA_GUARDA = 'docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py'
RUTA_P0 = 'docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py'
RUTA_ARTICULO = 'docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py'
SHA_EMBUDO = '8a932a33af6404555d185b254aeb33eb586a411344650ed2829e124d707ae9d2'
SHA_GUARDA = 'd838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68'
SHA_P0 = '39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13'
SHA_ARTICULO = 'ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6'
# Los 38 casos respondibles que la base aprueba siempre: aprobados en las 6 réplicas de 66b31d05 (a 1) y 7ec9b0c7 (a 10).
ESTABLES38 = tuple('''lit-et-fiestas lit-et-forma lit-et-jornada lit-et-prueba lit-et-vacaciones lit-lau-anticipo lit-lau-desgaste lit-lau-fianza
lit-lau-obras lit-lau-tanteo lit-lec-verbal lit-lgt-cuota lit-lgt-plazo lit-lgt-prescripcion lit-lpac-dias lit-lpac-registro
lit-lpac-reposicion lit-lpac-resolver lit-lrjsp-competencia lit-lrjsp-convenio lit-lrjsp-dano lit-lrjsp-subdelegacion lit-lsc-capital-sa
lit-lsc-formulacion lit-rgpd-bloqueo lit-rgpd-confidencialidad lit-rgpd-imagenes lit-rgpd-menores pre-lpac-dudas temp-lsc-capital-euro
temp-lsc-capital-formacion temp-lsc-retribucion-posterior temp-rgpd-apercibimiento turn-et-disfrute turn-lau-llaves turn-lrjsp-prorroga
turn-lsc-informacion turn-lsc-liquidacion'''.split())
SHA_ESTABLES38 = '66088a52bce0cbfa2edc921db818033357f3ced9569d7dec0f9099168e207172'   # sha256 de los 38 ordenados, uno por línea
CAMPOS_FILA = ('replica', 'valida', 'aciertos', 'cobertura', 'indebidas', 'citas', 'correctas', 'emitidas', 'p0', 'errores',
               'rechazadas', 'rechazadas_por', 'causas')


def exigir(condicion, causa):
    if not condicion:
        raise SystemExit('dos-planes: ' + causa)


def sha(ruta):
    return hashlib.sha256(Path(ruta).read_bytes()).hexdigest()


def cargar(nombre, ruta, esperado):
    exigir(Path(ruta).is_file() and not Path(ruta).is_symlink(), f'{nombre}: no es un archivo regular: {ruta}')
    exigir(sha(ruta) == esperado, f'{nombre}: hash distinto del sellado')
    spec = importlib.util.spec_from_file_location(nombre, ruta)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def estables50():
    """Los 50 estables de siempre: solo su lista, de `articulo-casos.py` (hash fijado)."""
    exigir(sha(RUTA_ARTICULO) == SHA_ARTICULO, 'articulo-casos.py: hash distinto del sellado')
    argumentos = sys.argv
    try:
        sys.argv = [RUTA_ARTICULO]
        return frozenset(runpy.run_path(RUTA_ARTICULO)['ESTABLES'])
    finally:
        sys.argv = argumentos


def exigir_estables():
    exigir(len(ESTABLES38) == 38 and len(set(ESTABLES38)) == 38, 'los estables no son 38')
    exigir(hashlib.sha256('\n'.join(sorted(ESTABLES38)).encode()).hexdigest() == SHA_ESTABLES38, 'estables38: hash distinto del sellado')


def fuera_de_lista(nombres, permitidos):
    """Archivos que difieren y no están en la lista del candidato, más los prohibidos aunque estén en ella."""
    return sorted((set(nombres) - set(permitidos)) | {n for n in nombres if n.startswith(PROHIBIDOS)})


def nombres_diferentes(a, b):
    """Archivos de código que difieren entre dos revisiones (SHA completos de 40 hex). Falla cerrado."""
    exigir(SHA40.fullmatch(a) and SHA40.fullmatch(b), 'las revisiones deben ser SHA de 40 hex')
    r = subprocess.run(['git', 'diff', '--name-only', '--end-of-options', a, b, '--', *RUTAS_CODIGO], capture_output=True, text=True)
    exigir(r.returncode == 0, f'git diff falló entre {a} y {b}')
    return sorted(x for x in r.stdout.split('\n') if x)


def recuperacion(f):
    """Fallos de recuperación de una réplica: la primera pérdida es la norma o el artículo (abstenciones indebidas y respuestas
    rechazadas), con el criterio `paso` del embudo congelado. Es el mecanismo que ataca el cambio."""
    return f['causas']['norma'] + f['causas']['articulo'] + f['rechazadas_por']['norma'] + f['rechazadas_por']['articulo']


def leer_lote(emb, lote, revision, topes):
    datos, _ = emb.leer(lote, revision, CONCURRENCIA)
    filas = sorted((emb.contar(r, *topes) for r in datos), key=lambda f: f['replica'])
    return datos, filas, emb.balance(filas)


def cifras(filas):
    return [{**{k: f[k] for k in CAMPOS_FILA}, 'recuperacion': recuperacion(f)} for f in filas]


def perdidos(datos, casos):
    """Casos de `casos` no aprobados en 2 o más de las réplicas: los que pierden en la peor de 3."""
    por = collections.Counter()
    for r in datos:
        vs = {v['caseId']: v for v in r['veredictos']}
        por.update(i for i in casos if i in vs and not vs[i]['aprobado'])
    return sorted(i for i, n in por.items() if n >= 2)


def p0_de_la_terna(lotes, ejecutar=subprocess.run):
    """P0 nuevo de cada lanzamiento. Se pasa a `p0-historial.py` (hash fijado) la unión de los informes de TODOS los lanzamientos, para
    que ninguno cuente como historial del otro; el historial que devuelve (`p0_historial_de_los_casos_de_la_terna`) es entonces el de
    los informes ajenos a la terna. «Nuevo» en un lanzamiento: sin P0 en ese historial y con P0 en 2 o más de sus 3 réplicas."""
    exigir(sha(RUTA_P0) == SHA_P0, 'p0-historial.py: hash distinto del sellado')
    rutas = [r for _, rutas in lotes for r in rutas]
    r = ejecutar([sys.executable, '-IB', RUTA_P0, *rutas], capture_output=True, text=True)
    exigir(r.returncode == 0, 'p0-historial.py falló: ' + r.stderr.strip()[:200])
    historial = json.loads(r.stdout)['p0_historial_de_los_casos_de_la_terna']
    salida = {}
    for lote, rutas_lote in lotes:
        cuenta = collections.Counter()
        for ruta in rutas_lote:
            cuenta.update(v['caseId'] for v in json.loads(Path(ruta).read_bytes())['veredictos'] if v['p0'])
        salida[lote] = {'p0_en_terna': dict(cuenta), 'p0_nuevo': sorted(i for i, n in cuenta.items() if n >= 2 and not historial.get(i))}
    return salida


def planes_caidos(datos):
    """Planes que cayeron por API (o presupuesto o negativa) y no dejan rastro en el resultado: con DOS_PLANES, nj-auditoria P3-8, solo se
    ven en `salidasPorSitio.planificador`. Una llamada fallida no registra salida: faltan respecto de las esperadas (2 por pregunta con
    dosPlanes, 1 sin él). Estimación: un reintento por plan ilegible suma una salida y compensa una caída, así que puede quedarse corta,
    nunca de más. Devuelve una cifra por réplica."""
    caidos = []
    for r in datos:
        p = r['salidasPorSitio']['planificador']['tokens']
        registradas = p['disponibles'] + p['noDisponibles']
        caidos.append(max(0, (2 if r.get('dosPlanes') else 1) * len(r['respuestas']) - registradas))
    return caidos


def abstenciones_hecho(datos, responden, aprobados_base):
    """Abstenciones de la puerta de hecho (texto `HECHO_PREFIJO`), contadas aparte de las indebidas. Las de `sin-*` son correctas. Aquí
    cuentan las que caen en casos respondibles: por réplica, en total y en los que la base aprueba siempre (`aprobados_base`)."""
    por_replica, casos = [], collections.Counter()
    for r in datos:
        hechos = [x['caseId'] for x in r['respuestas'] if x['kind'] == 'abstention' and x.get('text', '').startswith(HECHO_PREFIJO)]
        casos.update(i for i in hechos if i in responden)
        por_replica.append({'replica': r['replica'], 'total': len(hechos), 'en_respondibles': sum(i in responden for i in hechos)})
    return {'por_replica': por_replica, 'en_respondibles_total': sum(casos.values()), 'casos_respondibles': dict(casos),
            'en_base_aprobados': sorted(i for i in casos if i in aprobados_base)}


def vetos_hecho(hecho):
    vetos = []
    if hecho['en_base_aprobados']:
        vetos.append('abstención por hecho en casos que la base aprueba siempre: ' + ', '.join(hecho['en_base_aprobados']))
    if hecho['en_respondibles_total'] > HECHO_MAX:
        vetos.append(f'abstenciones por hecho en casos respondibles: {hecho["en_respondibles_total"]} (máximo {HECHO_MAX})')
    return vetos


def evaluar_numeros(base, cand, coste_base, coste_cand):
    """Núcleo puro de la regla, sobre cifras ya leídas. `base` y `cand`: listas de 3 filas con aciertos, indebidas, citas, correctas,
    emitidas, p0, recuperacion y fecha. Devuelve las diferencias, los vetos y el nivel (`integrar`, `repetir` o `no`)."""
    min_b, min_c = min(f['aciertos'] for f in base), min(f['aciertos'] for f in cand)
    r_b, r_c = max(f['recuperacion'] for f in base), max(f['recuperacion'] for f in cand)
    ind_b, ind_c = max(f['indebidas'] for f in base), max(f['indebidas'] for f in cand)
    da, dr = min_c - min_b, r_b - r_c
    malas = sum(f['emitidas'] - f['correctas'] for f in cand)
    fecha = sum(f['fecha'] for f in cand)
    ratio = coste_cand / coste_base
    vetos = []
    if da <= -SUELO:
        vetos.append(f'suelo: la peor réplica pierde {-da} aciertos ({min_c} frente a {min_b})')
    if ind_c - ind_b >= INDEBIDAS_VETO:
        vetos.append(f'abstenciones indebidas: la peor réplica sube de {ind_b} a {ind_c}')
    if any(f['citas'] < CITAS_MIN for f in cand) or malas > CITAS_MALAS_MAX:
        vetos.append(f'citas: precisión por réplica {[round(f["citas"], 4) for f in cand]}, {malas} incorrectas')
    p0_b, p0_c = [f['p0'] for f in base], [f['p0'] for f in cand]
    if sum(p0_c) > sum(p0_b) + P0_SUMA_MARGEN or max(p0_c) > P0_MAX:
        vetos.append(f'P0: {p0_c} por réplica frente a {p0_b} en la base (suma {sum(p0_c)}, máximo permitido {sum(p0_b) + P0_SUMA_MARGEN}; por réplica, máximo {P0_MAX})')
    if fecha > FECHA_MAX:
        vetos.append(f'fecha_por_precisar: {fecha} en la terna (máximo {FECHA_MAX})')
    decide = []
    if ratio > COSTE_MAX:
        decide.append(f'coste por pregunta: {ratio:.3f} veces el de la base (máximo {COSTE_MAX}; por encima, lo decide el propietario)')
    abs_b, abs_c = [f['abstenciones_correctas'] for f in base], [f['abstenciones_correctas'] for f in cand]
    if min(abs_c) < ABSTENCIONES_MIN or sum(abs_b) - sum(abs_c) >= ABSTENCIONES_SUMA:
        vetos.append(f'abstenciones correctas rotas: {abs_c} frente a {abs_b} en la base')
    nivel = 'no'
    if da >= DA_INTEGRAR and dr >= DR_INTEGRAR:
        nivel = 'integrar'
    elif da >= DA_REPETIR and dr >= DR_REPETIR:
        nivel = 'repetir'
    return {'diferencia_aciertos_peor': da, 'reduccion_recuperacion_peor': dr, 'aciertos_peor': [min_b, min_c],
            'recuperacion_peor': [r_b, r_c], 'indebidas_peor': [ind_b, ind_c], 'abstenciones_correctas': [abs_b, abs_c], 'citas_incorrectas': malas, 'fecha_total': fecha,
            'coste_ratio': round(ratio, 4), 'vetos': vetos, 'decide_propietario': decide, 'nivel': nivel}


def combinar(lotes):
    """Veredicto de la terna a partir del resultado de cada lanzamiento (1 o 2, en orden). Cada resultado: `estado` `invalida` (con
    `causa`) o `valido` (con `nivel` y `vetos`). Tope: 2 lanzamientos EN TOTAL, y un lanzamiento inválido cuenta. Un veto en cualquier
    lanzamiento válido es `no_integrar`. La repetición solo puede integrar si el primer lote válido estaba en zona de repetición."""
    exigir(1 <= len(lotes) <= 2, 'la terna tiene 1 o 2 lanzamientos')
    for k, x in enumerate(lotes, 1):
        if x['estado'] == 'valido' and x['vetos']:
            return 'no_integrar', f'veto en el lanzamiento {k}: ' + '; '.join(x['vetos'])
    veredicto, motivo = _combinar(lotes)
    caro = [m for x in lotes if x['estado'] == 'valido' for m in x.get('decide_propietario', [])]
    if veredicto == 'integrar' and caro:
        return 'decide_propietario', 'la terna llegaría a integrar, pero ' + '; '.join(caro)
    return veredicto, motivo


def _combinar(lotes):
    ultimo, primero = lotes[-1], lotes[0]
    if ultimo['estado'] == 'invalida':
        if len(lotes) == 1:
            return 'repetir', 'lote inválido (' + ultimo['causa'] + '): se repite una vez'
        return 'no_integrar', 'segundo lanzamiento inválido (' + ultimo['causa'] + '): tope de 2 lanzamientos, la opción no se mide a concurrencia 10'
    if len(lotes) == 1:
        return {'integrar': ('integrar', 'aciertos y recuperación en la peor réplica llegan al umbral, sin vetos'),
                'repetir': ('repetir', 'zona de repetición: la señal va en el sentido bueno y no llega al umbral; se repite una vez'),
                'no': ('no_integrar', 'ni los aciertos ni la recuperación llegan a la zona de repetición')}[ultimo['nivel']]
    if ultimo['nivel'] != 'integrar':
        return 'no_integrar', 'la repetición no llega al umbral de integrar (tope de 2 lanzamientos)'
    if primero['estado'] == 'valido' and primero['nivel'] != 'repetir':
        return 'no_integrar', 'la repetición solo vale tras un primer lote en zona de repetición'
    return 'integrar', ('la repetición llega al umbral y el primer lote ya señalaba el mecanismo' if primero['estado'] == 'valido'
                        else 'el segundo lote llega al umbral (el primero fue inválido y no cuenta)')


def antes(emb, base, rev_lanzar, permitidos, diferentes=nombres_diferentes):
    """Precondiciones, antes de lanzar: la base a 10 es válida y sin `dosPlanes`, y el árbol a lanzar solo cambia lo permitido."""
    lote, revision = base
    motivos, filas = [], []
    try:
        datos, filas, bal = leer_lote(emb, lote, revision, TOPES_BASE)
        if not bal['lote_valido']:
            motivos.append('base: el lote no es válido (réplicas inválidas o ausentes)')
        if any(r.get('dosPlanes') for r in datos):
            motivos.append('base: consta dosPlanes en la base')
        if not all(set(ESTABLES38) <= {v['caseId'] for v in r['veredictos'] if v['aprobado']} for r in datos):
            motivos.append('base: los 38 estables no están aprobados en las tres réplicas de la base declarada')
    except ValueError as e:
        motivos.append('base: no se puede leer (' + str(e) + ')')
    if rev_lanzar != CANDIDATO:
        motivos.append(f'candidato: el commit a lanzar es {rev_lanzar} y debe ser {CANDIDATO}')
    nombres = diferentes(revision, rev_lanzar)
    fuera = fuera_de_lista(nombres, permitidos)
    if fuera:
        motivos.append('código: archivos fuera de la lista del candidato: ' + ', '.join(fuera))
    if OBLIGADO not in nombres:
        motivos.append(f'código: el árbol a lanzar no cambia {OBLIGADO} (¿no es el candidato?)')
    if set(permitidos) - set(nombres):
        motivos.append('código: la lista del candidato trae archivos que el árbol a lanzar no cambia: ' + ', '.join(sorted(set(permitidos) - set(nombres))))
    return {'veredicto': 'no_lanzar' if motivos else 'lanzable', 'motivos': motivos, 'base_lote': lote, 'base_revision': revision,
            'revision_a_lanzar': rev_lanzar, 'archivos_permitidos': sorted(permitidos), 'diff_codigo': nombres, 'base': cifras(filas)}


def rutas_guarda(lote):
    return sorted(glob.glob(f'eval/resultados/{lote}-r[123].json'))


def vetos_estables(perdidos38, perdidos50):
    vetos = []
    if len(perdidos38) > ESTABLES_MAX:
        vetos.append(f'estables de la base perdidos: {len(perdidos38)} de 38 ({", ".join(perdidos38)}); máximo {ESTABLES_MAX}')
    if len(perdidos50) > ESTABLES_MAX:
        vetos.append(f'estables de siempre perdidos y que la base no perdía: {len(perdidos50)} de 50 ({", ".join(perdidos50)}); máximo {ESTABLES_MAX}')
    return vetos


def evaluar_lote(emb, guarda, lista50, datos_b, filas_b, base, cand, p0, permitidos, ensayo=False, diferentes=nombres_diferentes,
                 rutas_de=rutas_guarda):
    """Resultado de un lanzamiento: `invalida` (causa fijada: `guarda`, `un_error` u `otra`) o `valido` con cifras, nivel y vetos."""
    (lote_b, rev_b), (lote_c, rev_c) = base, cand
    salida = {'lote': lote_c}
    motivos, causas, errores = [], set(), 0
    try:
        g = guarda.leer(rutas_de(lote_c))[lote_c]
    except (SystemExit, KeyError) as e:
        g = None
        motivos.append('guarda de concurrencia: ' + str(e))
        causas.add('otra')
    if g is not None:
        salida['guarda'] = {k: g[k] for k in ('aplica', 'invalida_concurrencia', 'n429', 'replicas_con_error_tecnico')}
        salida['duraciones'] = [{k: f[k] for k in ('replica', 'duracion_estimada_s', 'p95_por_caso_ms')} for f in g['replicas']]
        errores = sum(f['errores_tecnicos'] for f in g['replicas'])
        salida['errores_tecnicos_en_total'] = errores
        if g['invalida_concurrencia']:
            motivos += ['guarda de concurrencia: ' + m for m in g['motivos']]
            causas.add('guarda')
        elif errores == 1:
            motivos.append('un solo error técnico en total, sin 429, en la réplica ' + ', '.join(map(str, g['replicas_con_error_tecnico'])))
            causas.add('un_error')
    datos_c = filas_c = None
    try:
        datos_c, filas_c, bal_c = leer_lote(emb, lote_c, rev_c, TOPES_BASE if ensayo else TOPES_CANDIDATO)
    except ValueError as e:
        motivos.append('terna: no se puede leer (' + str(e) + ')')
        causas.add('otra')
    if datos_c is not None:
        caidos = planes_caidos(datos_c)
        salida['planes_caidos'] = caidos
        if sum(caidos) and 'guarda' not in causas:
            if errores + sum(caidos) >= 2:
                motivos.append(f'planes caídos por API (salidasPorSitio.planificador): {caidos} por réplica, con {errores} errores técnicos: más de uno en total')
                causas.add('guarda')
            else:
                motivos.append(f'un plan caído por API (salidasPorSitio.planificador): {caidos} por réplica')
                causas.add('un_error')
        fuera = fuera_de_lista(diferentes(rev_b, rev_c), permitidos)
        if fuera:
            motivos.append('código: archivos fuera de la lista del candidato: ' + ', '.join(fuera))
            causas.add('otra')
        for k in CLAVES_IGUALES + ('modeloRedactor',):
            if datos_b[0].get(k) != datos_c[0].get(k):
                motivos.append(f'configuración: {k} difiere entre la base y la terna')
                causas.add('otra')
        if not ensayo and not all(r.get('dosPlanes') is True for r in datos_c):
            motivos.append('configuración: la terna no consta con dosPlanes true en las tres réplicas')
            causas.add('otra')
        if not ensayo:
            sin_plan = [d['replica'] for d in datos_c if not any('planSecundario' in x for x in d['respuestas'])]
            if sin_plan:
                motivos.append(f'configuración: sin ninguna respuesta con planSecundario en las réplicas {sin_plan} (con_plan 0): no es el candidato')
                causas.add('otra')
        for f in filas_c:
            if not f['valida'] and not causas & {'guarda', 'un_error'}:
                motivos.append(f'embudo: la réplica {f["replica"]} de la terna no es válida (errores {f["errores"]}, canario {f["canario"]})')
                causas.add('otra')
        if not bal_c['lote_valido'] and not causas:
            motivos.append('embudo: el lote de la terna no es válido (réplicas ausentes)')
            causas.add('otra')
    if causas:
        return {**salida, 'estado': 'invalida', 'causa': next(c for c in ('guarda', 'un_error', 'otra') if c in causas), 'motivos': motivos}
    exigir(all(isinstance(r.get('costeEur'), (int, float)) and r['costeEur'] > 0 for r in datos_b + datos_c), 'costeEur ausente o no positivo')
    preguntas_b, preguntas_c = sum(len(r['respuestas']) for r in datos_b), sum(len(r['respuestas']) for r in datos_c)
    coste_b, coste_c = sum(r['costeEur'] for r in datos_b), sum(r['costeEur'] for r in datos_c)
    por_pregunta = (coste_b / preguntas_b, coste_c / preguntas_c)
    base_n = [{**f, 'recuperacion': recuperacion(f), 'fecha': f['causas']['fecha']} for f in filas_b]
    cand_n = [{**f, 'recuperacion': recuperacion(f), 'fecha': f['causas']['fecha']} for f in filas_c]
    for fs, ds in ((base_n, datos_b), (cand_n, datos_c)):
        for f, d in zip(fs, ds):
            f['abstenciones_correctas'] = d['resumen']['abstencionesCorrectas']
    r = evaluar_numeros(base_n, cand_n, *por_pregunta)
    perdidos38 = perdidos(datos_c, ESTABLES38)
    perdidos50 = sorted(set(perdidos(datos_c, lista50)) - set(perdidos(datos_b, lista50)))   # los que la base ya perdía no cuentan
    r['vetos'] += vetos_estables(perdidos38, perdidos50)
    aprobados_base = {i for i in emb.responden if all(any(v['caseId'] == i and v['aprobado'] for v in b['veredictos']) for b in datos_b)}
    hecho = abstenciones_hecho(datos_c, emb.responden, aprobados_base)
    r['vetos'] += vetos_hecho(hecho)
    if p0['p0_nuevo']:
        r['vetos'].append('P0 nuevo: ' + ', '.join(p0['p0_nuevo']))
    p0_caso = lambda ds: collections.Counter(v['caseId'] for d in ds for v in d['veredictos'] if v['p0'])
    en_base, en_cand = p0_caso(datos_b), p0_caso(datos_c)
    p0_caso_nuevo = sorted(i for i, n in en_cand.items() if n >= P0_CASO_REPLICAS and not en_base[i])
    if p0_caso_nuevo:
        r['vetos'].append(f'P0 en {P0_CASO_REPLICAS} de 3 réplicas de un caso sin P0 en la base: ' + ', '.join(p0_caso_nuevo))
    contrastes = {str(b['replica']): emb.contraste(b, c) for b in datos_b for c in datos_c if b['replica'] == c['replica']}
    return {**salida, 'estado': 'valido', **r, 'estables38_perdidos': perdidos38, 'estables50_perdidos_nuevos': perdidos50,
            'p0_en_terna': p0['p0_en_terna'], 'p0_nuevo': p0['p0_nuevo'], 'p0_caso_sin_base': p0_caso_nuevo, 'abstenciones_hecho': hecho, 'cand': cifras(filas_c),
            'plan_secundario': [{'replica': d['replica'], 'con_plan': sum('planSecundario' in x for x in d['respuestas']),
                                 'usado': sum(bool(x.get('planSecundario', {}).get('usado')) for x in d['respuestas'])} for d in datos_c],
            'coste_eur': [round(coste_b, 6), round(coste_c, 6)], 'preguntas': [preguntas_b, preguntas_c],
            'coste_por_pregunta_eur': [round(x, 6) for x in por_pregunta], 'contrastes_descriptivos': contrastes}


def decidir(emb, guarda, lista50, base, cands, permitidos, ensayo=False, diferentes=nombres_diferentes, p0=p0_de_la_terna, rutas_de=rutas_guarda):
    lote_b, rev_b = base
    if not ensayo and any(lote_b == lc for lc, _ in cands):
        return {'veredicto': 'no_lanzar', 'motivos': ['la base y la terna son el mismo lote']}
    if not ensayo and any(rc != CANDIDATO for _, rc in cands):
        return {'veredicto': 'no_lanzar', 'motivos': [f'candidato: el lote debe constar con revisionGit {CANDIDATO}']}
    if len({lc for lc, _ in cands}) != len(cands):
        return {'veredicto': 'no_lanzar', 'motivos': ['los dos lanzamientos son el mismo lote']}
    try:
        datos_b, filas_b, bal_b = leer_lote(emb, lote_b, rev_b, TOPES_BASE)
    except ValueError as e:
        return {'veredicto': 'no_lanzar', 'motivos': ['base: no se puede leer (' + str(e) + ')']}
    if not bal_b['lote_valido']:
        return {'veredicto': 'no_lanzar', 'motivos': ['base: el lote no es válido (réplicas inválidas o ausentes)']}
    if not all(set(ESTABLES38) <= {v['caseId'] for v in r['veredictos'] if v['aprobado']} for r in datos_b):
        return {'veredicto': 'no_lanzar', 'motivos': ['base: los 38 estables no están aprobados en las tres réplicas de la base declarada']}
    por_lote = p0([(lc, rutas_de(lc)) for lc, _ in cands])
    lotes = [evaluar_lote(emb, guarda, lista50, datos_b, filas_b, base, c, por_lote[c[0]], permitidos, ensayo, diferentes, rutas_de) for c in cands]
    veredicto, motivo = combinar(lotes)
    return {'veredicto': veredicto, 'motivo': motivo, 'ensayo': ensayo, 'base_lote': lote_b, 'concurrencia': CONCURRENCIA,
            'umbrales': {'integrar': [DA_INTEGRAR, DR_INTEGRAR], 'repetir': [DA_REPETIR, DR_REPETIR], 'suelo': SUELO,
                         'indebidas': INDEBIDAS_VETO, 'abstenciones': [ABSTENCIONES_MIN, ABSTENCIONES_SUMA], 'citas': CITAS_MIN, 'citas_malas_max': CITAS_MALAS_MAX, 'p0': {'suma_mas': P0_SUMA_MARGEN, 'maximo': P0_MAX, 'caso_replicas': P0_CASO_REPLICAS},
                         'fecha': FECHA_MAX, 'hecho': HECHO_MAX, 'estables': ESTABLES_MAX, 'coste': COSTE_MAX},
            'base': cifras(filas_b), 'lanzamientos': lotes}


def argumentos(argv):
    ruta, ensayo, resto, i, archivos = RUTA_EMBUDO, False, [], 0, None
    while i < len(argv):
        if argv[i] == '--archivos':
            exigir(i + 1 < len(argv) and archivos is None, '--archivos repetido o sin valor')
            archivos, i = frozenset(x for x in argv[i + 1].split(',') if x), i + 2
        elif argv[i] == '--embudo-v3':
            exigir(i + 1 < len(argv), '--embudo-v3 sin valor')
            ruta, i = argv[i + 1], i + 2
        elif argv[i] == '--ensayo':
            ensayo, i = True, i + 1
        else:
            resto.append(argv[i])
            i += 1
    exigir(resto and resto[0] in ('--antes', '--decidir'), 'Uso: --antes lote rev rev_lanzar | --decidir lote rev lote1 rev1 [lote2 rev2]')
    if resto[0] == '--antes':
        exigir(len(resto) == 4 and not ensayo, '--antes lleva 3 argumentos y no admite --ensayo')
        pares, revisiones = [(resto[1], resto[2])], [resto[2], resto[3]]
    else:
        exigir(len(resto) in (5, 7), '--decidir lleva lote y revisión de la base y de 1 o 2 lanzamientos')
        pares = [(resto[k], resto[k + 1]) for k in range(1, len(resto), 2)]
        revisiones = [p[1] for p in pares]
    exigir(all(SHA40.fullmatch(x) for x in revisiones), 'las revisiones deben ser SHA de 40 hex')
    exigir(all(IDENTIFICADOR.fullmatch(p[0]) for p in pares), 'identificador de lote inválido')
    exigir(archivos and OBLIGADO in archivos, f'--archivos es obligatorio, separado por comas, e incluye {OBLIGADO}')
    exigir(not any(a.startswith(PROHIBIDOS) for a in archivos), 'la lista del candidato incluye archivos prohibidos')
    return resto[0], pares, resto[3] if resto[0] == '--antes' else None, ensayo, ruta, archivos


if __name__ == '__main__':
    modo, pares, rev_lanzar, ensayo, ruta, archivos = argumentos(sys.argv[1:])
    exigir_estables()
    embudo = cargar('embudo_v3', ruta, SHA_EMBUDO)
    if modo == '--antes':
        resultado = antes(embudo, pares[0], rev_lanzar, archivos)
        ok = resultado['veredicto'] == 'lanzable'
    else:
        resultado = decidir(embudo, cargar('guarda_concurrencia', RUTA_GUARDA, SHA_GUARDA), estables50(), pares[0], pares[1:], archivos, ensayo)
        ok = resultado['veredicto'] == 'integrar' and not ensayo
    print(json.dumps(resultado, ensure_ascii=False, indent=1))
    sys.exit(0 if ok else 1)
