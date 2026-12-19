"""Constructor de lotes sintéticos para ensayar lectores sin API (laboratorio, 19/12). Solo se importa.

Copia los tres informes de un lote guardado (la semilla) a `<raiz>/eval/resultados/` con otro identificador de lote y los
cambios pedidos (concurrencia, revisión, modelo del redactor y sus precios), y recalcula `huellaConfiguracion` con el mismo
algoritmo que `eval/run.ts` y `docs/evidencia/2026-12-17-lectores/huella-configuracion.mjs`. No inventa respuestas ni
veredictos: lo que cambia es la configuración y, si se pide, un `ajuste` explícito por informe. Un lote sintético NO es una
medición: sirve para probar que el lector lee, que falla cerrado y que decide lo que dice la regla.

`preparar_raiz` crea la raíz de ensayo con enlaces a lo que el embudo congelado lee desde la raíz (la batería, el mapa de
bloques, el propio embudo y los lectores sellados); no copia ni toca nada del repositorio.
"""
import hashlib
import json
import os
import re
from pathlib import Path

CAMPOS = ['juez', 'bateria', 'sha256Bateria', 'fuente', 'revisionGit', 'umbral', 'modelo',
          'sha256CambiosGit', 'esfuerzoRedactor', 'verificador', 'implicacion', 'precios']
ENLACES = ['eval/cases', 'docs/evidencia/2026-12-12-bloques.py', 'docs/evidencia/2026-12-16-embudo-replicas.py',
           'docs/evidencia/2026-12-17-lectores', 'docs/evidencia/2026-12-18-lectores']
IDENTIFICADOR = re.compile(r'\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-[0-9a-f-]{36}')


def huella_configuracion(r):
    """Mismo orden y mismos campos que `comprobar` de huella-configuracion.mjs (JSON.stringify sin espacios)."""
    campos = list(CAMPOS)
    if 'modeloRedactor' in r:
        campos.append('modeloRedactor')
    if r['concurrencia'] > 1:
        campos.append('concurrencia')
    config = {k: r[k] for k in campos}
    return hashlib.sha256(json.dumps(config, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()


def preparar_raiz(raiz, repo):
    """Raíz de ensayo con enlaces de solo lectura a `repo`; devuelve la ruta de `eval/resultados` de la raíz."""
    raiz, repo = Path(raiz), Path(repo)
    for rel in ENLACES:
        destino = raiz / rel
        destino.parent.mkdir(parents=True, exist_ok=True)
        if not destino.is_symlink():
            os.symlink(repo / rel, destino)
    resultados = raiz / 'eval' / 'resultados'
    resultados.mkdir(parents=True, exist_ok=True)
    return resultados


def construir(raiz, repo, semilla, lote_nuevo, *, concurrencia=None, revision=None, modelo_redactor=None,
              precios_redactor=None, ajuste=None):
    """Escribe en `<raiz>/eval/resultados/` los tres informes de `semilla` (lista de 3 rutas) como `lote_nuevo`.

    `ajuste(informe)` puede cambiar el informe ya copiado (antes de recalcular la huella); no se usa para fabricar
    resultados favorables: las pruebas lo usan solo para inyectar errores técnicos o un 429.
    """
    assert IDENTIFICADOR.fullmatch(lote_nuevo), 'identificador de lote inválido'
    resultados = preparar_raiz(raiz, repo)
    salida = []
    for k, ruta in enumerate(sorted(semilla), 1):
        r = json.loads(Path(ruta).read_bytes())
        assert r['replica'] == k, 'la semilla debe traer las réplicas 1, 2 y 3'
        r['lote'] = lote_nuevo
        r['archivo'] = f'{lote_nuevo}-r{k}.json'
        if concurrencia is not None:
            r['concurrencia'] = concurrencia
        if revision is not None:
            r['revisionGit'] = revision
        if modelo_redactor is not None:
            r['modeloRedactor'] = modelo_redactor
        if precios_redactor is not None:
            r['precios'] = {**{k2: v for k2, v in r['precios'].items() if k2 != 'redactor'}, 'redactor': precios_redactor}
        if ajuste is not None:
            ajuste(r)
        r['huellaConfiguracion'] = huella_configuracion(r)
        destino = resultados / r['archivo']
        destino.write_text(json.dumps(r, ensure_ascii=False), encoding='utf-8')
        salida.append(destino)
    return salida
