# G-MFA-RECUPERACIONB

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables al encargo.
- `superpowers:test-driven-development` para reproducir el rojo de invitaciones antes de cambiar una línea del ayudante y volver a ejecutar las cuatro suites focales.
- `superpowers:systematic-debugging` para localizar la cuarta propiedad en la respuesta de alta, seguir su propagación y separar el segundo fallo del primero. También para resolver la ausencia de dependencias locales.
- `superpowers:verification-before-completion` para verificar el conjunto de pruebas, los tres informes de Stryker y los archivos modificados.
- Las guías del repositorio reservan al coordinador el lanzamiento y la integración. Codex cierra mediante este recibo.

## Bloqueado

Ninguna comprobación del encargo quedó bloqueada. Playwright se limitó al descubrimiento solicitado. La comprobación de `completarAlta` en navegador corresponde al coordinador.

## Cambiado

- `web/migraciones/025_e_mfa_recuperacion.sql` crea la tabla de huellas únicas con borrado en cascada.
- `web/lib/cuenta/recuperacion.ts` genera y consume códigos, comprueba los permisos y registra el restablecimiento.
- `web/lib/cuenta/mfa.ts` valida la recuperación y comparte bloqueo, límite y cierre de retos con TOTP.
- `web/app/api/cuenta/mfa/restablecer/route.ts` exige sesión, origen y cuerpo estricto antes de abrir la transacción.
- `web/pruebas/cuenta-recuperacion.test.ts` cubre persistencia, rutas, concurrencia, rechazos y rollback.
- `web/pruebas/cuenta-mfa.test.ts` distingue el contador del factor inscrito y comprueba la primera alta.
- `web/pruebas/cuenta-acceso.test.ts` separa códigos e identidad y comprueba la limpieza.
- `web/recorridos/utiles.ts` limita el retorno del alta a id y correo.
- `web/pruebas/cuenta-invitaciones.test.ts` devuelve solo id y correo desde crear, manteniendo intactas las aserciones.
- `tmp_codex/RESULTADO.md` registra las tandas, salidas y decisiones.

## Encontrado

- Worktree f65313d. P1-INVITACION-RECORRIDOS presente (7b2e7c0). Los ocho archivos del recibo aplicaron sin índice. La confirmación de sesión sigue dentro de la transacción del núcleo y la cookie se publica después del commit.
- Rojo de reparación con el diff aplicado. Invitaciones falló en la línea 129 al comparar cuatro propiedades contra tres. El alta añadía codigosRecuperacion. También falló la línea 157 en el esquema compartido tras interrumpirse el primer caso. La distinción entre contador y factor ya era parte de G-MFA. El parche reanudado añade su prueba de regresión y las de recuperación. No se repitió el rojo anterior de esas pruebas. El rojo de esta tanda corresponde al ayudante de invitaciones.
- El autorrestablecimiento está prohibido incluso para el titular y devuelve 403 «No puede restablecer su propio segundo factor.». Miembro inexistente o ajeno produce el mismo 404 «Revise la lista de miembros del despacho.». Para otra membresía, incluso como titular, el 403 neutro «No se puede restablecer desde aquí. Contacte con soporte.» evita identificar otro despacho hasta G-MFA-MULTI.
- La dependencia local de Next faltaba al inicio (ls rc 1). En la copia principal la guía estaba en app/getting-started, no en 01-app/01-getting-started (ls rc 1). Faltaban paquetes en las cachés offline. Tras comparar paquete y lockfile se copió la instalación local del web principal, sin modificarlo. Los temporales de trabajo usan TMPDIR="$PWD/tmp_codex".
- Verde focal con GIT_DIR=/nonexistent. Pasaron 53 pruebas en cuatro archivos al limitar el retorno. No hubo que modificar las aserciones de invitaciones ni la implementación recibida.
- Informes Stryker por fuente. En recuperación sobrevivieron tres condiciones en las líneas 63 y 71. En MFA sobrevivieron dos literales en 52 y 58, quedó un literal sin cobertura en 56 y se agotó el tiempo en 63, 89 y 92. Los errores excluidos fueron de compilación de mutantes. Los tres archivos superan 85 % incluso contando solo eliminados.
- La actividad se inserta en la transacción que revoca el factor, los retos y las sesiones. La FK elimina los códigos. Dos peticiones sin estado nuevo devuelven 200 y dejan una única anotación. Para el caso permitido se usó un miembro sintético con una sola membresía, sin quitar titularidades de producto.
- `pjm search 'MFA'` confirmó la integración del núcleo y la incidencia #0057 del recibo anterior. Se aplicó la instrucción de reparación de ejecutar tres mutaciones individuales en primer plano por la cola, sustituyendo la orden agrupada de la lista general.

### Comprobaciones

| Comprobación | Resultado observado | rc |
|---|---|---:|
| Invitaciones antes de corregir el ayudante | 2 fallidas y 3 correctas. El registro local del rojo se saneó para omitir valores sintéticos. | 1 |
| Invitaciones, acceso, MFA y recuperación tras la corrección | 53 de 53 en 4 archivos con esquemas aleatorios de PostgreSQL | 0 |
| Playwright cuenta.spec.ts --list | 9 pruebas en un archivo, solo descubrimiento | 0 |
| TypeScript y ESLint | Sin diagnósticos en ambas órdenes | 0 |
| Vitest con GIT_DIR=/nonexistent | 313 de 313 en 45 archivos | 0 |
| Vitest ordinario | 313 de 313 en 45 archivos | 0 |
| Build con env -u WEB_MFA_KEY | Compiló, generó 24 de 24 páginas y registró ambas rutas MFA como dinámicas | 0 |
| Git | diff --check limpio, índice sin cambios. La comprobación inversa del diff confirma que se preservaron sus ocho archivos. El noveno es invitaciones. | 0 |

### Mutación por archivo

| Fuente | Eliminados | Agotados | Sobreviven | Sin cobertura | Errores excluidos | Válidos | Stryker | Solo eliminados | rc |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lib/cuenta/recuperacion.ts | 62 | 0 | 3 | 0 | 13 | 65 | 95,38 % | 95,38 % | 0 |
| lib/cuenta/mfa.ts | 101 | 3 | 2 | 1 | 74 | 107 | 97,20 % | 94,39 % | 0 |
| app/api/cuenta/mfa/restablecer/route.ts | 8 | 0 | 0 | 0 | 11 | 8 | 100,00 % | 100,00 % | 0 |

La última tasa usa únicamente Killed en el numerador. Ambos porcentajes usan como denominador Killed + Timeout + Survived + NoCoverage.

## Órdenes ejecutadas


- rc 0 · `mkdir -p tmp_codex/salidas`, inicialización del recibo, `pwd` y `head -16 tmp_codex/RESULTADO.md`.
- rc 0 · `rg -n -i "MFA|n8njuridico.*(pesado|mutar|entornoPostgres)" /Users/fonsi/.codex/memories/MEMORY.md` y lectura acotada (head, rc 0).
- rc 0 · ``cat AGENTS.md docs/README.md docs/conocimiento/paginas/trampas-encargos.md`` → tmp_codex/salidas/lecturas.txt
- rc 0 · `wc -l tmp_codex/salidas/lecturas.txt`
- rc 0 · ``git status --short --branch; git rev-parse --short HEAD; ls -d web/node_modules/next/dist/docs; command -v pnpm; command -v pjm``
- rc 0 · ``cat /Users/fonsi/.codex/plugins/cache/superpowers-dev/superpowers/6.3.0/skills/{using-superpowers,test-driven-development,systematic-debugging,verification-before-completion}/SKILL.md`` → tmp_codex/salidas/skills.txt
- rc 0 · `grep -nE '^# |^## (Overview|The Iron Law|Core)' tmp_codex/salidas/skills.txt`
- rc 0 · ``head -20 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -40 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -60 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -80 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -100 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -120 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -140 tmp_codex/salidas/lecturas.txt | tail -20``
- rc 0 · ``head -146 tmp_codex/salidas/lecturas.txt | tail -6``
- rc 0 · ``ls -ld web/node_modules node_modules node_modules/next/dist/docs; ls web/AGENTS.md; ls -d /Users/fonsi/Documents/n8nJuridico/{web/,}node_modules/next/dist/docs; ls -l docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff``
- rc 0 · ``rg "^description:" .agents/skills/*/SKILL.md``
- rc 0 · ``cd /Users/fonsi/Documents/n8nJuridico && pjm brief`` → tmp_codex/salidas/pjm-brief.txt
- rc 0 · `head -4 tmp_codex/salidas/pjm-brief.txt`
- rc 0 · ``cd /Users/fonsi/Documents/n8nJuridico && pjm search 'MFA'`` → tmp_codex/salidas/pjm-search.txt
- rc 0 · `head -8 tmp_codex/salidas/pjm-search.txt`
- rc 0 · ``rg -ni 'G-MFA|recuperación' docs/superpowers/plans/2026-12-12-motor-expedientes.md``
- rc 0 · ``sed -n '80,88p;92p' docs/superpowers/plans/2026-12-12-motor-expedientes.md; sed -n '240,245p' docs/superpowers/specs/2026-12-12-motor-expedientes-design.md; sed -n '462p' docs/empresa/plan-de-empresa.md``
- rc 0 · ``rg '\| D(7|33|35) ' docs/DECISIONES.md``
- rc 0 · ``head -20 web/AGENTS.md; wc -l web/AGENTS.md``
- rc 0 · ``head -19 tmp_codex/salidas/skills.txt; sed -n '69,81p;94,99p' tmp_codex/salidas/skills.txt``
- rc 0 · ``sed -n '389,407p' tmp_codex/salidas/skills.txt``
- rc 0 · ``sed -n '672,690p' tmp_codex/salidas/skills.txt``
- rc 0 · ``rg -n 'Phase [1-4]|^### (RED|GREEN|Refactor)|The Gate Function' tmp_codex/salidas/skills.txt``
- rc 1 · ``node -v; pnpm -v; uname -s; ls -la web | grep -E 'node_modules|pnpm|lock|AGENTS|package'; ls /Users/fonsi/Documents/n8nJuridico/web/node_modules/next/dist/docs/01-app/01-getting-started | grep route``
- rc 0 · ``rg -n 'diff --git' docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff; git log -3 --oneline; git log -1 --oneline -- web/recorridos/utiles.ts``
- rc 1 · ``rg -n 'mutar|test"|build"|next"|packageManager' web/package.json; ls -d web/node_modules/next/dist/docs``
- rc 0 · ``ls -la /Users/fonsi/Documents/n8nJuridico/web/node_modules/next/dist/docs | head; find -L /Users/fonsi/Documents/n8nJuridico/web/node_modules/next/dist/docs -iname '*route*' | head -10``
- rc 0 · ``git check-ignore web/node_modules/next; head -20 web/pnpm-workspace.yaml; cat web/stryker.config.json | head -18``
- rc 0 · ``sed -n '179,192p;233,238p' tmp_codex/salidas/skills.txt``
- rc 0 · ``sed -n '431,447p' tmp_codex/salidas/skills.txt``
- rc 0 · ``sed -n '688,704p' tmp_codex/salidas/skills.txt``
- rc 1 · ``pnpm -C web install --offline --frozen-lockfile`` → tmp_codex/salidas/instalar.txt
- rc 0 · `tail -12 tmp_codex/salidas/instalar.txt`
- rc 0 · ``git status --short | head -10; ls -ld .pnpm-store web/.pnpm-store web/node_modules; cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml``
- rc 0 · ``cmp web/package.json /Users/fonsi/Documents/n8nJuridico/web/package.json``
- rc 0 · ``find -L /Users/fonsi/Documents/n8nJuridico/web/node_modules/next/dist/docs/app -name '*route*.md' | head -8``
- rc 0 · ``rg -n 'install|pnpm-store|node_modules' herramientas/codex.mjs herramientas/lib/*codex*.mjs | head -16``
- rc 0 · ``tail -18 web/stryker.config.json; ls -d /Users/fonsi/.cache/n8njuridico/* | head -5``
- rc 0 · ``sed -n '511,530p' herramientas/codex.mjs``
- rc 0 · ``du -sh .pnpm-store; ls -la .pnpm-store/v11 | head -10; ls -la /Users/fonsi/Documents/n8nJuridico/web/node_modules | head -8``
- rc 1 · ``pnpm -C web install --offline --frozen-lockfile --store-dir /Users/fonsi/Library/pnpm/store --package-import-method=copy`` → tmp_codex/salidas/instalar-copia.txt
- rc 0 · `tail -8 tmp_codex/salidas/instalar-copia.txt`
- rc 0 · ``mv .pnpm-store "$TMPDIR/almacen-pnpm-vacio"``
- rc 0 · ``test ! -e web/node_modules && cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules web/node_modules``
- rc 0 · ``cat web/node_modules/next/dist/docs/app/getting-started/route-handlers.md`` → tmp_codex/salidas/next.txt
- rc 0 · `head -19 tmp_codex/salidas/next.txt`
- rc 0 · ``rg -n 'POST|cache|Request|Response' tmp_codex/salidas/next.txt | head -15``
- rc 0 · ``git apply docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff``
- rc 0 · ``git status --short; ls web/migraciones/ | tail -4``
- rc 0 · ``cat web/lib/cuenta/recuperacion.ts`` → tmp_codex/salidas/recuperacion_ts.txt
- rc 0 · `wc -l tmp_codex/salidas/recuperacion_ts.txt`
- rc 0 · ``head -20 tmp_codex/salidas/recuperacion_ts.txt | tail -20``
- rc 0 · ``head -40 tmp_codex/salidas/recuperacion_ts.txt | tail -20``
- rc 0 · ``head -60 tmp_codex/salidas/recuperacion_ts.txt | tail -20``
- rc 0 · ``head -80 tmp_codex/salidas/recuperacion_ts.txt | tail -20``
- rc 0 · ``head -90 tmp_codex/salidas/recuperacion_ts.txt | tail -10``
- rc 0 · ``cat web/app/api/cuenta/mfa/restablecer/route.ts`` → tmp_codex/salidas/route_ts.txt
- rc 0 · `wc -l tmp_codex/salidas/route_ts.txt`
- rc 0 · ``head -20 tmp_codex/salidas/route_ts.txt | tail -20``
- rc 0 · ``head -24 tmp_codex/salidas/route_ts.txt | tail -4``
- rc 0 · ``cat web/migraciones/025_e_mfa_recuperacion.sql`` → tmp_codex/salidas/025_e_mfa_recuperacion_sql.txt
- rc 0 · `wc -l tmp_codex/salidas/025_e_mfa_recuperacion_sql.txt`
- rc 0 · ``head -6 tmp_codex/salidas/025_e_mfa_recuperacion_sql.txt | tail -6``
- rc 0 · ``cat web/lib/cuenta/mfa.ts`` → tmp_codex/salidas/mfa_ts.txt
- rc 0 · `wc -l tmp_codex/salidas/mfa_ts.txt`
- rc 0 · ``head -20 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -40 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -60 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -80 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -100 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -120 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -140 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -160 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -180 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -200 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``head -220 tmp_codex/salidas/mfa_ts.txt | tail -20``
- rc 0 · ``tail -8 tmp_codex/salidas/mfa_ts.txt``
- rc 0 · ``rg -n 'Alta|alta|cuentaActual|correo|confirmar|toEqual' web/pruebas/cuenta-invitaciones.test.ts | head -20``
- rc 0 · ``sed -n '112,139p' web/pruebas/cuenta-invitaciones.test.ts | head -20``
- rc 0 · ``rg -n '^  (it|test)|^it|^test|^describe' web/pruebas/cuenta-recuperacion.test.ts | head -20``
- rc 0 · ``head -19 web/pruebas/aislamiento.ts; ls -l herramientas/pesado.mjs``
- rc 1 · ``GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones.test.ts`` → tmp_codex/salidas/rojo-invitaciones.txt
- rc 0 · `grep -E 'Test Files| Tests |Error:|FAIL|cuenta-invitaciones.test.ts:[0-9]|expected .*equal'  tmp_codex/salidas/rojo-invitaciones.txt`
- rc 0 · ``sed -n '30,48p' web/pruebas/cuenta-invitaciones.test.ts``
- rc 0 · ``sed -n '49,68p' web/pruebas/cuenta-invitaciones.test.ts``
- rc 0 · ``rg -n 'codigosRecuperacion|return cuenta|id: cuenta' web/{recorridos/utiles.ts,pruebas/cuenta-{mfa,acceso}.test.ts} | head -15``
- rc 0 · ``python3 -c 'from pathlib import Path; import re; p=Path("tmp_codex/salidas/rojo-invitaciones.txt"); s=p.read_text(); print("Aparece la propiedad en el diff:", "codigosRecuperacion" in s); p.write_text(re.sub("[a-f0-9]{20,}", "[omitido]", s))'``
- rc 0 · ``sed -n '46,62p' web/lib/cuenta/sesion.ts; head -15 web/app/api/cuenta/mfa/route.ts``
- rc 0 · ``sed -n '29,38p;101,110p' web/lib/cuenta/despacho.ts``
- rc 0 · ``sed -n '138,153p' web/lib/cuenta/despacho.ts; sed -n '23,31p' web/lib/cuenta/identidad.ts``

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``python3 -c 'from pathlib import Path; p=Path("web/pruebas/cuenta-invitaciones.test.ts"); s=p.read_text(); assert s.count("  return cuenta;")==1; p.write_text(s.replace("  return cuenta;", "  return { id: cuenta.id, correo: cuenta.correo };"))'``
- rc 0 · ``git diff -- web/pruebas/cuenta-invitaciones.test.ts``
- rc 0 · ``GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-acceso.test.ts`` → tmp_codex/salidas/verde-cuentas.txt
- rc 0 · `grep -E 'Test Files| Tests | FAIL |Duration|✓ pruebas/' tmp_codex/salidas/verde-cuentas.txt`
- rc 0 · ``head -19 web/migraciones/024_e_mfa.sql; tail -10 web/migraciones/024_e_mfa.sql``
- rc 0 · ``sed -n '18,29p' web/stryker.config.json; head -8 web/migraciones/002_expedientes.sql``

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/recuperacion.ts'`` → tmp_codex/salidas/mutar-recuperacion.txt
- rc 0 · `tail -12 tmp_codex/salidas/mutar-recuperacion.txt`
- rc 0 · ``node -e 'const r=require("./web/reports/mutation/mutation.json"); const keys=Object.keys(r.files); console.log(keys); if(keys.length!==1||keys[0]!=="lib/cuenta/recuperacion.ts") process.exit(1);const mutants=r.files[keys[0]].mutants;const c={};for(const m of mutants)c[m.status]=(c[m.status]||0)+1;console.log(c);const d=c.Killed+(c.Timeout||0)+(c.Survived||0)+(c.NoCoverage||0);console.log(d,(c.Killed+(c.Timeout||0))*100/d,c.Killed*100/d);console.log(mutants.filter(m=>m.status==="Survived"||m.status==="NoCoverage").map(m=>m.location.start.line+"-"+m.mutatorName).join(", "));'``

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/mfa.ts'`` → tmp_codex/salidas/mutar-mfa.txt
- rc 0 · `tail -12 tmp_codex/salidas/mutar-mfa.txt`
- rc 0 · ``node -e 'const r=require("./web/reports/mutation/mutation.json"); const keys=Object.keys(r.files); console.log(keys); if(keys.length!==1||keys[0]!=="lib/cuenta/mfa.ts") process.exit(1);const mutants=r.files[keys[0]].mutants;const c={};for(const m of mutants)c[m.status]=(c[m.status]||0)+1;console.log(c);const d=c.Killed+(c.Timeout||0)+(c.Survived||0)+(c.NoCoverage||0);console.log(d,(c.Killed+(c.Timeout||0))*100/d,c.Killed*100/d);console.log(mutants.filter(m=>m.status==="Survived"||m.status==="NoCoverage").map(m=>m.location.start.line+"-"+m.mutatorName).join(", "));'``

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``node -e 'for(const m of Object.values(require("./web/reports/mutation/mutation.json").files)[0].mutants) if(["Survived","Timeout","NoCoverage"].includes(m.status))console.log(m.status,m.location.start.line,m.mutatorName)'``
- rc 0 · ``rg -n '^(export )?(test|it)|^  (test|it)|semilla_cifrada IS NULL' web/pruebas/cuenta-mfa.test.ts | tail -15``
- rc 0 · ``node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'app/api/cuenta/mfa/restablecer/route.ts'`` → tmp_codex/salidas/mutar-ruta.txt
- rc 0 · `tail -12 tmp_codex/salidas/mutar-ruta.txt`
- rc 0 · ``node -e 'const r=require("./web/reports/mutation/mutation.json"); const keys=Object.keys(r.files); console.log(keys); if(keys.length!==1||keys[0]!=="app/api/cuenta/mfa/restablecer/route.ts") process.exit(1);const mutants=r.files[keys[0]].mutants;const c={};for(const m of mutants)c[m.status]=(c[m.status]||0)+1;console.log(c);const d=c.Killed+(c.Timeout||0)+(c.Survived||0)+(c.NoCoverage||0);console.log(d,(c.Killed+(c.Timeout||0))*100/d,c.Killed*100/d);console.log(mutants.filter(m=>m.status==="Survived"||m.status==="NoCoverage").map(m=>m.location.start.line+"-"+m.mutatorName).join(", "));'``

- rc 0 · Actualización del recibo con Python (apartados y avance).

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``cat web/pruebas/cuenta-mfa.test.ts`` → tmp_codex/salidas/cuenta-mfa_test_ts.txt
- rc 0 · `wc -l tmp_codex/salidas/cuenta-mfa_test_ts.txt`
- rc 0 · ``head -581 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -20``
- rc 0 · ``head -601 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -20``
- rc 0 · ``head -621 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -20``
- rc 0 · ``head -641 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -20``
- rc 0 · ``head -661 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -20``
- rc 0 · ``head -680 tmp_codex/salidas/cuenta-mfa_test_ts.txt | tail -19``
- rc 0 · ``cat web/pruebas/cuenta-recuperacion.test.ts`` → tmp_codex/salidas/cuenta-recuperacion_test_ts.txt
- rc 0 · `wc -l tmp_codex/salidas/cuenta-recuperacion_test_ts.txt`
- rc 0 · ``head -20 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -40 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -60 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -80 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -100 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -120 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -140 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -160 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -180 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -199 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -19``
- rc 0 · ``head -219 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -239 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -259 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -279 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -299 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -319 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -339 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -359 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -379 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -399 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -419 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -439 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -459 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -479 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -499 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -519 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -539 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -20``
- rc 0 · ``head -540 tmp_codex/salidas/cuenta-recuperacion_test_ts.txt | tail -1``
- rc 0 · ``git diff -- web/pruebas/cuenta-acceso.test.ts web/recorridos/utiles.ts`` → tmp_codex/salidas/otros.txt
- rc 0 · `head -20 tmp_codex/salidas/otros.txt`
- rc 0 · ``tail -20 tmp_codex/salidas/otros.txt``
- rc 0 · ``rg -A9 'function semillaAlta' web/pruebas/cuenta-mfa.test.ts; sed -n '119,123p' web/recorridos/cuenta.spec.ts``
- rc 0 · ``pnpm -C web exec playwright test cuenta.spec.ts --list`` → tmp_codex/salidas/playwright.txt
- rc 0 · `tail -7 tmp_codex/salidas/playwright.txt`
- rc 0 · ``pnpm -C web typecheck`` → tmp_codex/salidas/typecheck.txt
- rc 0 · `tail -10 tmp_codex/salidas/typecheck.txt`
- rc 0 · ``pnpm -C web lint`` → tmp_codex/salidas/lint.txt
- rc 0 · `tail -10 tmp_codex/salidas/lint.txt`
- rc 0 · ``GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`` → tmp_codex/salidas/test-todo.txt
- rc 0 · `tail -10 tmp_codex/salidas/test-todo.txt`
- rc 0 · ``node herramientas/pesado.mjs ejecutar -- pnpm -C web test`` → tmp_codex/salidas/test-normal.txt
- rc 0 · `tail -10 tmp_codex/salidas/test-normal.txt`
- rc 0 · ``env -u WEB_MFA_KEY node herramientas/pesado.mjs ejecutar -- pnpm -C web build`` → tmp_codex/salidas/build.txt
- rc 0 · `tail -10 tmp_codex/salidas/build.txt`
- rc 0 · ``grep -E 'Compiled|Generating static pages|/api/cuenta/mfa|TypeScript|Error:' tmp_codex/salidas/build.txt | head -10``
- rc 0 · ``git diff --check``
- rc 0 · ``git status --short --untracked-files=all | head -18``
- rc 0 · ``head -20 tmp_codex/RESULTADO.md``
- rc 0 · ``sed -n '21,40p' tmp_codex/RESULTADO.md``
- rc 0 · ``wc -lc tmp_codex/RESULTADO.md; grep -n "^\- rc [^0]" tmp_codex/RESULTADO.md | cut -c1-170 | head -15; tail -10 tmp_codex/RESULTADO.md | cut -c1-160``
- rc 0 · ``git diff --stat; git diff --cached --stat; git apply --check --reverse docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff``
- rc 0 · ``rg -n 'WEB_MFA_KEY|recuperacion|codigosRecuperacion' tmp_codex/salidas/mutar-*.txt | cut -c1-155 | head -12``

- rc 0 · Actualización del recibo con Python (apartados y avance).
- rc 0 · ``git apply --check --reverse docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff``
- rc 0 · ``git diff --cached --exit-code --quiet``
- rc 0 · ``python3 -c 'from pathlib import Path; import subprocess; r=Path("tmp_codex/RESULTADO.md").read_text(); assert all(("## "+s+"\n") in r for s in ["Skills usadas","Bloqueado","Cambiado","Encontrado","Órdenes ejecutadas"]); assert r.splitlines()[-1].startswith("Siguiente paso: "); files=[s[3:] for s in subprocess.check_output(["git","status","--short","--untracked-files=all"],text=True).splitlines()]; assert len(files)==9 and all(("\x60"+f+"\x60") in r for f in files); assert all(s in r for s in ["95,38 %","94,39 %","100,00 %","313 de 313"]); assert all(line.rstrip()==line for f in files for line in Path(f).read_text().splitlines()); print("Recibo y alcance verificados. Nueve archivos web.")'``
- rc 0 · ``grep -E '^(## |Siguiente paso:|\| (lib|app)/)' tmp_codex/RESULTADO.md``

Siguiente paso: El coordinador audita los nueve archivos web, verifica completarAlta en navegador e integra si procede.
