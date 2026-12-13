# D3-CLIENTES · Cotejo interno y decisión del abogado

Trabajo sobre `3a1720a`, sin commit. Ensayo con ejemplos sintéticos en esquemas aleatorios de PostgreSQL.

## Skills usadas

- `superpowers:test-driven-development` para escribir primero las pruebas de registro e interfaz, observar el rojo de comportamiento y repetir el ciclo con el envío directo del formulario.
- `superpowers:systematic-debugging` para aislar las diferencias de jsdom, el tipado de la unión, la cola de CPU y los mutantes supervivientes por archivo.
- `superpowers:verification-before-completion` para comprobar los códigos finales, las rutas efectivas de Next y Stryker y los resultados por fuente.
- Las guías locales de encargo e integración corresponden al coordinador. La de cierre remite a Codex a este recibo.

## Bloqueado

- El uso con datos reales sigue pendiente de #0036 y A13-02, de que coordinación apruebe los datos mínimos y el alcance del cotejo de D0, y del visto bueno legal del Plan 8. Quedan pendientes el texto literal del Código Deontológico, la base jurídica, la conservación y el procedimiento para verificar y gestionar autorizaciones escritas. No se emite dictamen.
- El esquema de producto no tiene estado de cierre de expediente. La prueba marca un expediente de 1999 como cerrado con una columna añadida únicamente al esquema aleatorio. Demuestra que se incluye sin filtro de fecha o estado. No existe aún un flujo real de cierre que ejecutar.
- Los contactos ya retirados y las versiones sustituidas de fichas no se reconstruyen. D3-ANTECEDENTES queda en manos del coordinador.

## Cambiado

- `web/migraciones/027_c_conflictos.sql` crea la tabla de decisiones, su FK compuesta y el índice por despacho y expediente.
- `web/lib/clientes/revision.ts` valida, coteja una instantánea autorizada, firma la revisión con HMAC y guarda evidencia cifrada y actividad en la misma transacción.
- `web/app/api/expedientes/[id]/clientes/conflictos/route.ts` valida cada acción POST y responde por el circuito privado de clientes.
- `web/componentes/clientes/Conflictos.tsx` muestra avisos permanentes, recoge datos de prueba y exige elección expresa y registro.
- `web/app/expedientes/[id]/page.tsx` monta el componente junto a la ficha con clave propia.
- `web/pruebas/clientes-revision.test.ts` cubre migración, registro, ruta, permisos, visibilidad, integridad, concurrencia y reversión en PostgreSQL.
- `web/pruebas/clientes-conflictos-ui.test.tsx` comprueba el montaje por inspección de la página y el comportamiento del componente en jsdom con respuestas HTTP controladas.

## Encontrado

- El árbol ya incluye `025_c_horas.sql` y `026_e_mfa_recuperacion.sql`. Corresponde 027 en este checkout. Coordinación debe verificar la numeración al integrar.
- La vista solo devuelve `aviso` y `revision`. El aviso genérico «Revisión interna necesaria» figura siempre en la interfaz y está ligado a la huella. Editar o insertar asuntos reservados, incluso con una clave ilegible, dejó idéntica la vista. También se ensayó la pertenencia de una cuenta a dos despachos.
- La autorización depende de la consulta SQL, sin atribuir RLS a la tabla. El asunto de destino conserva el bloqueo de `conExpediente`. Se comprueba la cuenta vigente por id y correo. Para los demás asuntos visibles y sus asignaciones se usa bloqueo compartido sin espera. La contención pide repetir con 409 para evitar un interbloqueo. Perder el acceso al propio destino da 404. El cotejo incluye las tres fuentes de datos y el propio expediente. Las partes de D1 solo tienen nombre y papel. Los documentos y grupos se cotejan cuando se declaran.
- No se crea una ficha ni una decisión al comprobar. En el primer cotejo puede inicializarse la clave del asunto mediante `claveDe`, después de abrir los antecedentes. Las claves ausentes y los sobres trasplantados impiden registrar. Una segunda confirmación de la misma vista encuentra la primera decisión entre los antecedentes y devuelve 409. Se verificaron 201 y 409 simultáneos, una sola fila y reversión si falla la actividad.
- La referencia escrita se guarda como declaración cifrada. No demuestra una autorización ni habilita actuar o enviar. La declaración de datos sintéticos es obligatoria y no permite verificar por sí sola el origen de los datos. No hay purga ni cambios en la retirada de clientes. Se mantienen los límites indicados en D0 y en el Plan 6.
- El control de teclado se ensayó con Escape y el envío nativo del formulario en jsdom. La compilación comprueba la página de Next. No se arrancó un servidor ni se hizo una sesión de navegador real.
- Sin web externa, API de pago, Anthropic, migración de la base compartida ni lectura manual del fichero de entorno. La configuración de pruebas carga el entorno como establece el proyecto.

## Órdenes ejecutadas

Las salidas largas están en `tmp_codex/salidas/`. Se usó `TMPDIR="$PWD/tmp_codex"`, telemetría de Next desactivada y límite de 285 s por orden de verificación, con 3 s de gracia. Los nombres de las tandas se corresponden con los ficheros de salida y con `rc.txt`.

### Preparación y diagnóstico

| Orden o grupo de lecturas | rc | Observación |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `ls web/migraciones` | 0 | Árbol inicial limpio |
| `mkdir -p tmp_codex/salidas`, `cat`, `head`, `tail`, `sed -n`, `rg` sobre reglas, planes, decisiones, conocimiento, fuentes D0, skills, dependencias, migraciones y código citado | 0 | Lecturas agrupadas |
| `rg -ni 'D3-CLIENTES\|conflicto de intereses' docs/` | 0 | Plan 6 y A13-02 |
| `pjm brief`, `pjm search conflictos`, `pjm precheck 'web/app/expedientes/[id]/page.tsx'` desde el principal | 0, 0, 0 | #0036 y #0050 |
| `which pjm pnpm node timeout`, `node -v`, `pnpm -v` | 0 | Node 24.22.2, pnpm 12.8.1 |
| `ls -d web/node_modules*`, `ls -d web/node_modules` | 1 | No había instalación en el worktree |
| `pg_isready` sin opciones | 2 | El socket predeterminado no respondió. La conexión del entorno de pruebas sí funcionó |
| `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml` | 0 | Lockfiles idénticos |
| `cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules web/` | 0 | Copia local de dependencias ignoradas, sin instalación por red |
| `ls …/docs/01-app/01-getting-started`, `find -L web/node_modules/next/dist/docs` | 1, 0 | La ruta antigua no existe. Se leyeron page, route y use-client de la versión instalada |
| `node herramientas/pesado.mjs estado` | 0 | Se esperó a la cola compartida |
| `ps -p 19847,34492,36454 -o pid,etime,comm` | 1 | El entorno denegó ps. Se usó el estado de la cola |
| `rg … docs/conocimiento/paginas/*stryker*`, búsqueda posterior en el directorio | 1, 0 | Sin coincidencia del glob inicial |
| `node -e` con un formulario de jsdom | 0 | La propiedad autocomplete devuelve undefined, el atributo devuelve off |
| Escrituras con `cat` y parches locales, `web/node_modules/.bin/prettier --write --print-width 100` sobre los cinco TS/TSX nuevos | 0 | formato, formato2 y formato3 |

### Pruebas y verificaciones

| Orden | rc por ejecución | Resultado |
|---|---|---|
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/expedientes-ficha.test.ts` | 0 | base, 12 pruebas de referencia |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-revision.test.ts pruebas/clientes-conflictos-ui.test.tsx` | 1, 1, 1, 0, 1, 0, 0 | rojo por módulos ausentes, rojo funcional con 14 fallos y luego foco1 a foco5 |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-revision.test.ts` | 0, 0 | registro1 y registro2, 9 y 11 pruebas |
| `pnpm -C web typecheck` | 0, 2, 0, 0, 0 | tipos1 a tipos5. La transformación genérica perdía el discriminante, se conservó el literal de cada acción |
| `pnpm -C web lint` | 1, 0, 0, 0 | lint1 a lint4. Se eliminaron las dos asignaciones sin usar en la ruta |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0, 0 | suite1 y suite2, 412 y 415 pruebas en 50 archivos |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, 0 | build1 y build2, ruta dinámica presente |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/clientes/revision.ts'` | 0, 0 | mut_reg1 y mut_reg2, 91,67 % y 100 % |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'componentes/clientes/Conflictos.tsx,app/api/expedientes/[[]id[]]/clientes/conflictos/route.ts'` | 0, 0 | mut_ui1 y mut_ui2. En la primera pasada global de 87,88 % la ruta quedaba en 66,67 %. Se comprobó el mensaje de entrada inválida y se reforzaron los controles del formulario |
| `cp web/reports/mutation/mutation.json tmp_codex/salidas/<tanda>.json` y `node --input-type=module` con `extraerPuntuaciones` y `comprobarPuntuaciones` de `herramientas/lib/mutacion-web.mjs` | 0 | Cuatro informes preservados. La comparación final exige las tres rutas exactas y código idéntico al de los archivos actuales |
| `git diff --check`, `git status --short --untracked-files=all`, `rg` de blancos finales en archivos nuevos | 0, 0, 1 | Siete rutas de producto y pruebas, sin blancos finales |
| Escritura y comprobación de `tmp_codex/RESULTADO.md` | 0 | Recibo local |

En foco1 falló la consulta de la propiedad de jsdom y se comprobó el atributo real. Foco2 pasó 16 pruebas. En foco3 se reprodujo el envío directo que omitía la validación nativa del navegador. Se añadió `checkValidity()` a ambos formularios. Foco4 pasó 18 pruebas y foco5 pasó 21, de ellas 13 de PostgreSQL y 8 de interfaz.

| Fuente final | Detectados | Supervivientes | CompileError | Puntuación |
|---|---:|---:|---:|---:|
| `lib/clientes/revision.ts` | 47 | 0 | 43 | 100 % |
| `componentes/clientes/Conflictos.tsx` | 94 | 2 | 28 | 97,92 % |
| `app/api/expedientes/[id]/clientes/conflictos/route.ts` | 3 | 0 | 17 | 100 % |

Informes finales en `tmp_codex/salidas/revision2.json` y `tmp_codex/salidas/ui2.json`. Ningún timeout, error de ejecución o mutante sin cobertura. Los CompileError corresponden a mutantes no puntuables. Los dos supervivientes del componente cambian el vaciado del mensaje de error durante la edición y el separador de la clave de montaje. El patrón vigente `app/**/*.ts` excluye la página TSX. No se modificaron controles ni umbrales.

Siguiente paso: auditar la entrega y definir en D3-ANTECEDENTES cómo completar los históricos y verificar las referencias escritas antes de autorizar datos reales.
