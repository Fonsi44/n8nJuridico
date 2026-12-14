# P3-CONFIANZA · Corte local de 2026-12-14

Base del worktree `b1bae1d`. Entrega local para revisión. El corte corresponde a la revisión de la ficha. La autorización para publicar sigue pendiente.

## Skills usadas

- `superpowers:test-driven-development` para reproducir los fallos de método, pie y contrato antes de implementar. Después reforcé las pruebas a partir de los mutantes.
- `accessibility-inclusive-design` para disponer enlaces nativos, título, aviso, fecha, estados en texto, regiones y pruebas de teclado y reflujo.
- `superpowers:verification-before-completion` para contrastar la sonda, pruebas, códigos de salida, informes por archivo y límites de la entrega.
- Las descripciones de las skills locales reservan preparar e integrar al coordinador. El cierre de Codex es este recibo.

## Bloqueado

- La comprobación de navegador corresponde a coordinación. No arranqué servidores, Playwright, axe ni pruebas manuales. Sin capturas reales ni veredicto WCAG.
- Siguen abiertas la revisión legal propia de P4-LEGAL y la decisión del propietario sobre identificación, contacto, atribución, proveedores, garantías, plazos y publicación. No se ha aprobado ni desplegado nada.

## Cambiado

- `web/app/metodo/page.tsx` aclara cobertura, fecha del caso, marca de copia y revisión profesional.
- `web/componentes/Publica.tsx` añade el enlace nativo al centro en Información legal.
- `web/lib/metodo/confianza.ts` valida la ficha editorial única con Zod y genera el TXT.
- `web/app/metodo/confianza/page.tsx` presenta el borrador con metadatos propios, fecha, descarga, diez secciones y enlaces a los borradores legales.
- `web/app/metodo/confianza/confianza.module.css` aplica espaciado, separación entre secciones y enlaces subrayados con tokens.
- `web/app/metodo/confianza/comite/route.ts` entrega directamente la respuesta de texto UTF-8 sin entradas de la visita.
- `web/pruebas/publica-metodo.test.tsx` comprueba método y marco, enlaces, cabecera, destino del salto y las variantes de fecha.
- `web/pruebas/confianza.test.tsx` contrasta esquema, composición, metadatos, límites, orden y estados con una tabla independiente.
- `web/pruebas/confianza-comite.test.ts` compara bytes y cabeceras del GET real con el texto de referencia y cambia reloj y visita.
- `web/recorridos/confianza.spec.ts` prepara el camino por teclado, capturas, axe, borradores, rechazo, descarga y lectura sin JavaScript.
- `tmp_codex/RESULTADO.md` recoge evidencia y revisiones pendientes.

## Encontrado

### Inventario para coordinación

| Sección | Afirmación | Evidencia concreta o ausente | Alcance local | Validación pendiente |
|---|---|---|---|---|
| Ubicación | Pendiente de verificar | El plan de empresa §23 plantea opciones. Faltan regiones efectivas y transferencias | No se han conectado servicios | Verificar destinos por consulta de legislación, almacenamiento e inferencia |
| Subencargados | Pendiente de verificar | Sin relación contractual acreditada por servicio | Solo inventario editorial | Confirmar lista, funciones, datos, garantías y contratos |
| Entrenamiento | Pendiente de verificar | Sin condiciones acreditadas por servicio | No se promete exclusión del entrenamiento | Verificar uso de datos, entrenamiento y conservación |
| Cifrado | Pendiente de verificar | `web/lib/integraciones/boveda.ts:11-16` y `cifrado.ts:3-17` cifran credenciales en el código | Solo credenciales de integración | Exigir evidencia para expedientes en tránsito, en reposo y en copias |
| Acceso | Comprobado en local para segundo factor | `web/lib/cuenta/auth.ts:55-64`, `mfa.ts:76-101` y `sesion.ts:46-61` crean el reto y condicionan la apertura de sesión a su confirmación. Caso en `web/pruebas/cuenta-mfa.test.ts:114` | El vínculo local SSO permite comprobar pruebas de identidad, sin iniciar sesión ni conectar proveedor | Verificar segundo factor en destino e inicio de sesión único del despacho |
| Retención | Pendiente de aprobación | Plan de empresa 503–511, plazos propuestos | Sin plazos prometidos | Aprobar conservación y ensayar borrado por clase de dato y copias |
| Incidentes | Pendiente de aprobación | Sin procedimiento aprobado | Sin compromisos de tiempo | Asignar responsables, contención, aviso y ensayos |
| Contacto | Pendiente de aprobación | `web/app/legal/[pagina]/page.tsx:14-17` deja la identidad y el canal pendientes | Sin correos ni formularios nuevos | Completar identificación y probar el canal aprobado |
| Revisión | Pendiente de verificar | Plan de empresa 473–480 y Plan 8 P4-INTRUSION, sin informe ni certificados acreditados | Sin sellos | Prueba independiente en destino, remediación y cotejo de alcance documental |
| Accesibilidad | Objetivo WCAG 2.2 AA | `web/app/layout.tsx:29-41`, `web/app/base.css`, `.articulo` y recorrido preparado | Semántica y tokens bajo prueba local | Ejecutar navegador y revisión manual de abajo |
| Alcance y fecha de copia | La fecha del caso selecciona redacción. La marca máxima no acredita frescura global | `src/indice/proveedor.ts:15-26`, `src/sources/boe/parse.ts:189-195`, `web/lib/boe/copia.ts:25-34`, plan de empresa 60 | El proveedor exige BOE y correspondencia de marcas. La sonda ordena dos ámbitos con uno sintético. El pie usa sello explícito o máximo, con alternativa si falta | Contrastar cobertura y fechas por norma antes de publicar. No hubo recuento nuevo ni consulta en vivo |
| Atribución BOE | Divergencia pendiente | `web/componentes/Fuente.tsx:4-13` muestra «Fuente: Agencia Estatal Boletín Oficial del Estado» sin enlace. Plan de empresa 430 y 443 distingue «Fuente de los datos: Agencia Estatal Boletín Oficial del Estado» y «Basado en datos de la Agencia Estatal Boletín Oficial del Estado» con enlace a https://www.boe.es/ | Se conserva el pie existente, ajeno al TXT | El propietario decidirá reproducción o transformación y enlace para cada presentación |
| Cookies | Inventario pendiente | `web/app/legal/[pagina]/page.tsx:97-103` menciona sesión y preferencias. `web/app/layout.tsx` lee el tema | Sin nuevas cookies ni consentimiento | Cotejar con P4-LEGAL las cookies reales por finalidad, dominio, duración y estado de acceso |
| Aviso, privacidad y condiciones | Los tres son borradores | `web/app/legal/[pagina]/page.tsx:123-156` valida la lista, usa `notFound()` y rotula «Borrador pendiente de revisión del propietario» | Se enlazan los tres sin editar sus textos | Comprobar navegación y 404, revisar y obtener aprobación expresa |

La ficha refleja un control acotado, seis apartados pendientes de verificar y tres pendientes de aprobación. La fecha ISO fija se imprime igual en ambos formatos. Los enlaces de consulta y el pie quedan fuera del TXT. El aviso prohíbe enviar expedientes y datos personales. No se usa la indicación de indexación como protección.

Projectmem confirmó el alcance y la atribución en `evt_09bc8c80d6ae415a8318` y `evt_7adfa9ac5be74b41a42a`. Los tres prechecks no dieron avisos. Quedan dos observaciones fuera del alcance de edición.

- #0083. `web/componentes/Navegacion.tsx:18,26,47` calcula la ruta activa por prefijo y puede marcar «Cómo verificamos» con `aria-current="page"` dentro del centro. Confirmar con ambos menús y lector.
- #0084. Persisten referencias estatales en `web/app/layout.tsx:20-23` y el borrador de aviso legal. No modifiqué esos archivos.

### Navegador y revisión manual para coordinación

Tras compilar, con puertos propios y sin servidor reutilizado, ejecutar `pnpm -C web exec playwright test confianza.spec.ts paginas.spec.ts portada.spec.ts` y luego `pnpm -C web exec playwright test`. La configuración indica Chrome. No se ha ejecutado ningún navegador en esta entrega.

| Comprobación pendiente | Procedimiento y criterio | Resultado del ejecutor |
|---|---|---|
| Chrome, claro y oscuro, 1440, 1024, 390 y 320 px | Abrir método sin cuenta, leer límites y recorrer el pie hasta el centro. Cotejar título, idioma, aviso, fecha, estados, capturas y axe sin omitir infracciones. Comprobar enlaces de borrador, rechazo de documento desconocido y ausencia de peticiones al chat y a terceros | Sin ejecutar en las ocho combinaciones |
| Teclado y foco | Usar Tab, Mayús+Tab y Entrar desde el salto al contenido, comprobar foco en el único main y orden de enlaces hasta el pie. Repetir el salto en el centro, descargar, revisar el regreso del foco y continuar por los enlaces. Ver todo el contorno sin recortes ni solapamientos | Sin ejecutar |
| Descarga y lectura sin conexión | Contrastar nombre y bytes con el texto visible. Abrir el TXT desconectado y comprobar tildes, saltos y diez apartados. Repetir sin JavaScript en contexto limpio a 320 px | Sin ejecutar en navegador. El GET se prueba en Vitest |
| Contraste | Medir en ambos temas sobre fondos reales, incluidos enlaces y foco. Exigir 4,5 a 1 en texto normal, 3 a 1 en grande y elementos no textuales aplicables | Sin medir en pantalla |
| Ampliación y reflujo | Ampliar al 200 %, comprobar lectura y activación completas. A 320 px CSS comprobar también el pie y textos largos, sin desplazamiento horizontal ni pérdida de contenido | Sin ejecutar |
| Colores forzados | Activar contraste alto del sistema y revisar enlaces subrayados, contorno, aviso y estados legibles sin depender del color | Sin ejecutar |
| Lector de pantalla | Con VoiceOver o NVDA registrar versiones, recorrer título, idioma, regiones de cabecera, principal y pie, único h1, diez h2 y sus estados, fecha, descarga TXT y borradores. Revisar #0083 | Sin ejecutar |

Registrar por navegador, versión, tema y ancho las capturas, resultados, incidencias y repeticiones. Axe por sí solo no acredita WCAG. Antes de publicar, coordinación debe contrastar el inventario con P4-LEGAL y el propietario revisar atribución, textos, contacto, cookies y evidencias aplicables y autorizar expresamente. La admisión de expedientes y conexiones reales conserva sus propios requisitos del plan de empresa 693–694.

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex"`. El límite externo para tareas pesadas fue `timeout -k 5s 285s`, incluida la espera en cola. Salidas largas en `tmp_codex/salidas/`. Los segundos de las tablas incluyen la cola y se redondean al segundo.

### Preparación y contraste

| Orden o grupo de lecturas | rc | Resultado |
|---|---|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `mkdir -p tmp_codex/salidas` | 0 | Worktree inicialmente limpio |
| `cat`, `head`, `sed`, `tail`, `grep`, `rg` y `nl` sobre reglas, mapa, trampas, skills, cinco guías instaladas de Next, planes, decisiones, fuentes, pruebas y configuración | 0 | Evidencia seleccionada en mapa, trampas, plan, next-*, tdd, a11y, verificacion, base y componentes |
| `rg -i 'P3-CONFIANZA\|página de seguridad\|centro de confianza\|accesibilidad' docs/` | 0 | Búsqueda en documentación local |
| Desde el repo principal, `pjm search "P3-CONFIANZA"`, `pjm search "atribución"`, `pjm precheck` de `web/app/metodo/page.tsx`, `web/componentes/Publica.tsx` y `web/lib/metodo/confianza.ts` por separado | 0 cada una | Sin avisos de precheck |
| `node -v`, `pnpm -v`, `node herramientas/pesado.mjs estado` | 0 | Node 24.22.2, pnpm 12.8.1 y seguimiento de la cola |
| Exploración de rutas con `head web/vitest.config.ts`, `ls web/pruebas/*public*`, `ls web/node_modules/.bin/prettier node_modules/.bin/prettier`, `head web/.prettierrc*` | 1 en las rutas ausentes | La configuración es `web/vitest.config.mts`. Se usó el Prettier instalado en web |
| Escritura de archivos autorizados con `cat`, parches y `mkdir -p web/app/metodo/confianza/comite web/lib/metodo` | 0 | Sin tocar los menús, las páginas legales, la atribución, el proxy ni la configuración |
| `pnpm -C web exec prettier --write` en la nueva página, CSS, ruta, ficha y las tres pruebas. Repeticiones en página, recorrido, confianza, confianza y comité y pública-método | 0 cada una | Formato acotado |
| Sonda literal del encargo, `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '…'` | 1 → 0 | En ambas, orden Estatal, Autonómico y borrador true. Inicialmente estatal [12,18,69], enlace false y faltan 3. Al final estatal [], enlace true y faltan 0 |
| `git diff --check`, `git status --short --untracked-files=all` y lectura de informes con Node | 0 | Sin cambios de rama ni commits |

### Pruebas y compilación

Abreviaturas de las órdenes repetidas en la tabla. Focal usa `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/publica-metodo.test.tsx pruebas/confianza.test.tsx pruebas/confianza-comite.test.ts pruebas/tokens.test.ts`. Suite usa la misma orden hasta `test`, sin filtros. Tipos y lint son `pnpm -C web typecheck` y `pnpm -C web lint`. Compilación usa `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`.

| Orden | rc | Resultado |
|---|---|---|
| Focal solo `pruebas/publica-metodo.test.tsx` | 1 | Rojo por descripción estatal y ausencia del enlace. 2 fallos y 3 aciertos |
| Focal solo `pruebas/confianza.test.tsx pruebas/confianza-comite.test.ts` | 1 | Rojo de contrato en recolección. Faltaban los módulos de página y ruta. No se ejecutaron aserciones |
| Tipos, tandas tipos1, tipos2, tipos3, tipos, tipos-final, tipos4, tipos5 y tipos6 | 0, 0, 0, 0, 2, 0, 0, 0 | Se retiró `exact` de dos búsquedas de Testing Library. La cadena en `name` ya fija el nombre |
| Lint, tandas lint1, lint2, lint, lint-final, lint4 y lint5 | 1, 0, 0, 0, 0, 0 | El primer lint pidió Link para los borradores. Se aplicó con precarga desactivada, sin excepciones |
| Focal, tandas foco1, foco2, focal y focal-final | 0, 0, 0, 0 | 13, 14, 14 y 15 pruebas aprobadas, incluidos los tokens |
| Focal final tras aislar la importación de la ficha, foco4 | 0 | 15/15, 4 archivos, 1,31 s de Vitest |
| Compilación | 0 | 54 s con cola. Next registró `/metodo`, `/metodo/confianza` y `/metodo/confianza/comite` como rutas dinámicas |
| `node -e` lectura de `web/app/tokens.css`, conversión sRGB a luminancia y cálculo de (L mayor + 0,05) / (L menor + 0,05) | 0 | Tinta y papel 13,30 claro, 14,78 oscuro. Tinta y hoja 15,14 y 12,97. Grafito y papel 5,16 y 8,16. Solo tokens declarados, falta verificar estilos calculados y estados en pantalla |
| Suite, tandas suite y suite2 | 0, 0 | 791/791 en 61 archivos en ambas. 185 y 85 s con cola. Última pasada de Vitest en 48,75 s |

### Mutación

Una orden por fila, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate <archivo>`, relativa a web. Se guardó cada JSON con `cp web/reports/mutation/mutation.json tmp_codex/salidas/mut-<tanda>.json` antes de la orden siguiente. En ficha2 se añadió `--exclusivo` al ejecutor para repetir sin competencia en la cola. Las demás usan la orden ordinaria. No se cambiaron reglas ni configuración.

El cálculo conservador divide eliminados entre eliminados, supervivientes, sin cobertura y agotados. Los agotados no acreditan detección. Los errores de compilación o ejecución quedan fuera y se detallan por separado. Sin omitidos ni casos sin cobertura en las tandas finales.

| Archivo | Tanda | rc | s con cola | Total | Eliminados | Agotados | Supervivientes | Sin cobertura | Error compilación | Error ejecución | Omitidos | % conservador |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| app/metodo/page.tsx | metodo | 1 | 60 | 15 | 6 | 0 | 6 | 0 | 3 | 0 | 0 | 50 |
| app/metodo/page.tsx | metodo2 | 0 | 30 | 15 | 12 | 0 | 0 | 0 | 3 | 0 | 0 | 100 |
| componentes/Publica.tsx | publica | 0 | 61 | 4 | 1 | 0 | 0 | 0 | 3 | 0 | 0 | 100 |
| lib/metodo/confianza.ts | ficha | 0 | 117 | 80 | 11 | 12 | 1 | 0 | 2 | 54 | 0 | 45,83 |
| lib/metodo/confianza.ts | ficha2 | 0 | 146 | 80 | 76 | 0 | 2 | 0 | 2 | 0 | 0 | 97,44 |
| app/metodo/confianza/page.tsx | pagina | 0 | 35 | 14 | 13 | 0 | 0 | 0 | 1 | 0 | 0 | 100 |
| app/metodo/confianza/comite/route.ts | ruta | 0 | 34 | 8 | 7 | 0 | 0 | 0 | 1 | 0 | 0 | 100 |
| lib/metodo/confianza.ts | ficha3 | 0 | 46 | 80 | 78 | 0 | 0 | 0 | 2 | 0 | 0 | 100 |
| app/metodo/page.tsx | metodo3 | 0 | 29 | 15 | 12 | 0 | 0 | 0 | 3 | 0 | 0 | 100 |

- En metodo sobrevivieron 7–12 por falta de comprobación de los dos últimos pasos. Se añadieron pruebas de contexto y abstención. Se repitió también tras ampliar las pruebas de cabecera y sello. En Publica solo hubo un mutante puntuable. La presencia y el destino del enlace se comprobaron de forma explícita en Vitest.
- En ficha Stryker daba 95,83 % incluyendo los agotados. No se usó para acreditar el corte. La validación al importar fallaba antes de ejecutar los casos al mutar los datos. Se trasladó la importación al interior de cada prueba. En ficha2 sobrevivieron 1 y 14, que alteraban la validación del texto y el mensaje de duplicados. El informe atribuía la importación a las pruebas 0, 4 y 5. Se aisló la caché de módulos por prueba y se repitió sin cambiar las fuentes ni los umbrales.
- `node -e` sobre los nueve JSON y cotejo final de los cinco campos `source` con los bytes de los archivos, rc 0. En `salidas/huellas.txt` constan los SHA-256, rutas identificadas por tanda y estados. Se cotejaron por identificador, posición, operador y sustitución los doce agotados iniciales de la ficha y el superviviente 14. Todos se eliminaron en ficha3. Los cinco informes finales contienen datos y suman 111 eliminados y 10 errores de compilación. Ningún error de ejecución, agotado, superviviente ni omitido final.

### Limpieza

- `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U web -d web` con `SELECT nspname FROM pg_namespace WHERE nspname ~ '^web_prueba_[a-f0-9]{24}$' ORDER BY 1` al inicio, tras la primera suite y al final, rc 0 las tres veces. Se consultó solo el catálogo. Las pruebas de base usan los esquemas aleatorios de `web/pruebas/aislamiento.ts`.
- `cmp` de `salidas/antes.txt` contra `tras-suite.txt` y `despues.txt`, rc 0 ambos. Los mismos 52 nombres preexistentes en las tres lecturas, sin altas residuales. Ninguna limpieza manual. `ls -A web/.stryker-tmp` indicó ausencia al terminar, comprobada con `test ! -e web/.stryker-tmp`, rc 0.
- Las salidas detalladas y los informes están en `tmp_codex/salidas/`. No se inició ningún servicio ni se usaron APIs externas.

Siguiente paso: coordinación debe ejecutar los recorridos y controles manuales sobre la compilación, cotejar el inventario con P4-LEGAL y mantener abierta P3-CONFIANZA hasta revisión y autorización del propietario.
