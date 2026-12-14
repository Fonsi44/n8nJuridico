# F2-CATALOGO · Lista cerrada de normas del BOE

integrar la rama: NO
verificado: SÍ (34/34 focales, producto con 1.741 aprobadas y una omitida, 59 discrepancias adicionales reproducidas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver el acumulado a F2-CATALOGOB. Un P1 y dos P2. Sin P3 adicionales.
Sin generación del catálogo real ni mediciones. La revisión editorial corresponde al propietario.

- META indica salida 0, RESULTADO presente y cierre del ejecutor. Verifiqué la base `584f682`
  y las seis altas de `codex/catalogo-boe` contra el parche SHA-256
  `798bc432e8078481b617aef6145a554fdf94eb011e1c70eca70723cf3042d99e`.
- `d32_catalogo_encargo` contrastó la huella
  `01bc74180fc323d24a12acc552f81924ee225c994189ee37d77d4188b70b8300`. Al revisar el resultado,
  `d32_catalogo_resultado` y coordinación comprobamos las tres causas de forma independiente.

## Reproducción sobre A

En el worktree ejecuté la sonda de coordinación con datos sintéticos. El doble de Pool inspeccionó
los valores efectivos de pg sin conectarse. El archivo queda en el worktree y los casos y controles
figuran también en el encargo de reparación.

```sh
destino=$(mktemp -d "$PWD/tmp_codex/salidas/sonda-a.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent PGPORT=1234 PGUSER=usuarioSintetico node --import tsx tmp_codex/salidas/coord-catalogo-1/sonda.mts "$destino"
```

Salida 1, `discrepancias 59`.

1. **P1.** `src/comprobador/catalogo.ts:131-149,152-184`. Para la LEC la forma oficial es
   «Ley 1/2000, de 7 de enero». Inyectar «LEC, de 08-01-2000» en uno solo de `tituloCorto`,
   `siglas` o `variantes` hace que tanto creación como carga devuelvan una atribución única a
   BOE-A-2000-323. El catálogo intacto se abstiene. También ocurre con «LEC, de 8 enero de 2000»,
   «LEC (08.01.2000)», «LEC, de 2000-01-08», «LEC, de ８ de enero» y «LEC, de ocho de enero
   de dos mil». Son 36 discrepancias. Exigir claves oficiales completas verificadas para las formas
   con número o fecha y una lista positiva para el resto. Mantener el veto por homónimo y las colisiones.
2. **P2.** `catalogo.ts:17-46,58-70` y `src/comprobador/contar-citas.ts:42-66,97-116`.
   Tras guion y salto de línea, la sangría con U+00A0, U+202F, U+2003 o U+00A0 seguido de
   espacio deja pasar la cola Ley de Decreto-ley, Real Decreto-ley y anti-Ley. También pierde los
   cortes válidos dentro de Ley y Ley Orgánica. Fallan 20 de 30 combinaciones. Compartir la regla
   de corte en extracción, identificación y normalización, con pruebas sobre bloques reales de la BD temporal.
3. **P2.** `src/comprobador/catalogo-cli.ts:10-22`. Tres URL incorrectas alcanzan el constructor.
   Una hereda usuario y puerto 1234. Con `?port=incorrecto` queda NaN. Con `?database=otra`
   pg conserva la base original `db`. En este último caso solo se demostró la admisión de valores
   contradictorios. Rechazar antes de crear el Pool y comparar el destino efectivo con el validado.

## Contrastes

Repetí `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts`
y `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, ambas con salida 0. La focal incluyó BD.
En producto, 84 archivos y una omisión. El autor registró 1.738 aprobadas y cuatro omitidas.

Cotejé los tres informes completos de A con el contenido de cada fuente, sin duplicados.
El denominador ordinario suma eliminados, supervivientes y sin cobertura. La última columna
añade agotados y errores de ejecución al denominador. Ninguno se acredita como eliminado.

| Fuente | Eliminados | Vivos | Sin cobertura | Agotados | Error de ejecución | Error de compilación | Ordinario | Conservador |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 237 | 13 | 1 | 0 | 6 | 71 | 237/251 | 237/257 |
| contar-citas.ts | 67 | 4 | 0 | 3 | 0 | 36 | 67/71 | 67/74 |
| catalogo-cli.ts | 49 | 2 | 2 | 0 | 0 | 25 | 49/53 | 49/53 |

Aprendido: [[trampas-encargos]]

## Commit

fix(comprobador): F2-CATALOGO, validar las formas y contar designaciones oficiales

Propuesta retenida hasta corregir las tres causas en F2-CATALOGOB y volver a verificar el acumulado.
