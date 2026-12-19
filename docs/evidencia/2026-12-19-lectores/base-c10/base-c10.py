"""Lector de la terna base a concurrencia 10 (laboratorio, 19/12). Solo lectura: sin API, sin red. Desde la raíz, con python3 -I.

    python3 -IB <este archivo> --antes   <lote_base> <sha_base> <sha_c10>
    python3 -IB <este archivo> --decidir <lote_base> <sha_base> <lote_c10> <sha_c10>
    ...opcional en las dos órdenes: --embudo-v2 <ruta>   (solo para ensayar con el embudo v2 aún sin sellar)

Aplica `REGLA-terna-base-c10.md`. No decide ninguna mejora: dice si la concurrencia 10 es USABLE como instrumento.
Usa, con su hash fijado (si uno cambia, aborta): el embudo v2 de réplicas (validez, aciertos, etapas) y la guarda de
concurrencia. Veredictos: `no_lanzar` (precondición, antes de lanzar), `invalida`, `no_usable`, `usable`.
"""
import glob
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

CONCURRENCIA = 10
RANGO_MAX = 13   # aciertos: máximo histórico entre réplicas del mismo código (ea1bea78: 58, 49, 45). Ver la regla.
MEDIA_MAX = 6    # aciertos: |media de la terna a 10 - media de la base a 1| mayor que esto no es usable (falsa alarma ≈ 0,05 con σ = 3,74)
SHA40 = re.compile('[0-9a-f]{40}')
# Código que se compara: lo que cambia el comportamiento del chat y de la evaluación (`:(top)` fija la raíz del repositorio).
RUTAS_CODIGO = (':(top)src', ':(top)tests', ':(top)eval', ':(top,exclude)eval/resultados', ':(top)package.json', ':(top)pnpm-lock.yaml')
CLAVES_IGUALES = ('juez', 'bateria', 'sha256Bateria', 'fuente', 'umbral', 'modelo', 'esfuerzoRedactor', 'verificador',
                  'implicacion', 'precios')
RUTA_EMBUDO_V2 = 'docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py'
RUTA_GUARDA = 'docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py'
# Embudo v2 comiteado en 31a736a5. Si el archivo cambia, el lector aborta y hay que volver a sellar.
SHA_EMBUDO_V2 = '17fbea524aec4e88ae611a8574015bca01540796ed862c8efd3b89cc246d5ff3'
SHA_GUARDA = 'd838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68'
CAMPOS_FILA = ('replica', 'valida', 'aciertos', 'cobertura', 'indebidas', 'citas', 'correctas', 'emitidas', 'p0', 'errores',
               'rechazadas', 'rechazadas_por', 'causas')


def exigir(condicion, causa):
    if not condicion:
        raise SystemExit('base-c10: ' + causa)


def sha(ruta):
    return hashlib.sha256(Path(ruta).read_bytes()).hexdigest()


def cargar(nombre, ruta, esperado):
    exigir(Path(ruta).is_file() and not Path(ruta).is_symlink(), f'{nombre}: no es un archivo regular: {ruta}')
    exigir(sha(ruta) == esperado, f'{nombre}: hash distinto del sellado')
    spec = importlib.util.spec_from_file_location(nombre, ruta)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def mismo_codigo(a, b):
    """Verdadero si `src/`, `tests/`, `eval/` (salvo los informes), `package.json` y `pnpm-lock.yaml` son idénticos entre las dos
    revisiones, que deben ser SHA completos (40 hex). Falla cerrado."""
    exigir(SHA40.fullmatch(a) and SHA40.fullmatch(b), 'las revisiones deben ser SHA de 40 hex')
    r = subprocess.run(['git', 'diff', '--quiet', '--end-of-options', a, b, '--', *RUTAS_CODIGO], capture_output=True)
    exigir(r.returncode in (0, 1), f'git diff falló entre {a} y {b}')
    return r.returncode == 0


def leer_lote(emb, lote, revision, n):
    datos, _ = emb.leer(lote, revision, n)
    filas = [emb.contar(r) for r in datos]
    return datos, filas, emb.balance(filas)


def cifras(filas):
    return [{k: f[k] for k in CAMPOS_FILA} for f in sorted(filas, key=lambda f: f['replica'])]


def antes(emb, base, sha_c10, codigo=mismo_codigo):
    """Precondiciones, antes de lanzar: la base a 1 es válida y el árbol a lanzar tiene el mismo código."""
    lote, revision = base
    motivos = []
    try:
        _, filas, bal = leer_lote(emb, lote, revision, 1)
        if not bal['lote_valido']:
            motivos.append('base: el lote no es válido (réplicas inválidas o ausentes)')
    except ValueError as e:
        filas, bal = [], None
        motivos.append('base: no se puede leer (' + str(e) + ')')
    if not codigo(revision, sha_c10):
        motivos.append('código: src/, tests/, eval/, package.json o pnpm-lock.yaml difieren entre la base y el árbol a lanzar')
    return {'veredicto': 'no_lanzar' if motivos else 'lanzable', 'motivos': motivos,
            'base_lote': lote, 'base_revision': revision, 'revision_a_lanzar': sha_c10,
            'base_aciertos': [f['aciertos'] for f in sorted(filas, key=lambda f: f['replica'])],
            'base_peor': None if bal is None else bal['peor'], 'base': cifras(filas)}


def rutas_guarda(lote):
    return sorted(glob.glob(f'eval/resultados/{lote}-r[123].json'))


def decidir(emb, guarda, base, c10, codigo=mismo_codigo, rutas_de=rutas_guarda):
    """Veredicto y, si es `invalida`, `causa_invalidez` con precedencia fija: `guarda` (429, más del 1 % en una réplica o 2 o más
    errores técnicos en total en la terna), `un_error` (exactamente 1 en total, sin 429) y `otra`. La guarda se lee ANTES y SIEMPRE: un lote que el embudo no sabe leer
    sigue siendo una invalidez por la guarda si la guarda la detecta."""
    (lote_b, rev_b), (lote_c, rev_c) = base, c10
    if lote_b == lote_c:
        return {'veredicto': 'no_lanzar', 'motivos': ['la base y la terna son el mismo lote']}
    try:
        datos_b, filas_b, bal_b = leer_lote(emb, lote_b, rev_b, 1)
    except ValueError as e:
        return {'veredicto': 'no_lanzar', 'motivos': ['base: no se puede leer (' + str(e) + ')']}
    if not bal_b['lote_valido']:
        return {'veredicto': 'no_lanzar', 'motivos': ['base: el lote no es válido (réplicas inválidas o ausentes)']}
    salida = {'base_lote': lote_b, 'c10_lote': lote_c, 'concurrencia': CONCURRENCIA, 'rango_max_regla': RANGO_MAX}
    motivos, causas = [], set()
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
        if g['invalida_concurrencia'] or errores >= 2:
            motivos += ['guarda de concurrencia: ' + m for m in g['motivos']]
            if errores >= 2 and not g['invalida_concurrencia']:
                motivos.append(f'más de un error técnico en total en la terna ({errores}): la concurrencia 10 se descarta')
            causas.add('guarda')
        elif errores == 1:
            motivos.append('un solo error técnico en total en la terna, sin 429, en la réplica ' + ', '.join(map(str, g['replicas_con_error_tecnico'])))
            causas.add('un_error')
    try:
        datos_c, filas_c, bal_c = leer_lote(emb, lote_c, rev_c, CONCURRENCIA)
    except ValueError as e:
        motivos.append('c10: no se puede leer (' + str(e) + ')')
        causas.add('otra')
        datos_c = None
    if datos_c is not None:
        if not codigo(rev_b, rev_c):
            motivos.append('código: src/, tests/, eval/, package.json o pnpm-lock.yaml difieren entre la base y la terna')
            causas.add('otra')
        for k in CLAVES_IGUALES + ('modeloRedactor',):
            if datos_b[0].get(k) != datos_c[0].get(k):
                motivos.append(f'configuración: {k} difiere entre la base y la terna')
                causas.add('otra')
        for f in sorted(filas_c, key=lambda f: f['replica']):
            if not f['valida'] and not causas & {'guarda', 'un_error'}:
                motivos.append(f'embudo: la réplica {f["replica"]} de la terna no es válida '
                               f'(errores {f["errores"]}, canario {f["canario"]}, sin veredicto {f["sin_veredicto"]})')
                causas.add('otra')
        if not bal_c['lote_valido'] and not causas:
            motivos.append('embudo: el lote de la terna no es válido (réplicas ausentes)')
            causas.add('otra')
        aciertos = [f['aciertos'] for f in filas_b + filas_c]
        suma_b, suma_c = sum(f['aciertos'] for f in filas_b), sum(f['aciertos'] for f in filas_c)
        salida.update(media_base=round(suma_b / 3, 2), media_terna=round(suma_c / 3, 2), diferencia_medias=round((suma_c - suma_b) / 3, 2),
                      base=cifras(filas_b), terna=cifras(filas_c), base_peor=bal_b['peor'], terna_peor=bal_c['peor'],
                      aciertos_base=[f['aciertos'] for f in sorted(filas_b, key=lambda f: f['replica'])],
                      aciertos_terna=[f['aciertos'] for f in sorted(filas_c, key=lambda f: f['replica'])],
                      rango_conjunto=max(aciertos) - min(aciertos),
                      contrastes_descriptivos={str(b['replica']): emb.contraste(b, c)
                                               for b in datos_b for c in datos_c if b['replica'] == c['replica']})
    if causas:
        causa = next(c for c in ('guarda', 'un_error', 'otra') if c in causas)
        return {**salida, 'veredicto': 'invalida', 'causa_invalidez': causa, 'motivos': motivos}
    no_usable = []
    if salida['rango_conjunto'] > RANGO_MAX:
        no_usable.append(f'el rango conjunto de aciertos ({salida["rango_conjunto"]}) supera {RANGO_MAX}')
    if abs(sum(f['aciertos'] for f in filas_c) - sum(f['aciertos'] for f in filas_b)) > 3 * MEDIA_MAX:   # |media a 10 - media a 1| > 6, sin decimales
        no_usable.append(f'las medias de aciertos difieren {salida["diferencia_medias"]:+} (más de {MEDIA_MAX})')
    if no_usable:
        return {**salida, 'veredicto': 'no_usable', 'motivos': no_usable}
    return {**salida, 'veredicto': 'usable', 'motivos': []}


def argumentos(argv):
    ruta, resto, i = RUTA_EMBUDO_V2, [], 0
    while i < len(argv):
        if argv[i] == '--embudo-v2':
            exigir(i + 1 < len(argv), '--embudo-v2 sin valor')
            ruta, i = argv[i + 1], i + 2
        else:
            resto.append(argv[i])
            i += 1
    exigir(resto and resto[0] in ('--antes', '--decidir'), 'Uso: --antes lote sha sha_c10 | --decidir lote sha lote_c10 sha_c10')
    n = 3 if resto[0] == '--antes' else 4
    exigir(len(resto) == n + 1, f'{resto[0]} lleva {n} argumentos')
    for sha_ in (resto[2], resto[3]) if resto[0] == '--antes' else (resto[2], resto[4]):
        exigir(SHA40.fullmatch(sha_), f'no es un SHA de 40 hex: {sha_}')
    return resto[0], resto[1:], ruta


if __name__ == '__main__':
    modo, a, ruta = argumentos(sys.argv[1:])
    embudo = cargar('embudo_v2', ruta, SHA_EMBUDO_V2)
    if modo == '--antes':
        resultado = antes(embudo, (a[0], a[1]), a[2])
        ok = resultado['veredicto'] == 'lanzable'
    else:
        resultado = decidir(embudo, cargar('guarda_concurrencia', RUTA_GUARDA, SHA_GUARDA), (a[0], a[1]), (a[2], a[3]))
        ok = resultado['veredicto'] == 'usable'
    print(json.dumps(resultado, ensure_ascii=False, indent=1))
    sys.exit(0 if ok else 1)
