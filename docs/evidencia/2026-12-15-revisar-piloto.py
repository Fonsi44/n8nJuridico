"""Revisión de las claves históricas. La entrada privada de trabajo se verifica por huella."""
from pathlib import Path
import hashlib
import json
import re
import runpy
import sys

raiz = Path(__file__).parent
separar = runpy.run_path(str(raiz / "2026-12-15-lotes-procesal.py"))["separar"]
piloto = (raiz / "2026-12-14-piloto-penal.sql").read_text()
datos = sys.stdin.buffer.read()
if hashlib.sha256(datos).hexdigest() != "7f33aec3dc3c37ac76528900ef0e9c2416b1bebb5d22ad72bbc2e7fc924bb3dc":
    raise ValueError("extracción distinta")
claves = []
for i, linea in enumerate(datos.splitlines()):
    fila = json.loads(linea)
    doc, bloque = fila["doc_id"], fila["block_id"]
    if not re.fullmatch("BOE-A-[0-9]+-[0-9]+", doc) or not re.fullmatch("[a-zA-Z0-9_.-]+", bloque):
        raise ValueError("clave inesperada")
    claves.append(f"({i},'{doc}','{bloque}')")
if len(claves) != 52:
    raise ValueError("faltan filas")
print("""BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout='60s';
WITH d(inicial,doc_id,block_id) AS (VALUES""")
print(",\n".join(claves) + "),")
fragmento = piloto[piloto.rindex("regla(p) AS"):piloto.rindex("senales as (")]
print(separar(fragmento.replace("USING(doc_id)", "USING(doc_id,block_id)")))
print("""control AS (
 SELECT inicial,doc_id,block_id,count(*) n,
 bool_or(rubrica ~ p or cabecera ~ p) titulo,bool_and(cuerpo ~ p) cuerpo
 FROM normal CROSS JOIN regla GROUP BY 1,2,3)
SELECT inicial,n,titulo,cuerpo FROM control ORDER BY inicial;
ROLLBACK;""")
