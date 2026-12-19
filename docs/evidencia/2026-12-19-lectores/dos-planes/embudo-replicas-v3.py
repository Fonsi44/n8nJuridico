"""Embudo diagnóstico T66, versión 3 (laboratorio, 19/12): la v2 con los topes de candidatas (5) y de bloques (8) como parámetros.
Solo lectura, desde la raíz con python3 -I.
Pasar el identificador de lote y el SHA completo del lanzamiento o --historico.
La concurrencia del lote es un parámetro explícito: `--concurrencia N` (entero positivo sin ceros a la izquierda, en
cualquier posición); sin él, 1. Un lote cuya concurrencia no sea exactamente N aborta con «configuración».
Con concurrencia 1 la salida es la misma, byte a byte, que la del embudo congelado v1 (2026-12-16-embudo-replicas.py,
acf17b76). `--historico` es el de v1 (concurrencia 100 sellada), con la misma salida byte a byte, y no admite `--concurrencia`.
`contraste` es el de v1: `articulo_en_ambas` solo se da si las dos réplicas van a concurrencia 1.
Las trazas muestran evidencia final, nunca los candidatos previos al ordenado.
`--dos-planes`: topes de 10 candidatas y 12 bloques (la unión de dos planes de DOS_PLANES, 1,5 × 8); sin él, 5 y 8 y la salida es la de v2
byte a byte. Solo cambia `paso`, `contar`, `detalle` y el bloque principal; el resto es texto idéntico a v2.
"""
import re
import hashlib
import json
import runpy
import sys
from collections import Counter
from pathlib import Path


def exigir(condicion, causa):
    if not condicion:
        raise ValueError(causa)


def huella(datos):
    return hashlib.sha256(datos).hexdigest()


bateria = Path("eval/cases/v1.1.jsonl").read_bytes()
sha = huella(bateria)
exigir(sha == "7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f", "v1.1")
mapa = Path("docs/evidencia/2026-12-12-bloques.py")
exigir(huella(mapa.read_bytes()) == "1cdb1a28017687b7f132e618b6068c37bd604d03c4ec2262feccceda4a89fe85", "mapa")
argumentos = sys.argv
try:
    sys.argv = [str(mapa)]
    base = runpy.run_path(str(mapa))
finally:
    sys.argv = argumentos
casos, bloques, etapa = base["casos"], base["BLOQUE"], base["respondibles"]
canarios = {i for i, c in casos.items() if c.get("canario")}
ordinarios = set(casos) - canarios
responden = {i for i in ordinarios if not casos[i]["respuesta_oro"]["abstencion_esperada"]}
exigir(len(casos) == len(bateria.splitlines()) == 105 and len(ordinarios) == 100, "universo")
exigir(len(bloques) == 51 and len(responden) == 75 and etapa == responden | canarios, "denominadores")
tecnicas = {"presupuesto", "llm_no_disponible", "fuente_no_disponible"}
orden = ("fecha", "norma", "articulo", "verificador", "auditoria")
def paso(x, tope_candidatas=5):
    """Criterio A09. La extensión a respuestas usa la traza anterior a la verificación."""
    i = x["caseId"]
    pares = {(e["norma_id"], e["articulo"]) for e in casos[i]["citas_esperadas"]}
    destinos = {n for n, _ in pares}
    oro = {n + "#" + bloques[n + "|" + a] for n, a in pares}
    previos = set(x["bloquesPrevios"])
    candidatas = x["candidatasPipeline"]
    if x["kind"] == "abstention":
        exigir(x["candidatas"] == candidatas, i)
    exigir(oro and len(candidatas) <= tope_candidatas, i)
    en_norma = bool(destinos.intersection(candidatas))
    en_bloques = any(b.split("#")[0] in destinos for b in previos)
    en_articulo = bool(oro.intersection(previos))
    if x.get("reason") == "fecha_por_precisar":
        causa = "fecha"
    elif not en_norma:
        causa = "norma"
    elif not en_articulo:
        causa = "articulo"
    elif x["veredictoVerificador"] is False:
        causa = "verificador"
    else:
        causa = x.get("reason", "emitida")
    return causa, en_norma, en_bloques, en_articulo, oro <= previos


def validar(r, lote, revision, k, n):
    exigir((r['lote'], r['archivo'], r['replica'], r['replicas']) ==
           (lote, f'{lote}-r{k}.json', k, 3), 'identidad')
    exigir(r['revisionGit'] == revision and r['sha256CambiosGit'] == huella(b''), 'revisión')
    exigir(r['bateria'] == 'v1.1' and r['sha256Bateria'] == sha, 'batería')
    exigir(r['juez'] == 'juez-v3' and not r.get('etapaParcial'), 'instrumento')
    exigir(r['fuente'] == 'boe-vivo', 'fuente')
    exigir(r.get('modeloRedactor', r['modelo']) == 'claude-haiku-5-5' and r['esfuerzoRedactor'] == 'medium', 'modelo')
    exigir(r['concurrencia'] == n and r['verificador'] and not r['implicacion'], 'configuración')
    exigir(re.fullmatch('[a-f0-9]{64}', r['huellaConfiguracion']), 'huella')


def leer(lote, revision, n=1, sello=None):
    exigir(re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-[0-9a-f-]{36}', lote), 'lote')
    exigir(re.fullmatch('[a-f0-9]{40}', revision), 'revisión')
    datos = []
    hashes = []
    for k in (1, 2, 3):
        p = Path('eval/resultados', f'{lote}-r{k}.json')
        if not p.exists():
            continue
        exigir(not p.is_symlink() and p.is_file(), 'archivo')
        b = p.read_bytes()
        hashes.append(huella(b))
        r = json.loads(b)
        validar(r, lote, revision, k, n)
        datos.append(r)
    exigir(datos and len({d['huellaConfiguracion'] for d in datos}) == 1, 'configuración o lote vacío')
    if sello:
        exigir(huella(''.join(hashes).encode()) == sello, 'sello histórico')
    return datos, hashes


def historico():
    return leer('2026-12-12T22-59-31.925Z-9b4d4752-6d83-45c0-8b5a-4d028ea2101a',
                '2e845c3491c654eef881e585a25d6b8452f5b272', 100,
                '7f3e095072f9091c9f7f85851f9891f6be7eaa9ee0d714f37a6fccd811af04ba')[0]


def indexar(xs):
    ids = {x['caseId']: x for x in xs}
    exigir(len(ids) == len(xs) and ids.keys() <= casos.keys(), 'casos')
    return ids


def contar(r, tope_candidatas=5, tope_bloques=8):
    s = r['resumen']
    vs, xs = indexar(r['veredictos']), indexar(r['respuestas'])
    faltan = casos.keys() - vs.keys()
    exigir(s['total'] == 100 and s['respondibles'] == 75 and set(s['sinVeredicto']) == faltan, 'universo')
    canario = any(v['aprobado'] for i, v in vs.items() if i in canarios)
    deriva = {d['caseId'] for d in r.get('deriva', [])}
    exigir(deriva <= faltan, 'deriva')
    errores = sum(v.get('abstencion') in tecnicas for v in vs.values()) + len(faltan - deriva)
    exigir((errores, canario) == (s['erroresTecnicos'], s['canarioAprobado']), 'validez')
    normales = [v for i, v in vs.items() if i in ordinarios]
    p0 = sum(bool(v['p0']) for v in normales)
    emitidas = sum(v['citasEmitidas'] for v in normales)
    correctas = sum(v['citasCorrectas'] for v in normales)
    citas = correctas / emitidas if emitidas else 0
    exigir((citas, p0) == (s['tasaCitasCorrectas'], s['p0']), 'citas o P0')
    causas = dict.fromkeys(orden + ('indeterminada',), 0)
    rechazadas = dict.fromkeys(('norma', 'articulo', 'emitida', 'indeterminada'), 0)
    perdidas = dict.fromkeys(('con_huecos', 'norma_posterior', 'ultima_en_norma', 'indeterminada'), 0)
    c = Counter()
    for i in responden:
        if i not in vs:
            c['ausentes'] += 1
            continue
        v = vs[i]
        motivo = v.get('abstencion')
        if motivo in tecnicas:
            c['tecnicas'] += 1
            continue
        if v['aprobado']:
            exigir(motivo is None, 'abstención aprobada')
            c['aciertos'] += 1
            continue
        tabla = causas if motivo is not None else rechazadas
        x = xs.get(i)
        if not x or not {'candidatasPipeline', 'bloquesPrevios', 'veredictoVerificador'} <= x.keys():
            tabla['indeterminada'] += 1
            continue
        exigir(x['kind'] == ('answer' if motivo is None else 'abstention') and x.get('reason') == motivo, 'traza')
        causa = paso(x, tope_candidatas)[0]
        tabla[causa if causa in tabla else 'indeterminada'] += 1
        if causa == 'articulo':
            normas = {e['norma_id'] for e in casos[i]['citas_esperadas']}
            cand = x['candidatasPipeline']
            prev = [b.split('#')[0] for b in x['bloquesPrevios']]
            exigir(len(prev) <= tope_bloques and set(prev) <= set(cand), 'bloques de candidatas')
            if len(prev) == tope_bloques and motivo is not None:
                c['ocho'] += 1
            if len(cand) != len(set(cand)) or sorted(prev, key=cand.index) != prev:
                sitio = 'indeterminada'
            elif len(prev) < tope_bloques:
                sitio = 'con_huecos'
            elif len(normas) != 1 or cand[-1] != prev[-1]:
                sitio = 'indeterminada'
            else:
                sitio = 'ultima_en_norma' if prev[-1] in normas else 'norma_posterior'
            perdidas[sitio] += 1
    c['rechazadas'] = sum(rechazadas.values())
    exigir(sum(perdidas.values()) == causas['articulo'] + rechazadas['articulo'], 'artículos')
    indebidas = sum(causas.values())
    exigir(indebidas == s['abstencionesIndebidas'], 'indebidas')
    exigir(c['aciertos'] == s['aprobados'] and c['aciertos']/75 == s['cobertura'], 'aprobados')
    exigir(sum(c[k] for k in ('aciertos','rechazadas','tecnicas','ausentes')) + indebidas == 75, 'partición')
    return dict(replica=r['replica'], valida=not (canario or errores or (faltan & canarios) or r['erroresPipeline'] or s['codigoSalida']==2),
                aciertos=c['aciertos'], cobertura=s['cobertura'], indebidas=indebidas, citas=citas,
                correctas=correctas, emitidas=emitidas, p0=p0, errores=errores, canario=canario,
                sin_veredicto=len(faltan), deriva=len(deriva), tecnicas_en_75=c['tecnicas'], rechazadas=c['rechazadas'],
                rechazadas_por=rechazadas, perdidas_articulo=perdidas, causas=causas, articulo_con_ocho=c['ocho'])


def detalle(r, tope_bloques=8):
    xs = indexar(r['respuestas'])
    vs = indexar(r['veredictos'])
    c = Counter()
    for i in sorted(responden & xs.keys() & vs.keys()):
        x, v = xs[i], vs[i]
        if v.get('abstencion') in tecnicas:
            continue
        if 'versionesPrevias' not in x:
            return None
        cand = x['candidatasPipeline']
        refs = x['versionesPrevias']
        prev = [b['normaId']+'#'+b['blockId'] for b in refs]
        exigir(prev == x['bloquesPrevios'] and len(prev)<=tope_bloques, 'traza de versiones')
        oro = {(e['norma_id'], bloques[e['norma_id']+'|'+e['articulo']], e['version_fecha_vigencia'])
               for e in casos[i]['citas_esperadas']}
        captadas = {(b['normaId'], b['blockId'], b['fechaVigencia']) for b in refs}
        exigir(all(b['fechaReferencia']==casos[i]['fecha_referencia'] for b in refs), 'fecha de consulta')
        pares = {(n,b) for n,b,_ in oro}
        vistos = {(n,b) for n,b,_ in captadas}
        c['casos'] += 1
        c['referencias'] += len(oro)
        c['faltan_normas'] += sum(n not in cand for n,b,d in oro)
        c['norma_sin_bloque_esperado'] += sum(n in cand and (n,b) not in vistos for n,b,d in oro)
        c['bloque_distinta_fecha'] += sum((n,b) in vistos and (n,b,d) not in captadas for n,b,d in oro)
        c['bloque_y_fecha'] += len(oro & captadas)
        c['casos_todas_normas'] += all(n in cand for n,b in pares)
        c['casos_algun_bloque'] += bool(pares & vistos)
        c['casos_todos_bloques'] += pares <= vistos
        c['casos_todos_bloques_y_fechas'] += oro <= captadas
        if not v['aprobado']:
            causa = paso(x)[0]
            if causa == 'articulo':
                c['articulo_una_norma'] += len({n for n,b in pares}) == 1
                c['articulo_un_par'] += len(pares)==1
                c['articulo_ultima_norma_indebida' if x['kind']=='abstention' else 'articulo_ultima_norma_emitida'] += (
                    len(prev)==tope_bloques and refs[-1]['normaId'] in {n for n,b in pares})
            if causa == 'auditoria':
                c['auditoria_todos_bloques_y_fechas'] += oro <= captadas
    exigir(c['referencias']==sum(c[k] for k in ('faltan_normas','norma_sin_bloque_esperado','bloque_distinta_fecha','bloque_y_fecha')), 'referencias')
    return dict(c)


def contraste(antes, despues):
    a, b = [indexar(r['veredictos']) for r in (antes, despues)]
    comunes = responden & a.keys() & b.keys()
    ganadas = sum(b[i]['aprobado'] and not a[i]['aprobado'] for i in comunes)
    perdidas = sum(a[i]['aprobado'] and not b[i]['aprobado'] for i in comunes)
    resultado = dict(ganadas=ganadas, perdidas=perdidas, netas=ganadas-perdidas, comunes=len(comunes))
    if antes.get('concurrencia') == despues.get('concurrencia') == 1:
        grupos = []
        for r, vs in ((antes, a), (despues, b)):
            xs = indexar(r['respuestas'])
            grupos.append({i for i in comunes & xs.keys() if not vs[i]['aprobado']
                           and vs[i].get('abstencion') not in tecnicas and paso(xs[i])[0]=='articulo'})
        resultado['articulo_en_ambas'] = len(grupos[0] & grupos[1])
    return resultado


def balance(rows):
    ids = {x['replica'] for x in rows}
    exigir(len(ids) == len(rows) and ids <= {1, 2, 3}, 'identificadores repetidos o inválidos')
    peor = None
    valido = len(ids) == 3 and all(x['valida'] for x in rows)
    if valido:
        minimo = min(x['aciertos'] for x in rows)
        peor = [x['replica'] for x in rows if x['aciertos'] == minimo]
    return dict(replicas=rows, ausentes=sorted({1, 2, 3} - ids), peor=peor,
                lote_valido=valido)


def argumentos(argv):
    """(lote, revisión, n) de la línea de órdenes, o None para --historico. n es 1 si no se pasa --concurrencia."""
    if argv == ['--historico']:
        return None
    resto, n, i, dos = [], None, 0, False
    while i < len(argv):
        if argv[i] == '--dos-planes':
            exigir(not dos, 'dos-planes repetido')
            dos, i = True, i + 1
        elif argv[i] == '--concurrencia':
            exigir(n is None and i + 1 < len(argv), 'concurrencia repetida o sin valor')
            exigir(re.fullmatch('[1-9][0-9]*', argv[i + 1]), 'concurrencia inválida')
            n = int(argv[i + 1])
            i += 2
        else:
            resto.append(argv[i])
            i += 1
    exigir(len(resto) == 2, 'Uso: lote sha_de_lanzamiento [--concurrencia N] | --historico')
    return resto[0], resto[1], 1 if n is None else n, dos


if __name__ == '__main__':
    peticion = argumentos(sys.argv[1:])
    if peticion is None:
        datos, hashes = historico(), []
    else:
        datos, hashes = leer(*peticion[:3])
    topes = (10, 12) if peticion is not None and peticion[3] else (5, 8)
    salida = balance([contar(r, *topes) for r in datos])
    for r, row in zip(datos, salida['replicas']):
        row['bloques_y_fechas'] = detalle(r, topes[1])
    salida['contrastes_descriptivos'] = {
        str(a['replica']) + ' a ' + str(b['replica']): contraste(a, b)
        for a in datos for b in datos if a['replica'] < b['replica']
    }
    salida.update(lote=datos[0]['lote'], revision=datos[0]['revisionGit'],
                  concurrencia=datos[0]['concurrencia'], sha256=hashes)
    print(json.dumps(salida, ensure_ascii=False, indent=2))
