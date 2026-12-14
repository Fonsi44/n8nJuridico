# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F4-PGVECTOR · Preparar una imagen de ensayo sin alterar el Postgres del proyecto

Complejidad: media (configuración de Compose y prueba de aislamiento)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Entrega de infraestructura de F4-PALANCAS pedida por coordinación el 14/12. Lee el Plan 5 en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-147`, `docs/empresa/plan-de-empresa.md:613` y D2, D3, D7, D12 y D22 de `docs/DECISIONES.md`. D12 en `0c8baa1` limita el dominio global de OpenAI a la futura medición con preguntas públicas de desarrollo y exige dominio configurable y residencia europea antes de G. Este encargo no hace consultas ni llama a ninguna API.
- `pjm search "pgvector"` devuelve evt_8d97509ff2624e86b08c. `pjm precheck docker-compose.yml` sin avisos. `rg -i 'pgvector|halfvec|trixie' docs/`, `docs/conocimiento/paginas/dependencias-js.md:25-26`, `calidad.md:16-20`, `cola-pesados.md:16-27` y `trampas-encargos.md:7-18,39-47`. En esta máquina está la orden independiente `docker-compose`, versión observada `5.6.0`.
- `docker-compose.yml:1-19` declara `db`, `postgres:17`, puerto `5433:5432`, datos en `postgres-data:/var/lib/postgresql/data` y comprobación de salud. `herramientas/lib/postgres.mjs:7-15,31-46,80-87` usa el mismo servicio en las verificaciones locales. `herramientas/lib/postgres.test.mjs:24` fija esa orden. GitHub suministra su propio Postgres 17 (`.github/workflows/verificar.yml:19-22`). Mantén todos estos contratos.
- El coordinador verificó con Firecrawl local las [etiquetas de Docker Hub](https://hub.docker.com/r/pgvector/pgvector/tags?name=1.0.0-pg17-trixie) y la [ficha de la imagen para arm64](https://hub.docker.com/layers/pgvector/pgvector/1.0.0-pg17-trixie/images/sha256-2594b17e7968e52a205d0a733836d10046cc217128a36a78e66ac38584cc1f32). Cotejé ambas capturas HTTP 200 del principal en `tmp_codex/salidas/coord-relevo/precios-f4/pgtag.txt:63-74` y `hub17.txt:35-54`. La etiqueta de PG 17 sobre trixie tiene variantes linux/amd64 y linux/arm64. El digest completo del bloque inferior es el del índice multiplataforma. Las huellas de las variantes empiezan por `daa6fb8da642` y `2594b17e7968`. No fijes una arquitectura ni uses la huella de una variante en lugar de la del índice.
- El coordinador confirma esta pieza de carril 0 como F4-PGVECTOR. PENDIENTE DEL COORDINADOR: disponibilidad de la imagen verificada y futuro ensayo aislado de arranque, versión de extensión y soporte de `halfvec(3072)`. Se entrega exclusivamente la declaración del servicio auxiliar y su prueba reproducible sin contactar con el motor Docker. No hay migración, cambio del servicio local ni carga de vectores.

## Lo que hay que hacer

1. Desde la raíz asignada ejecuta las dos sondas de configuración antes de editar. Registra ambos rojos. Comprueba los bytes de partida de `docker-compose.yml` con `shasum -a 256 docker-compose.yml`. En `0c8baa1` son `93be240813f1ffb2d95c9b6f403fd690b880bd7e08f3f54b45f8303a9517e008`. Si la base efectiva difiere, contrasta el motivo con el recibo y deja el desfase para refrescar. No reconstruyas el servicio principal ni rebajes la prueba.
2. En la única separación `\nvolumes:` de nivel raíz inserta, como hermano de `db` y con una línea vacía antes y después, solo este bloque. Conserva la imagen, puertos, variables, comprobación de salud y datos de `db` y todo el resto del fichero byte a byte.

```yaml
  db-pgvector:
    profiles: ["pgvector"]
    image: pgvector/pgvector:1.0.0-pg17-trixie@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061
    pull_policy: never
    network_mode: none
    command: ["postgres", "-c", "listen_addresses="]
    volumes:
      - type: tmpfs
        target: /var/lib/postgresql/data
```

3. La ejecución ordinaria queda sin servicio auxiliar. Incluso con el perfil, este queda sin acceso de red, sin escucha TCP de Postgres y sin datos compartidos. El único destino de datos de PG 17 en el servicio nuevo es temporal. No añadas `depends_on`, puertos, variables, credenciales, autenticación permisiva, montajes del anfitrión, recursos persistentes, scripts, cambios en el punto de entrada, descargas implícitas ni reservas del volumen actual. `pull_policy: never` requiere provisionar la imagen por separado. La futura inicialización debe recibir su credencial efímera propia de coordinación. La configuración sola no inicia ni autentica una instancia.
4. No ejecutes `up`, `run`, `exec`, `pull`, `build`, `down` ni operaciones sobre contenedores, servicios, volúmenes o la base local. Solo `version` y `config` de Compose, sin resolver imágenes ni imprimir la configuración interpolada. No abras ficheros locales de secretos. No cambies herramientas, pruebas del verificador, .env, flujos de CI, extensiones o parámetros del índice.

## Comprobación previa

Repetí en `0c8baa1` desde la raíz con un entorno aislado. `.env.example` es el fichero de ejemplo usado por `herramientas/lib/postgres.mjs:8`. Solo se imprimen nombres de servicios, imagen pública y resultados booleanos.

```sh
env -i PATH="$PATH" node --input-type=module <<'JS'
import {spawnSync} from "node:child_process"
import {isDeepStrictEqual as igual} from "node:util"
const config=(...perfil)=>{
 const r=spawnSync("docker-compose",["-p","mesa-pgvector","--env-file",".env.example","-f","docker-compose.yml",...perfil,"config","--format","json"],{encoding:"utf8"})
 if(r.status!==0)throw Error("Fallo de config: "+(r.error?.code??r.status))
 return JSON.parse(r.stdout)
}
const a=config(),b=config("--profile","pgvector")
const db=a.services.db,x=b.services["db-pgvector"]
const intacto=igual(db,b.services.db)&&igual(a.volumes,b.volumes)
const imagen="pgvector/pgvector:1.0.0-pg17-trixie@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061"
const pg=!!x&&x.image===imagen&&x.network_mode==="none"&&x.pull_policy==="never"
console.log({defecto:Object.keys(a.services),ensayo:Object.keys(b.services),base:db.image,intacto,pg})
if(!intacto||!pg||a.services["db-pgvector"]||db.image!=="postgres:17")process.exitCode=1
JS
```

Rc 1. `defecto` y `ensayo` eran ambos `['db']`, `base: 'postgres:17'`, `intacto: true` y `pg: false`. Sin editar el repositorio pasé además el bloque propuesto por entrada estándar a la segunda sonda. Sobre esa muestra sintética dio rc 0. No se descargó ni ejecutó una imagen.

## Archivos que puedes tocar

`docker-compose.yml`, `tmp_codex/RESULTADO.md`.

## Tests

- Antes y después, ejecuta `docker-compose version --short`, la sonda previa y esta comprobación diferencial. Sobre el árbol sin cambios observé rc 1 con `falta servicio o frontera`. Se reconstruye la entrada previa eliminando solo la adición y se comprueba su huella. Compara los modelos completos de Compose en memoria, también sin el perfil. No guardes su JSON ni lo vuelques al fallar.

```sh
env -i PATH="$PATH" node --input-type=module <<'JS'
import {readFileSync} from "node:fs"
import {createHash} from "node:crypto"
import {spawnSync} from "node:child_process"
import {isDeepStrictEqual as igual} from "node:util"
const chk=(ok,m)=>{if(!ok)throw Error(m)}
const t=readFileSync("docker-compose.yml","utf8")
const i=t.indexOf("  db-pgvector:\n"), j=t.indexOf("\nvolumes:",i)
chk(i>=0&&j>i,"falta servicio o frontera")
const previo=t.slice(0,i)+t.slice(j+1)
chk(createHash("sha256").update(previo).digest("hex")==="93be240813f1ffb2d95c9b6f403fd690b880bd7e08f3f54b45f8303a9517e008","base alterada")
const conf=(input,...args)=>{
 const r=spawnSync("docker-compose",["-p","mesa-pgvector","--env-file",".env.example","-f","-",...args,"config","--format","json"],{encoding:"utf8",input})
 chk(r.status===0,"config")
 return JSON.parse(r.stdout)
}
const a=conf(previo), b=conf(t), c=conf(t,"--profile","pgvector")
chk(igual(a,b)&&igual(Object.keys(b.services),["db"]),"configuración ordinaria")
const x=c.services["db-pgvector"]
delete c.services["db-pgvector"]
chk(igual(a,c),"cambio colateral")
const pg={
 profiles:["pgvector"],
 image:"pgvector/pgvector:1.0.0-pg17-trixie@sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061",
 network_mode:"none",pull_policy:"never",
 command:["postgres","-c","listen_addresses="],
 volumes:[{type:"tmpfs",target:"/var/lib/postgresql/data"}]
}
if(x?.entrypoint===null)delete x.entrypoint
chk(igual(pg,x),"perfil de ensayo distinto")
console.log("base intacta, perfil aislado")
JS
```

- Comprueba la sensibilidad de la segunda sonda sobre copias en memoria del texto final, una alteración por ejecución. En el bloque añadido sustituye `network_mode: none` por `network_mode: bridge`, quita `profiles`, suprime `@sha256:…`, sustituye `never` por `always`, cambia el montaje por `type: volume` con `source: postgres-data` o añade `ports: ["5556:5432"]`. Séptimo control, sustituye en memoria `postgres:17` por `postgres:16` en `db`. Con `-f -` y solo `config` no se crea ninguno de estos recursos. En mi muestra se rechazaron las siete alteraciones, rc 1 cada una. Distingue la detección de un cambio de base, una diferencia en el servicio ordinario y un perfil distinto del esperado. No aceptes errores de sintaxis o de ejecución como prueba de detección.
- Para reproducir la estimación del margen en el Mac, ejecuta por separado la orden siguiente. La cuenta usa las 528.210 huellas y 3.072 dimensiones de `docs/empresa/plan-de-empresa.md:613`. `halfvec` y `vector` emplean respectivamente dos y cuatro bytes por componente. Se conserva libre el 15 % de memoria total (`herramientas/pesado.mjs:39-42,85-94`). Si no hay lectura disponible, deja pendiente la holgura.

```sh
env -i PATH="$PATH" LC_ALL=C node --input-type=module <<'JS'
import {execFileSync} from "node:child_process"
import {totalmem} from "node:os"
const ram=totalmem(),n=528210,d=3072
const texto=execFileSync("memory_pressure",[],{encoding:"utf8",timeout:2000})
const m=texto.match(/System-wide memory free percentage:\s*(\d+)%/i)
const pct=m?Number(m[1]):null
console.log({ram,reserva:Math.ceil(.15*ram),pct,holgura:pct===null?null:Math.floor((pct-15)*ram/100),half:n*d*2,float:n*d*4})
JS
```

- Al comprobarlo observé 25.769.803.776 bytes de RAM total, 32 % libre según `memory_pressure` y 4.380.866.641 bytes de holgura teórica tras la reserva. Son 3.245.322.240 bytes de componentes a media precisión o 6.490.644.480 a precisión completa. Varía la presión de memoria. El cálculo excluye tuplas, cabeceras, índice, grafo, recursos de la máquina virtual y procesos concurrentes. No acredita capacidad efectiva ni autoriza a cargar el conjunto en `tmpfs`. Deja las mediciones de carga y precisión para otra entrega.
- Ninguna orden puede superar cinco minutos. Termina con `git diff --check -- docker-compose.yml` y comprueba el alcance. Este cambio de configuración no toca fuentes de `stryker.config.json:12-16`. No declares una puntuación de mutación sobre YAML ni ejecutes Stryker global. El envoltorio de `pnpm verificar` puede ejecutar `up` sobre `db` (`herramientas/lib/postgres.mjs:43,80-87`). PENDIENTE DEL COORDINADOR: verificación de integración del proyecto en el entorno que corresponda conservando el servicio actual. No cambies controles ni simules CI.

## Dudas para el coordinador

Propongo el perfil explícito `pgvector` y el servicio efímero `db-pgvector` para validar en otro paso la compatibilidad técnica con el índice. El alcance confirmado es solo configuración. El posterior ensayo de extensión e índice necesita un entorno propio, imagen disponible por su huella, credencial de arranque independiente y presupuesto de memoria comprobado.

## Aceptación

- Las dos sondas pasan sobre el archivo real, servicio ordinario `db` intacto y como única adición `db-pgvector` tras el perfil. La prueba diferencial confirma los bytes de base, topología y configuración completa, las siete modificaciones aisladas fallan por la causa prevista. Sin descarga ni actividad de servicios o de bases.
- En RESULTADO deja órdenes, rc, versión de Compose, huellas, resumen sin secretos, estimación de memoria y límites. Distingue lo comprobado por el intérprete de Compose del arranque, la extensión y el rendimiento todavía pendientes.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
