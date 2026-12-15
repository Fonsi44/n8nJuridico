"""Generar SQL de solo lectura y validar la salida completa de psql. Sin conexión propia."""
import hashlib
import json
from pathlib import Path
import sys

ORIGINAL = "e43b65c4ccace683e5cc4de1f019beaa45b0afd997240a7d3e1b97dcd4ab994c"
FAMILIAS = {"recursos", "actuaciones", "resoluciones", "penal"}
LOTES = 32


def exigir(condicion, motivo):
    if not condicion:
        raise ValueError(motivo)


def reemplazo(texto, antes, despues):
    exigir(texto.count(antes) == 1, antes)
    return texto.replace(antes, despues)


def separar(consulta):
    # Separar en la copia original, antes de convertir LF en espacios.
    consulta = reemplazo(consulta, "lower(v->>'text')",
        r"lower(substr(v->>'text', nullif(strpos(v->>'text', E'\n'),0)+1))")
    consulta = reemplazo(consulta, "texto_n\n FROM", r"""texto_n,
 trim(regexp_replace(lower(split_part(v->>'text',E'\n',1)),'[[:space:]]+',' ','g')) linea
 FROM""")
    inicio = consulta.index(" regexp_replace(case when left(texto_n")
    fin = consulta.index(" cuerpo from partes", inicio)
    return consulta[:inicio] + r""" regexp_replace(linea,'^artículo [0-9]+[.)] *','') cabecera,
 regexp_replace(case when linea ~ '^artículo [0-9]+[.)]' then coalesce(texto_n,'') else '' end,'^[0-9]+[.)] +','')""" + consulta[fin:]


def generar():
    ruta = Path(__file__).with_name("2026-12-14-ampliacion-procesal.sql")
    datos = ruta.read_bytes()
    exigir(hashlib.sha256(datos).hexdigest() == ORIGINAL, "origen distinto")
    inicio, resto = datos.decode().split("WITH temas")
    yield reemplazo(inicio, "BEGIN READ ONLY;", "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;")
    consulta, _ = resto.split("select 'control' tipo")
    consulta = "WITH temas" + consulta
    consulta = reemplazo(consulta, "bool_and(coalesce(rubrica ~ patron or cuerpo ~ patron,false))",
                          "bool_and(coalesce(cuerpo ~ patron,false))")
    consulta = reemplazo(consulta, "NULL,'penal',NULL)),", "NULL,NULL,'penal')),")
    consulta = reemplazo(consulta, "NULL,NULL,'penal')),", """NULL,NULL,'penal'),
 (15,false,'Otra materia','Arancel',NULL,'actuaciones'),
 (16,false,'Vista oral','Otra materia',NULL,'actuaciones'),
 (17,false,'Vista oral','Vista oral','actuaciones',NULL),
 (18,false,'Vista oral',NULL,NULL,'actuaciones')),""")
    consulta = reemplazo(consulta, "'text','Artículo 1. 1. '", r"""'text',case
 when id=18 then 'Artículo 1. Vista oral. '
 when id in (15,16,17) then E'Artículo 1. Vista oral.\n1. '
 else E'Artículo 1.\n1. ' end""")
    consulta = separar(consulta)
    consulta = reemplazo(consulta, "bool_or(rubrica ~ patron or cuerpo ~ patron)",
                          "bool_or(rubrica ~ patron or cabecera ~ patron or cuerpo ~ patron)")
    consulta = reemplazo(consulta, "bool_or(rubrica ~ p or cuerpo ~ p)",
                          "bool_or(rubrica ~ p or cabecera ~ p or cuerpo ~ p)")
    consulta = reemplazo(consulta, "block_id,f,bool_and", "block_id,f,count(*) versiones,bool_and")
    consulta = reemplazo(consulta, "block_id,\n string_agg", "block_id,max(versiones) versiones,\n string_agg")
    for i in range(LOTES):
        lote = reemplazo(consulta, " AND baja <= '2026-12-14'),",
                         f" AND baja <= '2026-12-14' AND get_byte(decode(md5(doc_id),'hex'),0)%32={i}),")
        yield lote + f"""
SELECT json_build_array({i},n,aciertos,
 (SELECT count(DISTINCT doc_id) FROM reales WHERE estable IS NOT NULL),
 (SELECT count(*) FROM reales WHERE estable IS NOT NULL),
 (SELECT count(*) FROM reales),
 coalesce((SELECT json_agg(json_build_array(r.doc_id,r.block_id,r.estable,r.parcial,m.ids,r.versiones,
              EXISTS (SELECT 1 FROM normal z WHERE z.prueba IS NULL AND z.doc_id=r.doc_id
                      AND z.block_id=r.block_id AND z.rubrica<>'' AND starts_with(z.cuerpo,z.rubrica)))
                           ORDER BY r.doc_id,r.block_id)
           FROM reales r LEFT JOIN m ON m.doc_id=r.doc_id),'[]'::json),
 (SELECT count(*) FROM normal WHERE prueba IS NULL AND linea !~ '^artículo [0-9]+[.)]'),
 (SELECT count(*) FROM normal WHERE prueba IS NULL AND cuerpo=''))
FROM controles;"""
    yield "ROLLBACK;"


def familias(valor):
    if valor is None:
        return set()
    exigir(type(valor) is str, "tipo de familia")
    nombres = valor.split(",")
    exigir(set(nombres) <= FAMILIAS and len(set(nombres)) == len(nombres), "familia inválida")
    return set(nombres)


def validar(lineas, estado):
    exigir(estado == 0, "falló psql")
    bloques, titulos, estables = set(), {}, set()
    total = leidos = unicas = sin_patron = vacias = alertas = 0
    for i, linea in enumerate(lineas):
        fila = json.loads(linea)
        exigir(type(fila) is list and len(fila) == 9, "forma del lote")
        numero, n, aciertos, documentos, cantidad, longitud, detalles, sin, vac = fila
        exigir(type(sin) is int and type(vac) is int and 0 <= sin <= vac, "pérdidas")
        sin_patron += sin
        vacias += vac
        exigir(all(type(v) is int for v in fila[:6]), "tipo de recuento")
        exigir(i < LOTES and numero == i, "orden o repetición de lote")
        exigir(n == aciertos == 18, "controles")
        exigir(type(detalles) is list and len(detalles) == longitud, "detalle ausente")
        docs = set()
        cuenta = 0
        for detalle in detalles:
            exigir(type(detalle) is list and len(detalle) == 7, "forma del detalle")
            doc, bloque, estable, parcial, ids, versiones, alerta = detalle
            exigir(type(alerta) is bool, "alerta de rúbrica")
            alertas += int(alerta)
            exigir(type(versiones) is int and versiones > 0, "redacciones")
            exigir(all(type(v) is str and v.strip() for v in (doc, bloque)), "identidad")
            exigir(hashlib.md5(doc.encode()).digest()[0] % LOTES == i, "documento fuera de lote")
            exigir((doc, bloque) not in bloques, "bloque duplicado")
            bloques.add((doc, bloque))
            exigir(type(ids) is list and all(type(k) is int and 1 <= k <= 6 for k in ids), "título")
            exigir(len(set(ids)) == len(ids) and set(ids) != {6}, "grupo inicial o repetido")
            exigir(titulos.setdefault(doc, set(ids)) == set(ids), "título inconsistente")
            a, b = familias(estable), familias(parcial)
            exigir((a or b) and not a & b, "clasificación inconsistente")
            if a:
                docs.add(doc)
                cuenta += 1
                unicas += int(versiones == 1)
        exigir((len(docs), cuenta) == (documentos, cantidad), "totales")
        estables.update(docs)
        total += cuenta
        leidos += 1
    exigir(leidos == LOTES, "faltan lotes")
    return dict(documentos_estables=len(estables), bloques_estables=total,
                solo_parciales=len(bloques) - total, coincidencias_unicas=unicas,
                estables_multiversion=total - unicas, sin_patron=sin_patron,
                cuerpo_vacio=vacias, rubrica_repetida=alertas)


if __name__ == "__main__":
    if sys.argv[1:] == ["sql"]:
        print("\n".join(generar()))
    elif len(sys.argv) == 3 and sys.argv[1] == "validar":
        print(json.dumps(validar(sys.stdin, int(sys.argv[2]))))
    else:
        raise SystemExit("Uso: sql | validar CODIGO_PSQL")
