"""Complemento del recuento 9d54706. Conservar los nueve campos originales."""
import json
from pathlib import Path
import runpy
import sys

raiz = Path(__file__).parent
base = runpy.run_path(str(raiz / "2026-12-15-lotes-procesal.py"))
exigir = base["exigir"]
reemplazo = base["reemplazo"]


def sql():
    for parte in base["generar"]():
        if "FROM controles;" in parte:
            parte = reemplazo(parte, "partes as (select prueba,",
                              "partes as (select v->>'fechaVigencia' inicio,prueba,")
            parte = reemplazo(parte, "cuerpo=''))", """cuerpo=''),
 (SELECT count(*) FROM normal WHERE prueba IS NULL),
 coalesce((SELECT json_agg(json_build_array(doc_id,block_id,inicios) ORDER BY doc_id,block_id)
 FROM (SELECT z.doc_id,z.block_id,count(DISTINCT z.inicio) inicios
 FROM normal z JOIN reales r USING(doc_id,block_id)
 WHERE z.prueba IS NULL GROUP BY 1,2) v),'[]'::json))""")
        yield parte


def sintetico(filas):
    exigir([d for fila in filas for d in fila[6]] == [
        ["sintetico", "a", "actuaciones", None, [1], 2, False],
        ["sintetico", "b", None, "penal", [1], 1, False],
        ["sintetico", "c", "actuaciones", None, [1], 2, False],
    ], "faltan el estable o el parcial sintéticos")
    exigir([d for fila in filas for d in fila[10]] == [
        ["sintetico", "a", 1], ["sintetico", "b", 1], ["sintetico", "c", 2]
    ], "recuento incorrecto de inicios por bloque")
    exigir(sum(f[9] for f in filas) == 5, "denominador sintético")


def validar(lineas, estado, prueba):
    filas = [json.loads(l) for l in lineas]
    exigir(all(type(f) is list and len(f) == 11 for f in filas), "formato ampliado")
    originales = [f[:9] for f in filas]
    resumen = base["validar"](map(json.dumps, originales), estado)
    if prueba:
        sintetico(filas)
    else:
        referencia = raiz / "2026-12-15-recuento-corregido.jsonl"
        exigir(originales == [json.loads(l) for l in referencia.read_text().splitlines()],
               "cambió el inventario")
    multiples = 0
    for f in filas:
        exigir(type(f[9]) is int and f[9] >= max(f[8], sum(d[5] for d in f[6])), "denominador")
        exigir(type(f[10]) is list and len(f[10]) == len(f[6]), "faltan vigencias")
        for d, v in zip(f[6], f[10]):
            exigir(type(v) is list and len(v) == 3 and v[:2] == d[:2], "clave de vigencia")
            exigir(type(v[2]) is int and 1 <= v[2] <= d[5], "inicios")
            multiples += int(d[2] is not None and v[2] > 1)
    resumen["estables_varias_filas"] = resumen.pop("estables_multiversion")
    resumen["estables_varios_inicios"] = multiples
    resumen["elegibles"] = sum(f[9] for f in filas)
    if prueba:
        exigir(resumen["estables_varios_inicios"] == 1, "falta contraste temporal estable")
    return resumen


if __name__ == "__main__":
    if sys.argv[1:] == ["sql"]:
        print("\n".join(sql()))
    elif len(sys.argv) == 3 and sys.argv[1] in ("validar", "sintetico"):
        print(json.dumps(validar(sys.stdin, int(sys.argv[2]), sys.argv[1] == "sintetico")))
    else:
        raise SystemExit("Uso: sql | sintetico CODIGO_PSQL | validar CODIGO_PSQL")
