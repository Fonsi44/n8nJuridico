# Prompt para Codex escritorio: web y workspace de n8nJuridico

> **Histórico (13/12/2026).** Instrucciones para Codex de escritorio, que dejó de trabajar en la web cuando esta se
> fusionó en `main` (`daf9142`). **Ya no mandan:** la web la implementan los carriles de Codex CLI con las reglas del modo
> web de `herramientas/lib/codex.mjs` y el plan `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`. Se conserva
> como registro de decisiones. Siguen vigentes porque también están en esas reglas o en los planes: sin datos de terceros
> antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni cuenta nueva sin el propietario.
> Quedan superadas por la beta completa: «solo BOE», no enviar la app a verificación de Google, OneDrive empresarial y
> SharePoint fuera, sin borrado de expedientes, cuota diaria por cuenta, prohibición de cifras públicas (la medición
> pública las publica con lote y denominador) y «sin rastreo» frente a los contadores anónimos de los pilotos.

Instrucciones para el propietario: abre Codex escritorio **en la carpeta `/Users/fonsi/Documents/n8nJuridico-wt-web`**
(no en `n8nJuridico`) y pega desde «## Encargo» hasta el final. Claude ya dejó preparados en esa carpeta la rama
`codex/web-workspace`, `web/.env.local` (base de datos propia, chmod 600, ignorado por git) y tres respuestas reales del
chat en `web/fixtures/` (comiteadas), con las dependencias de la raíz instaladas para que funcionen los ganchos.
**Permite a Codex acceso a la red** en esa carpeta (npm y Postgres local). Escrito por Claude el 2026-12-12 con un estudio de la competencia en España y las ideas de
producto de lexhonduras-app (sin su código); auditado con el advisor.

---

## Encargo

Eres el desarrollador de la **web pública y el workspace** de un asistente jurídico español con IA verificable. El
núcleo (búsqueda en la legislación consolidada del BOE, versión vigente, citas literales comprobadas, abstención) ya
existe en este repositorio y lo mantienen otros (Claude y otros encargos de Codex) **en paralelo contigo**, con
mediciones en curso que cualquier interferencia invalidaría. Construye un producto completo y con un diseño propio.

Escribe siempre en español: interfaz, comentarios, commits y documentación. **Este prompt manda sobre `AGENTS.md`**
donde choquen: aquí sí haces commits en tu rama, y tu informe es `web/ENTREGA.md` (no `tmp_codex/`).

### 1. Aislamiento (obligatorio, por encima de todo lo demás)

1. Estás en el worktree `/Users/fonsi/Documents/n8nJuridico-wt-web`, rama `codex/web-workspace`. No cambies de rama
   ni trabajes en otra carpeta.
2. Escribe **solo dentro de `web/`**. Nada fuera, ni una línea (el lint de la raíz y el mapa de `docs/` los ajusta Claude
   al integrar).
3. Puedes **leer** sin cambiar `src/pipeline/contrato.ts`, `src/domain/types.ts`, `src/core/audit.ts`,
   `src/server/chat.ts`, `app/lib/sse-client.ts` y `app/components/*`. No importes nada de `src/` ni de `app/`: copia en
   `web/` los tipos que necesites con un comentario que diga de qué archivo salen.
4. `web/` es su propio proyecto pnpm: crea `web/pnpm-workspace.yaml` con `packages: []` **antes** del primer
   `pnpm install` (así tiene su propio lockfile y no toca el de la raíz; comprobado). Usa las mismas versiones que la
   raíz: Next.js 16.5.1, React 19.3.1, TypeScript 6. Comprueba con `npm view <paquete> version` cada dependencia nueva;
   solo software libre y mantenido.
5. **Ninguna llamada real**: ni al chat del núcleo, ni a Anthropic, ni a OpenAI, ni al BOE. Los tests usan las
   respuestas reales grabadas en `web/fixtures/` (ver §2). El recorrido con el núcleo real lo hace Claude al aceptar.
6. No abras ni imprimas `web/.env.local` ni el `.env.local` de la raíz; tu código lee las variables del entorno. No
   abras `/Users/fonsi/Documents/lexhonduras-app` ni copies código o textos de ningún competidor.
7. Lo pesado (tests, Playwright, `next build`) va por la cola de la máquina, que deja margen al resto:
   `node herramientas/pesado.mjs ejecutar -- pnpm -C web <orden>`.
8. **Nada simulado:** si Postgres o el registro de npm no responden, para y escríbelo en `web/ENTREGA.md`; nunca una
   base de datos en memoria ni dependencias inventadas. Los tests que escriben en tu base usan un **esquema desechable**
   dentro de `web` (créalo con un nombre aleatorio y bórralo al terminar, como hace `tests/llm/reserva.test.ts`).
9. **Puertos:** `web/` arranca siempre en el **3100** y solo en la máquina local (`next dev -H 127.0.0.1 -p 3100`,
   `next start -H 127.0.0.1 -p 3100`; sin `-H`, Next escucha en todas las interfaces: corregido tras A08); el servidor que sirve
   las respuestas grabadas en tus tests, en el **3199**. `CHAT_API_URL` es obligatoria y sin valor por defecto: si
   falta, el proxy responde 503 con un mensaje claro (el 3000 lo ocupa otra app de la máquina).
10. Prohibido: `pnpm eval`, `pnpm boe:*`, `pnpm verificar`, `pnpm mutar` y `pnpm dev` de la raíz; `git push`,
   `--no-verify`, `LEFTHOOK=0`, `git reset --hard`, `push --force`.
11. Commits pequeños y ordenados en tu rama: Conventional Commits (`feat(web): …`, asunto de 120 caracteres como mucho),
   cuerpo con por qué, qué y cómo se probó, y el trailer `Autor-codigo: codex`. Si un gancho falla, arregla la causa.

### 2. Datos reales que tienes

- **El chat del núcleo**: `POST /api/chat`, JSON `{ question, conversationId? }` (`question` hasta 4.000 caracteres,
  `conversationId` UUID). Responde **SSE** con tres eventos:
  - `progress`: `planning` · `searching {source, terms}` · `fetching {normaId, blockId}` · `drafting` ·
    `auditing {sentences}`;
  - `final`: o bien `{ kind:'answer', text, evidence[], audit, notices, conversationId }` o bien
    `{ kind:'abstention', reason, message, tried[], candidates[], notices, conversationId }`;
  - `error`: `{ message }`.
  - Cada `evidence` trae `ref` («E1»…), `norma`, `block` (`blockId`, `titulo`…), `version` (`idNorma` de la norma que
    fijó ese texto, `fechaPublicacion`, `fechaVigencia`, `text`) y `refDate` (la fecha a la que se respondió).
  - `audit.sentences[]`: cada frase es `{kind:'ok', text, refs}` (su cita literal se comprobó contra el texto) o
    `{kind:'removed', text, reason}` con `reason` ∈ `sin_marcador`, `ref_inexistente`, `no_vigente`, `sin_cita`,
    `cita_no_literal`, `cita_corta`, `cifra_sin_respaldo` (se retiró y no llega al texto final).
  - Motivos de abstención: `sin_evidencia`, `auditoria`, `fuente_no_disponible`, `llm_no_disponible`, `presupuesto`,
    `fecha_por_precisar`.
- **Tres respuestas reales grabadas** (2026-12-12), en `web/fixtures/`: `chat-respuesta.sse` (respuesta con el art. 9 de
  la LAU), `chat-abstencion.sse` (`sin_evidencia`: derecho hondureño) y `chat-abstencion-auditoria.sse` (`auditoria`).
  Todos los tests del chat se construyen sobre ellas, sin inventar otras formas. Las cuatro frases de la respuesta son
  `ok`: la forma de una frase `removed` está en el tipo pero **no observada**; su test sigue el tipo y lo dice.
- **La copia del BOE, solo lectura**, en `WEB_BOE_DATABASE_URL` (rol `web`: `SELECT` en dos tablas y nada más):
  - `source_docs(source, doc_id, metadata jsonb, source_updated_at, copy_updated_at)`: una fila por norma;
  - `source_blocks(source, doc_id, block_id, titulo, versions jsonb, copy_position)`: un bloque por artículo o parte,
    en orden de `copy_position`. `versions` es la lista de redacciones; ejemplo real, LAU art. 9 (`BOE-A-1994-26003`,
    `a9`): 9 versiones con `fechaVigencia` 1995-01-01, 2009-12-24, 2013-06-06, 2018-12-19, 2019-01-24, 2019-03-06,
    …, 2026-10-08, cada una `{ text, idNorma, fechaVigencia, fechaPublicacion }`.
  - Los ids de bloque no siempre son `a<n>` (en la LOPDGDD el art. 12 es `a1-4`): busca por `titulo`.
  - **No hagas búsqueda por texto** sobre `source_blocks`: sin índices propios sería recorrer 578.791 filas en la base
    que usan las mediciones. Deja su sitio tras `WEB_BUSQUEDA_TEXTO=0` (la servirá el índice del núcleo).
- **Tu base propia**, en `WEB_DATABASE_URL` (base `web`, de la que el rol `web` es dueño): cuentas, organizaciones,
  expedientes, documentos, notas, tareas, conversaciones (el núcleo no ofrece leer conversaciones: guarda tú cada
  pregunta y su `final`).

### 3. Producto: igualar a la competencia y superarla

Público inicial: abogados individuales, pequeños despachos y asesorías. Compiten la gran editorial (vLex/Vincent,
Aranzadi LA LEY, Lefebvre GenIA-L, Tirant), las suites nuevas (Iberley IA, Maite, Prudencia, Lexroom) y las extranjeras
para grandes despachos (Harvey, Legora). Todas ofrecen chat con fuentes, análisis de documentos, expedientes y
redacción. Por lo que publican (no se probaron por dentro), ninguna parece enseñar el texto literal con su versión
vigente junto a cada afirmación: esa es la apuesta.

**Paridad (debe estar y funcionar de punta a punta):**

1. Chat con progreso visible, respuesta con citas, conversaciones guardadas y reanudables.
2. Buscador de normas por título (sobre `source_docs`) y visor con índice, articulado en orden y versiones.
3. Expedientes: carpetas con documentos (PDF, DOCX, imagen), notas, tareas con fecha, y respuestas del chat guardadas.
4. Visor de PDF con selección de texto y dos acciones explícitas: «Buscar la norma citada» (detecta en el texto
   referencias como «artículo 9 de la Ley 29/1994» y abre el visor; sin IA) y «Preguntar al chat» (abre el compositor
   con una pregunta que el usuario edita y envía; nada sale sin su clic).
5. Redacción con plantillas fijas (sin IA en `web/`): insertar una cita guardada pone su texto literal y su referencia;
   exportar a Word y PDF con las citas como notas al pie.
6. Equipos: cuentas, despacho, miembros con rol, expedientes compartidos y registro de actividad.
7. Paleta de órdenes (Cmd/Ctrl+K); atajos (Intro envía, Mayús+Intro salto, «/» enfoca el compositor, Esc cierra); modo
   claro, oscuro y del sistema sin parpadeo; móvil; accesibilidad.

**Diferencias (aquí va el esfuerzo de diseño):**

1. **Cotejo.** Junto a cada frase, sus folios: el texto literal del bloque citado, la norma, la versión aplicada
   (`version.fechaVigencia`, y qué norma fijó ese texto, `version.idNorma`) y la fecha de la respuesta (`refDate`), con
   enlace a la norma en el BOE. El momento memorable: la **regla de vigencia**, una línea de tiempo por artículo con sus
   versiones de `source_blocks.versions`, la aplicada marcada; al pulsar otra versión, un diff contra la aplicada.
2. **Estado en palabras, solo con lo que trae la API:** frase `ok` → «Cita literal comprobada»; frase `removed` → se
   lista aparte, plegada, como «Frase retirada» con el motivo en lenguaje llano (p. ej. `cita_no_literal` → «la cita no
   coincide con el texto del BOE»). No muestres estados que la API no da (derogada, otra versión en la fecha de los
   hechos…).
3. **Abstención útil:** el `message`, lo que buscó (`tried`) y las normas candidatas, con botones para reformular o abrir
   una candidata en el visor.
4. **Expediente completo** (para el núcleo futuro): índice, cronología, partes, cuantías y plazos con documento y página
   de origen; mesa de contradicciones lado a lado; dictamen con conclusión, premisas numeradas con su fuente y el aviso
   permanente «La IA puede equivocarse: coteje siempre las fuentes antes de usarlo». Define el contrato tipado
   `POST /api/expedientes/:id/analisis`; mientras el núcleo no lo sirva, todo queda tras `WEB_ANALISIS_EXPEDIENTE=0` y
   no aparece en ningún menú ni página.
5. **Comprobador de escritos**: igual, contrato definido y `WEB_COMPROBADOR=0`.
6. **Gasto por mensaje**: el flujo no trae coste; prepara el sitio tras `WEB_GASTO=0`.
7. **«Cómo verificamos»**: el método en lenguaje llano y sus límites (solo legislación consolidada estatal del BOE; sin
   jurisprudencia; el texto consolidado es informativo). Cifras solo desde `web/content/metricas.json`, que publicará el
   núcleo; si no existe, la página no muestra ninguna.

**Textos públicos:** describe el método, no prometas resultados. Nada de «siempre», «cada», porcentajes, multas,
circulares, precios de competidores, testimonios, logos ni «próximamente». Muestra siempre los `notices` del flujo tal
cual y la atribución «Fuente: Agencia Estatal Boletín Oficial del Estado» con la fecha de actualización de la copia
(`source_docs.copy_updated_at`). Aviso legal, privacidad y condiciones: borradores marcados «pendiente de revisión del
propietario». Planes en `web/config/planes.ts`, página de precios tras `WEB_PRECIOS=0`.

### 4. Cuentas y seguridad

- Migraciones SQL numeradas en `web/migraciones/` y `pnpm -C web db:migrar` idempotente, solo sobre `WEB_DATABASE_URL`.
- Correo y contraseña con scrypt o argon2 de una librería mantenida; sesión en cookie `HttpOnly`, `Secure`,
  `SameSite=Strict`; el rol nunca llega del cliente; todo acceso a un expediente pasa por una sola función de permisos.
- **El proxy del chat** (`web/app/api/chat/route.ts` → `CHAT_API_URL`) exige sesión y una cuota diaria por cuenta
  (`WEB_CUOTA_DIARIA`, por defecto 20), y reenvía el SSE sin tocarlo. El núcleo no tiene autenticación y cada pregunta
  gasta dinero real: el navegador nunca lo llama directamente.
- Documentos en un almacén de ficheros (`WEB_ALMACEN_DIR`, fuera del repositorio), con nombre por sha256 y metadatos en
  Postgres; tope de tamaño configurable; texto de PDF con una librería libre (p. ej. pdf.js).
- `Cache-Control: private, no-store` en datos de cuenta; CSP con nonce; Markdown seguro; zod en cada entrada.
- `web/.env.example` con los nombres de todas las variables, sin valores.

### 5. Diseño

Tema: el expediente judicial español (papel de juzgado, legajo, foliado, cotejo), no una plantilla SaaS.

- **Tokens con nombre; ningún color literal fuera de ellos:** `papel` #EEF1EE (fondo frío) · `tinta` #1C2733 · `grafito`
  #5B6670 · `cotejo` #2E6B52 (solo cita comprobada) · `lacre` #9C2A36 (solo frase retirada, contradicción, error) ·
  `carpetilla` #C9A44C (solo pestañas y marcas de expediente). Modo oscuro con los mismos nombres. El color comunica
  estado; nunca decora.
- **Tipografía:** Literata para texto legal y respuestas (interlineado 1,6); Atkinson Hyperlegible para la interfaz.
  Líneas de lectura de menos de 75 caracteres. Sin mayúsculas en etiquetas ni una palabra resaltada en cada titular.
- **Workspace en tres zonas:** carril de expedientes como pestañas de carpetilla; centro, conversación o documento;
  derecha, panel de **folios** (F1, F2…, como el foliado de un expediente) con el texto literal y la regla de vigencia.

  ```
  ┌──────────┬───────────────────────────────┬─────────────────────┐
  │ Exped.   │  Pregunta / respuesta         │  F1  LAU art. 9     │
  │ ▸ Asunto │  … frase comprobada [F1] …    │  «texto literal…»   │
  │ ▸ Asunto │  … frase comprobada [F2] …    │  ├──●────┼────┤     │
  │          │                               │  vigente 2026-10-08 │
  │          │  [compositor]                 │  F2 …               │
  └──────────┴───────────────────────────────┴─────────────────────┘
  ```
- **Movimiento:** uno solo orquestado, la llegada de los folios al panel; el resto, solo en respuesta a una acción, y
  respeta `prefers-reduced-motion`.
- **Textos:** del punto de vista del abogado, voz activa; botones que dicen lo que hacen («Guardar en el expediente»);
  errores que dicen qué pasó y cómo seguir; pantallas vacías que invitan a actuar.
- Mínimos: responsive hasta móvil, foco visible, contraste AA, `aria-live` en el progreso.

### 6. Orden de trabajo, calidad y pruebas

Trabaja por tramos; cada uno funciona, tiene tests y queda comiteado antes del siguiente. Un tramo sin terminar queda
tras una bandera apagada.

1. Tokens, tipografías, armazón del workspace y tema.
2. Chat con folios, estados y abstención (sobre las respuestas grabadas, servidas por un servidor de prueba en tus tests).
3. Buscador y visor de normas con la regla de vigencia y el diff (sobre la copia real, solo lectura).
4. Cuentas, despacho y expedientes; proxy con sesión y cuota.
5. Documentos y visor de PDF.
6. Redacción con plantillas y exportación a Word y PDF.

En cada tramo: el test primero, en rojo; tests de lo que ve el usuario, no de la implementación. A 0 y pegadas en la
entrega: `pnpm -C web typecheck`, `pnpm -C web lint` (complejidad máxima 10 por función, sin `any`), y por la cola
`pnpm -C web test`, `pnpm -C web build` y Playwright (recorrido: pregunta → respuesta con folios → abstención → guardar
en un expediente → subir un PDF → exportar a Word, con el chat servido desde las respuestas grabadas). Más un test que
falle con un color o una tipografía literal fuera de los tokens y un test de accesibilidad (axe) en las pantallas
principales. Revisa tu diseño con capturas antes de darlo por terminado.

### 7. Entrega

- `web/README.md`: arranque, variables, arquitectura, contratos pendientes del núcleo y banderas.
- `web/ENTREGA.md`: qué funciona de punta a punta, qué queda tras bandera y por qué, las órdenes con su salida y las
  decisiones tomadas. No pares a preguntar: decide de forma conservadora y explícalo ahí.
- No integres en `main` ni hagas push: Claude audita la rama `codex/web-workspace`, hace el recorrido con el núcleo real
  y la integra.
