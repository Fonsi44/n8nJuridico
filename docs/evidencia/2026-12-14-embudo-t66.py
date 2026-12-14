"""Diagnóstico histórico de F4-PALANCAS sobre desarrollo v1.1 tras T66.

Desde la raíz, python3 -I docs/evidencia/2026-12-14-embudo-t66.py
Solo lee las 15 réplicas fijadas y el instrumento de recuperación de diciembre.
"""

import hashlib
import json
import runpy
import sys
from collections import Counter
from decimal import Decimal
from pathlib import Path


def exigir(condicion, causa):
    if not condicion:
        raise ValueError(causa)


def huella(datos):
    return hashlib.sha256(datos).hexdigest()


exigir(len(sys.argv) == 1, "El análisis usa únicamente los lotes fijados.")
bateria = Path("eval/cases/v1.1.jsonl").read_bytes()
sha = huella(bateria)
exigir(sha == "7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f", "v1.1")
mapa = Path("docs/evidencia/2026-12-12-bloques.py")
exigir(huella(mapa.read_bytes()) == "1cdb1a28017687b7f132e618b6068c37bd604d03c4ec2262feccceda4a89fe85", "mapa")
base = runpy.run_path(str(mapa))
casos, bloques, etapa = base["casos"], base["BLOQUE"], base["respondibles"]
canarios = {i for i, c in casos.items() if c.get("canario")}
ordinarios = set(casos) - canarios
responden = {i for i in ordinarios if not casos[i]["respuesta_oro"]["abstencion_esperada"]}
exigir(len(casos) == len(bateria.splitlines()) == 105 and len(ordinarios) == 100, "universo")
exigir(len(bloques) == 51 and len(responden) == 75 and etapa == responden | canarios, "denominadores")

# Concurrencia, lote, revisión y SHA-256 de los tres SHA-256 hexadecimales juntos en orden r1, r2, r3.
lotes = [
    (1, "2026-12-12T22-03-50.986Z-be499327-4d3e-4f7c-baa0-71a13d2e2637", "f0d32c1",
     "2fbc3b01371e33682cc536f5b2174822bcb91e01d37cb985496972605eecd838"),
    (10, "2026-12-12T22-43-56.643Z-68040639-093a-4294-96c0-dab639bb6b91", "604ce06",
     "4189476e2c8cdb19600809660553218284dd962bfc02707fd9f32f180b88f233"),
    (25, "2026-12-12T22-50-52.720Z-1c6e3cf3-5aa8-4a50-8471-6166e5843db2", "3f373c3",
     "adf153c1537bd7c51e528d487f57c803e1723ba97780d725ae1bcf1dda2277de"),
    (50, "2026-12-12T22-55-40.813Z-04ddd8bc-08f2-432d-98d3-63353c1c36ad", "ab470a6",
     "6e208b32180497a36282402b9a49a3427e033120b82aa6895af2e4f5a001607d"),
    (100, "2026-12-12T22-59-31.925Z-9b4d4752-6d83-45c0-8b5a-4d028ea2101a", "2e845c3",
     "7f3e095072f9091c9f7f85851f9891f6be7eaa9ee0d714f37a6fccd811af04ba"),
]
tecnicas = {"presupuesto", "llm_no_disponible", "fuente_no_disponible"}
orden = ("fecha", "norma", "articulo", "verificador", "auditoria")


def leer(n, lote, revision, sello):
    prefijo = lote + ("-busqueda" if n == 1 else "")
    archivos = [Path("eval/resultados", f"{prefijo}-r{k}.json") for k in (1, 2, 3)]
    crudos = [p.read_bytes() for p in archivos]
    exigir(huella("".join(map(huella, crudos)).encode()) == sello, lote)
    config = set()
    for k, (p, b) in enumerate(zip(archivos, crudos), 1):
        r = json.loads(b)
        exigir((r["lote"], r["archivo"], r["replica"], r["replicas"]) == (lote, p.name, k, 3), p)
        exigir(r["bateria"] == "v1.1" and r["sha256Bateria"] == sha, p)
        exigir(r["revisionGit"].startswith(revision) and r["sha256CambiosGit"] == huella(b""), p)
        exigir(r["modelo"] == "claude-haiku-5-5" and r["esfuerzoRedactor"] == "medium", p)
        exigir(r["concurrencia"] == n and r["verificador"] and not r["implicacion"], p)
        exigir(not r["erroresPipeline"] and not r["consultasBoe"], p)
        exigir([x["caseId"] for x in r["respuestas"]] == list(casos), p)
        exigir(all("bloquesPrevios" in x and "candidatasPipeline" in x for x in r["respuestas"]), p)
        config.add(r["huellaConfiguracion"])
        exigir(len(config) == 1, p)
        yield r


def paso(x):
    """Criterio A09. La extensión a respuestas usa la traza anterior a la verificación."""
    i = x["caseId"]
    pares = {(e["norma_id"], e["articulo"]) for e in casos[i]["citas_esperadas"]}
    destinos = {n for n, _ in pares}
    oro = {n + "#" + bloques[n + "|" + a] for n, a in pares}
    previos = set(x["bloquesPrevios"])
    candidatas = x["candidatasPipeline"]
    if x["kind"] == "abstention":
        exigir(x["candidatas"] == candidatas, i)
    exigir(oro and len(candidatas) <= 5, i)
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


def busqueda(r):
    s = r["resumen"]
    exigir(r["etapa"] == "busqueda" and r["etapaParcial"] and not r["veredictos"], "etapa")
    exigir(s["total"] == 105 and s["erroresTecnicos"] == 0 and s["codigoSalida"] == 0, "corte")
    c = Counter()
    for x in r["respuestas"]:
        exigir(x["kind"] == "abstention", "la etapa no genera respuestas")
        if x["reason"] in tecnicas:
            sitio = x["causaTecnica"]["sitio"]
            exigir(sitio in ("etapa_busqueda", "cota_entrada"), sitio)
            c[sitio] += 1
        i = x["caseId"]
        if i not in etapa:
            continue
        causa, norma, previos, articulo, todos = paso(x)
        c["candidatas"] += norma
        c["con_norma"] += previos
        c["con_articulo"] += articulo
        if i in responden:
            c["alguno"] += articulo
            c["todos"] += todos
            c[causa if causa in orden[:3] else "con_bloque"] += 1
    exigir(c["con_bloque"] == c["alguno"], "bloque de la etapa")
    exigir(sum(c[k] for k in (*orden[:3], "con_bloque")) == 75, "etapa ordinaria")
    return c

def sistema(r):
    s = r["resumen"]
    exigir(r.get("juez") == "juez-v3" and not r.get("etapaParcial"), "sistema")
    exigir(s["total"] == 100 and s["respondibles"] == 75 and not s["sinVeredicto"], "universo")
    exigir(not s["canarioAprobado"] and s["codigoSalida"] == 1, "estado del sistema")
    exigir([v["caseId"] for v in r["veredictos"]] == list(casos), "orden de veredictos")
    c = Counter()
    c["coste"] = Decimal(str(r["costeEur"]))
    for x, v in zip(r["respuestas"], r["veredictos"]):
        i = x["caseId"]
        motivo = x.get("reason")
        exigir(x["kind"] in {"answer", "abstention"} and v.get("abstencion") == motivo, i)
        tecnico = motivo in tecnicas
        if tecnico:
            c["tecnicas"] += 1
            exigir(x["causaTecnica"]["sitio"] == "verificador_invalido", i)
        if i not in ordinarios:
            exigir(not v["aprobado"], i)
            continue
        c["correctas"] += v["citasCorrectas"]
        c["emitidas"] += v["citasEmitidas"]
        c["p0"] += bool(v["p0"])
        c["vigencia"] += "vigencia_falsa" in v["p0"]
        if i not in responden:
            continue
        c["casos"] += 1
        if tecnico:
            c["tecnicas_en_75"] += 1
            continue
        causa, _, en_bloques, alguno, todos = paso(x)
        if alguno and not todos:
            c["parcial"] += 1
            c["parcial_aprobado"] += v["aprobado"]
            exigir(i == "turn-lgt-comienzo" and "BOE-A-2003-23186#a66" in x["bloquesPrevios"], i)
        if x["kind"] == "answer":
            if v["aprobado"]:
                c["aprobados"] += 1
            else:
                exigir(causa in ("norma", "articulo", "emitida"), causa)
                c["rechazada_" + causa] += 1
                c["rechazadas"] += 1
            continue
        exigir(causa in orden and not v["aprobado"], i)
        if causa == "fecha":
            c[i] += 1
        c["indebidas"] += 1
        c[causa] += 1
        if motivo == "auditoria":
            c["motivo_auditoria"] += 1
            c["auditoria_" + causa] += 1
        if causa == "articulo" and not en_bloques:
            c["sin_bloque_de_norma"] += 1
            c["sin_bloques"] += not x["bloquesPrevios"]
    exigir(c["casos"] == sum(c[k] for k in ("aprobados", "indebidas", "rechazadas", "tecnicas_en_75")), "partición")
    exigir(c["aprobados"] == s["aprobados"] and c["aprobados"] / 75 == s["cobertura"], "cobertura")
    exigir(c["indebidas"] == s["abstencionesIndebidas"] == sum(c[k] for k in orden), "indebidas")
    exigir(c["fecha"] == 2 and c["temp-lsc-capital-original"] == c["temp-lsc-formulacion-anterior"] == 1, "fechas")
    exigir(c["p0"] == s["p0"] and c["vigencia"] == s["vigenciaFalsa"], "P0")
    exigir(c["correctas"] / c["emitidas"] == s["tasaCitasCorrectas"], "citas")
    exigir(c["tecnicas"] == s["erroresTecnicos"] <= 2, "técnicas")
    return c


def valores(c, claves):
    return " ".join(str(c[k]) for k in claves.split())


def imprimir(nombre, c):
    serie = valores(c, "fecha norma articulo verificador auditoria indebidas")
    fallos = valores(c, "rechazada_norma rechazada_articulo rechazada_emitida")
    control = valores(c, "aprobados casos tecnicas_en_75 tecnicas correctas emitidas vigencia p0 coste")
    print(nombre, serie, "|", fallos, "|", control)


print("Etapa, 80 con canarios (candidatas, norma y artículo en bloques) | 75 sin canarios (fecha, norma, artículo, algún bloque, todos)")
coste_etapa = Decimal(0)
cotas = {}
for r in leer(*lotes[0]):
    c = busqueda(r)
    coste_etapa += Decimal(str(r["costeEur"]))
    cotas.setdefault(1, set()).add(Decimal(str(r["estimacion"]["costeEstimadoEur"])))
    print(r["replica"], valores(c, "candidatas con_norma con_articulo"), "|", valores(c, "fecha norma articulo alguno todos"))
print("Sistema | fecha norma artículo verificador auditoría indebidas | rechazadas sin norma, sin artículo, con bloque")
print("        | aprobados respondibles técnicas en respondibles técnicas en 105 citas correctas emitidas vigencia falsa P0 euros")
total = Counter()
for lote in lotes[1:]:
    n = lote[0]
    escalon = Counter()
    for r in leer(*lote):
        c = sistema(r)
        cotas.setdefault(2, set()).add(Decimal(str(r["estimacion"]["costeEstimadoEur"])))
        imprimir(f"{n}r{r['replica']}", c)
        escalon.update(c)
    imprimir(n, escalon)
    total.update(escalon)
imprimir("Total", total)
print("Auditoría por motivo, de ellas sin norma y sin artículo", valores(total, "motivo_auditoria auditoria_norma auditoria_articulo"))
print("Artículo entre indebidas sin bloque de la norma y sin bloque alguno", valores(total, "sin_bloque_de_norma sin_bloques"))
print("Con parte del conjunto y aprobadas entre ellas", valores(total, "parcial parcial_aprobado"))
print("Cobertura sin técnicas, orden de etapas y emitidas con bloque",
      *(total[k] + total["rechazada_" + k] for k in (*orden, "emitida")))
exigir(all(len(x) == 1 for x in cotas.values()), "estimaciones históricas distintas")
print("Cota previa histórica por lote parcial y completo, y suma para dos brazos",
      *[next(iter(cotas[k])) for k in (1, 2)], 2 * sum(next(iter(x)) for x in cotas.values()))
print("Proyección histórica en euros, dos cribados y dos lotes completos", 2 * coste_etapa,
      total["coste"] * Decimal(630) / Decimal(1260))
print("N, peor cobertura por 75, máximos de indebidas, técnicas y P0, mínimos de tasa de citas")
for lote in lotes[1:]:
    series = [r["resumen"] for r in leer(*lote)]
    print(lote[0], min(s["aprobados"] for s in series),
          *(max(s[k] for s in series) for k in ("abstencionesIndebidas", "erroresTecnicos", "p0")),
          min(s["tasaCitasCorrectas"] for s in series))
