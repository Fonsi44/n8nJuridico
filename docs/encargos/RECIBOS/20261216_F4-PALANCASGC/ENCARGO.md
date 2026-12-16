# F4-PALANCASGC · Rechazar respuestas malformadas antes de acreditar el plan

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden y en cada terminal exporta COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true. Si faltan dependencias usa solo pnpm install --offline --frozen-lockfile con almacén local compatible y bajo timeout de 280 s. Sin caché suficiente, registra el bloqueo. No cambies verificaciones ni permisos.

## Antecedentes

Sobre 571f2789. #0270 P3 de docs/encargos/RECIBOS/20261216_F4-PALANCASGB/REVISION.md:12. Plan 5 (docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:156-162), primero el orden de artículos. H consume el resumen y no puede recuperar el texto original. Aplica la regla de #0238 solo a la captura de G. Sin activar palancas, medir ni gastar.

## Lo que hay que hacer

1. En eval/plan-congelado.ts:109-113, tras vigente() y antes de guardar raw, exige cadena primitiva y UTF-16 bien formado en cada respuesta del control. Usa la comprobación nativa compatible con el proyecto o el cotejo exacto de ida y vuelta por UTF-8. Conserva los bytes originales, sin normalización, recorte, sustitución ni interpretación de escapes JSON.
2. Un sustituto sin pareja invalida el intento por la vía existente de fallar(). Sin reintento posterior, reproducción, guardado de traza de ese caso ni huella acreditada para él. Conserva el error genérico, la liberación de crudas y el cotejo directo. Mantén SHA-256 de los bytes UTF-8 de cada respuesta válida, incluso si el contenido requiere reintentar el plan.

## Comprobación previa

En 571f2789 obtuve una sola huella SHA-256 para D800, D801, DC00 y U+FFFD con update(raw). Esta sonda sintética del transporte dio rc 1 con llamadas 2,2,2,2,2. Debe dar rc 0 con 1,1,1,2,2. Sin conectores, el cierre de la sonda no acredita éxito. Comprueba el cierre válido con entorno() en la focal.

```sh
node --import tsx --input-type=module <<'JS'
import {crearPlanesReplica} from './eval/plan-congelado.ts'
const k={huellaBateria:'f'.repeat(64),replica:1,posicion:2,intento:1,id:'caso',modelo:'claude-haiku-5-5',etapa:'busqueda',fecha:'2026-01-02'}
const q={question:'prueba',history:[]}
for(const raw of ['\ud800','\ud801','\udc00','\ud800\udc00','\ufffd']){
 const contar=async()=>1
 const s=crearPlanesReplica([{clave:k,...q}],{control:contar,articulo:contar})
 let n=0
 const deps={llm:{complete:async()=>{n++;return raw}},today:()=>k.fecha,maxEvidence:2,failedRatioThreshold:0.3,verificador:true,connectors:[]}
 try{await s.brazo({},deps,'control',k,async()=>{})(q,()=>{})}catch{}
 console.log(n,s.cerrar().incidencias)
 if(n!==(raw.isWellFormed()?2:1))process.exitCode=1
}
JS
```

## Archivos que puedes tocar

- `eval/plan-congelado.ts`
- `tests/eval/plan-congelado.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Primero en rojo con entorno(). Inserta un alto o bajo aislado al inicio, en medio o al final de texto con centinela, dos altos, dos bajos y orden invertido. Prueba en la primera llamada y tras un primer texto bien formado que requiera reintento. Comprueba el número de llamadas hasta el fallo, guardar sin llamadas, error genérico y cierre inválido sin par del caso ni texto privado. Intentar continuar no reactiva el proveedor.

Controles con el par D800 DC00 y U+FFFD literal en un plan válido y en texto que requiera reintento seguido de valida. Ejecuta ambos brazos y compara ordinales, huellas exactas con sha y cierre válido. Conserva las pruebas anteriores.

Usa siempre la cola compartida, también al reintentar. Conserva permisos y variables de la cola.
Sin descargas (#0061). Si falta una dependencia local, registra el bloqueo.

Máximo cinco minutos por orden con espera incluida. Sin configuraciones locales de entorno, servicio externo, datos, credenciales o proveedor real. Solo dependencias ficticias en la prueba de G.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/plan-congelado.test.ts tests/eval/par-articulo.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/plan-congelado.ts
git diff --check
git diff --cached --check
```

Guarda RESULTADO parcial antes de mutar. Si no cabe, repite por tramos completos de la fuente final con la misma orden y sufijo :INICIO-FIN. Coteja el inventario completo por posición inicial y final, operador, reemplazo y multiplicidad, incluidos multilínea. No cuentes agotados como muertos.

## Aceptación

Sonda y focal verdes, verificación verde y mutación ≥ 85 % por fuente. Documenta órdenes, rc, tiempos, recuentos, omisiones y límites en RESULTADO sin textos privados.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
