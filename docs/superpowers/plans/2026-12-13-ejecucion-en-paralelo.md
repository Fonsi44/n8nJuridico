# Ejecución en paralelo con Codex CLI · Plan de ejecución de los planes 3 y 5 a 8

> **Decisiones del propietario (13/12/2026):** «primero todo en local, y cuando dé mi visto bueno pasamos a remoto»
> (D2); «astra 6.3 se encarga de implementarlo todo» (D7, D24); «varios chats de CLI Codex para ejecutarlo todo
> paralelamente sin pisarse». Mapa de planes: `docs/PLANES.md`.

**Goal:** implementar la beta completa con varias sesiones de Codex CLI (`gpt-6.3-astra`) a la vez, cada una en su
carril, sin que dos sesiones toquen el mismo archivo ni la misma base de datos, y con Claude preparando, auditando e
integrando.

## Cómo funciona una sesión

Cada tarjeta de un plan es un encargo. `node herramientas/codex.mjs preparar <TARJETA> <slug>` crea un worktree propio
(`../n8nJuridico-wt-<slug>`) y una rama `codex/<slug>`; `lanzar` abre en él una sesión de Codex CLI con `gpt-6.3-astra`
y el esfuerzo según la complejidad. Cada sesión es un «chat» de Codex: varias a la vez son varios chats en paralelo. Para
verlas en vivo, una terminal por carril con `tail -f docs/encargos/RECIBOS/<recibo>/codex_salida.log`; para el estado,
`node herramientas/codex.mjs estado`.

## Punto de partida (13/12/2026, instantánea de `main` en `5566b59`)

| Rama o worktree | Estado | Qué se hace con ella |
|---|---|---|
| `main` | Planes y recibos de T57, T63 y T67 versionados; incidencias de pjm por comprobar | Hecho; el resto, en la tanda 0 |
| `codex/verificar-aislado` (T67) | **Integrado (`b1b84f0`)**: a solas verifica como `main` (1.012 s frente a 1.040 s); la lentitud de la mañana se debió al reposo del Mac con la tapa cerrada (`pmset -g log`, 01:08 del 13/12; ver la regla 5 bis y la revisión de T67), no a carga ni a T67 | Hecho, sin T67B |
| `n8nJuridico-wt-stryker-rapido` (T63) | **Integrado (`989d510`)**: push incremental en 126 s frente a unos 1.000 s (medición del coordinador, sin tabla en el recibo) | Hecho; pendiente la calibración de `costeMB` con el árbol completo, el control con cuatro procesos y los agotados (H07-CALIBRAR); la tabla por archivo ya se comparó |
| `codex/web-workspace` (rama web) | **Fusionada en `main` (`daf9142`)** tras el barrido A10, la auditoría D7 y las puertas de la web | Hecho; su worktree se retiró y la rama se conserva |
| `codex/embeddings` (T57) | 1 commit por delante, sin integrar: embeddings por lotes en `src/indice/`, `package.json` y `.env.example` | Carril A, tanda 2: revisión T57B e integración antes de la búsqueda híbrida (Plan 5, F4-PALANCAS) |
| `codex/t37-redactor-aparcado` | 1 commit aparcado; lo sustituyó T58, ya integrado | Se conserva la rama y se retira su worktree si lo hubiera; no entra en ningún carril |
| Worktrees `auditoria-a04` a `auditoria-a09` | **Cerrados** | Hecho |

## Carriles

Un carril es una línea de trabajo con sus directorios propios. Dentro de un carril las tarjetas van en serie; los
carriles van en paralelo.

Dueños sacados del árbol real (`git ls-tree` de `main` y de `codex/web-workspace`, 13/12/2026). En la web, «X/» abarca
`web/lib/X/`, `web/componentes/X/`, `web/app/X/` y `web/app/api/X/` cuando existen.

| Carril | Plan principal (cada tarjeta lleva su carril en la tabla) | Directorios propios (nadie más los toca) | Puerto local |
|---|---|---|---|
| 0 · Base | Herramientas y base común | `herramientas/`, `lefthook.yml`, `.github/`, `tests/herramientas/`; en la web `nucleo/`, `bd/`, `web/config/nucleo.ts` e `indice.ts`, `web/scripts/` y `docs/web/` | — |
| A · Fuentes | Plan 5 | `src/core/`, `src/sources/`, `src/indice/`, `src/pipeline/`, `src/llm/`, `src/server/`, `src/cache/`, `src/domain/`, `src/comprobador/` y `src/avisos/` (nuevos), `app/` del núcleo, `eval/`, el resto de `tests/`; en la web `boe/`, `chat/`, `normas/`, `comprobador/` y `avisos/` (nuevos) | 3101 |
| B · Motor | Plan 3 | `src/expediente/`, `src/salida/`, `src/reid/`, `taller/`; en la web `motor/`, `web/contratos/motor.ts`, `web/config/motor.ts` (pantallas de revisión tabular y preguntas incluidas) | 3102 |
| C · Despacho | Plan 6 | `src/plazos/`; en la web `expedientes/`, `documentos/`, `agenda/`, `clientes/`, `redaccion/`, `despacho/`, `mesa/`, `visor/`, `copia/` y `web/lib/mesa.ts` | 3103 |
| D · Integraciones | Plan 7 | `complementos/word/`; en la web `integraciones/`, `correo/`, `salidas/`, `web/contratos/salidas.ts` y `web/app/api/v1/` (nuevo) | 3104 |
| E · Plataforma | Plan 8 | `infra/`; en la web `cuenta/`, `auth/`, `sesion/`, `legal/`, `precios/`, `metodo/`, `creditos/`, `ui/`, `arte/`, los componentes y archivos sueltos de la raíz de `web/componentes/`, `web/app/` y `web/lib/` (portada, `layout.tsx`, estilos, `csp.ts`, `http.ts`, `tema.ts`, `fecha.ts`, `ejemplo.ts`) y `web/config/planes.ts` | 3105 |

**Pruebas.** `web/pruebas/` y `web/recorridos/` son planos: cada carril crea archivos nuevos con el nombre de su área y
solo edita los de los módulos que posee. Lo mismo en `tests/`.

**Archivos compartidos.** Solo los toca el coordinador, en el commit de integración:
- `package.json` y `pnpm-lock.yaml`: si una tarjeta necesita una dependencia, la pide en su RESULTADO y Claude la añade.
- `web/package.json`, `web/pnpm-lock.yaml` y `web/migraciones/`: la web es una aplicación aparte con su lockfile y su
  base `web`; mismas reglas que en el núcleo.
- `db/migrations/` y `web/migraciones/`: un carril crea solo su migración nueva, `NNN_<carril>_<nombre>.sql` con `NNN`
  el siguiente número libre (H08, `e8a3db3`); las existentes son del coordinador, que tras integrar migra las bases
  `chat` y `web` del proyecto (las verificaciones usan bases temporales, T67); Claude le da
  el número definitivo al integrar, porque se aplican por orden de nombre (`src/cache/migrate.ts`).
- `docs/DECISIONES.md`, `CLAUDE.md`, `eval/PRERREGISTRO.md` y `.projectmem/`: solo Claude.
- Una página o un menú que cruce carriles se pide al carril E.

## Reglas para no pisarse

1. **Base de datos:** cada verificación del núcleo crea y borra su propia base temporal (T67, integrado). Sin T67 integrado no
   se lanzaba más de un carril (ya lo está), porque todas migrarían la base del proyecto (#0012). La web solo acepta la base y el rol
   `web` (`web/lib/bd/conexion.ts:38`) y aísla cada **archivo** de pruebas en un esquema propio con nombre aleatorio (`web_prueba_<24 hex>`), en 15 de
   los 16 archivos creado en `beforeAll` y borrado en `afterAll`; `almacen.test.ts` lo crea dentro de su único caso
   (`WEB_ESQUEMA_PRUEBA`; las pruebas de un mismo archivo lo comparten, con un solo trabajador);
   comprobado en la tanda 0: 206/206 tests y los mismos esquemas antes y después (esto acredita que no quedan esquemas, no la independencia entre los casos de un mismo archivo, que comparten esquema). Los recorridos de Playwright usan los
   puertos fijos 3100 y 3199: un solo carril de la web los ejecuta a la vez hasta que H-CARRILES dé un puerto por carril.
2. **Cola pesada:** Stryker y la verificación completa pasan por `herramientas/pesado.mjs`, una a la vez, con el 15 % de
   margen de CPU y memoria (con `costeMB` = 1.024 MiB por proceso, sin calibrar con el árbol completo: ver H07-CALIBRAR). Las sesiones de Codex solo ejecutan tests focales (≤ 5 minutos por orden).
3. **Comprobar antes de lanzar:** cada tanda se prepara entera, `comprobar` da «encargo listo» en todos y se comitean
   los ENCARGO antes de lanzar ninguno (CLAUDE.md).
4. **Integrar de uno en uno:** Claude audita cada recibo, escribe su REVISION e integra en orden; tras cada integración,
   los worktrees vivos se rebasan sobre `main`. Nunca se comitea en `main` mientras corre un `integrar`.
5. **Todo en local:** ninguna tarjeta despliega, crea cuentas, paga ni envía datos fuera; la puerta remota es del
   propietario (abajo).
5 bis. **El Mac no puede dormir durante una tanda:** con la tapa cerrada entra en reposo y congela las sesiones y las
   verificaciones (causa del corte de T67 el 13/12 a las 01:08, `pmset -g log`). Antes de cada tanda, `caffeinate -dims`
   mientras dure y la tapa abierta (o pantalla externa).
6. **Máximo cinco carriles a la vez** (A a E); en la tanda 0, un solo encargo de herramientas a la vez. La tanda 2 empieza con dos carriles; se sube tras
   medir memoria, cola y consumo de la suscripción por encargo.
7. **Rapidez (propietario, 13/12/2026: «aplica las tres primeras»):** Stryker incremental con sello diario (T63),
   verificación según los archivos tocados (H-CARRILES) e integración por lotes.
8. **Dos pushes al día como máximo** (regla del coordinador que el propietario aceptó el 13/12/2026; rige desde el 14/12, porque
   el 13/12 hizo falta subir la web, T67 y H02 en cuanto se integraron): a mediodía y al cerrar la jornada, con todo lo
   integrado desde el anterior. Lo que entra en `main` ya pasó la verificación completa al integrar, así que el push
   pasaría; la CI de GitHub (unos 2,5 minutos, sin Stryker) se ejecuta dos veces al día. Antes, si el propietario lo pide.
9. **Integración por lotes:** cada integración verifica una vez (unos 17 minutos); se integran lotes de tarjetas de
   carriles distintos cuando sus verificaciones focales ya pasaron.

## Tandas

| Tanda | Condición para la siguiente |
|---|---|
| 0 | Verificación completa en su tiempo habitual, web en `main` y un único tronco |
| 1 | Resultados en `docs/conocimiento/paginas/` |
| 2 | Cada tarjeta integrada |
| 3 | Íd. |
| 4 | Íd. |
| 5 | Ensayo general en local superado |
| R | Beta abierta a los pilotos |

Orden, carril, dependencias y estado de cada tarjeta: solo en `herramientas/tarjetas.json` (tabla generada en [docs/PLANES.md](../../PLANES.md#tarjetas-orden-carril-y-estado); `node herramientas/tarjetas.mjs siguientes`). Dentro de una tanda, una tarjeta empieza cuando sus
dependencias están hechas; P4-LEGAL la lleva el coordinador y P4-ISO el propietario, fuera de los carriles.

**Regla de inicio de las verificaciones del coordinador:** una tarjeta del carril `coordinador` que solo consume el
informe de otra (E0-VERIFICAR de F0-FUENTES) puede empezar con esa dependencia en curso, y se cierra después de ella.

**Antes de abrir los carriles C, D y E:** H05-STRYKER-WEB (Stryker en la web, decisión del propietario; es del carril
E, que la prepara en la tanda 0 antes de abrir su propio trabajo de la tanda 2); P1-INSTRUCCIONES
ya está hecha (`web/AGENTS.md` es el bloque que genera Next.js, no instrucciones de Codex). Hasta H06-PUERTOS, un solo carril de la web ejecuta Playwright a la vez.

El número de tarjetas por tanda se ajusta a lo que Codex termine; una tanda no espera a la siguiente si sus carriles
ya cumplieron su condición.

## Gasto

Codex CLI está autenticado con la suscripción de ChatGPT del propietario (`codex login status`: «Logged in using
ChatGPT»), no con una API key: las sesiones no se pagan por token, pero consumen los límites de uso del plan (por ventana
de horas y semanales). Las API keys de `.env.local` son del producto: Anthropic para el chat (tope D3) y OpenAI para los
embeddings (tope propio en el código). La primera versión de esta sección decía que Codex gastaba el tope de OpenAI, y
estaba mal. Antes de subir de carriles, Claude mide cuánto de la ventana consume cada tarjeta; si se alcanza el límite,
la sesión se corta y la tarjeta se relanza con nota de reanudación en la siguiente ventana.
