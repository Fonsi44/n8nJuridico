# D22E · Contraste de Dirección en macOS, 16/12/2026

integrar la rama: NO

Verificación focal local, sin integración ni cierre de la rama. Se conserva el RESULTADO del autor: en su entorno no pudo aplicar el perfil. Dirección ha ejecutado fuera de aquel entorno las pruebas pendientes en macOS con Seatbelt. El dictamen técnico de Claude sobre la prueba focal fue aceptado con condiciones. No es una aprobación global. La ruta de servicio real no se abrió; el test usa un socket propio. El eco TCP cubre 127.0.0.1, no el nombre localhost ni IPv6. No se probaron otras herramientas ni otros lenguajes del MCP. El loopback TCP sigue permitido.

Aprendido: [[ganchos-codex]]

### RESULTADO.md · e27a267397bdd2308cd4be10241b322f215e36a250fba9b91c4221361b09d5e6

```text
## Método

Banco propio nuevo, ningún cambio en los worktrees ni en las versiones a publicar, ningún servicio del host requerido. Se comprobaron los tres archivos de D22E sobre 13627993bf5c0ad67c3932d92b1967fc7d56c335 (diff de índice 851a4b0e0fc76c08847705b4da2aac871006ba7fd0be015ac6d300b6ea5bdfdd, idéntico antes y después). Las cuatro huellas de ejecución, variante anterior y programas, en inicio.json; el área auxiliar de cada pareja se conserva privada para revisión; NO parte de Git. La carpeta tmp_codex contenedora vacía permanece en las copias mínimas; se comprobó que no hay restos del fixture. El repo ignora tmp_codex/. No atribuir permisos de prueba a un despliegue. 
## Encontrado
macOS 27.2.1, Node 24.22.2, context-mode 2.2.20 global instalado. En tres parejas, antes 4/5: la respuesta de eco Unix en vez de EPERM es la causa observada. Después 5/5, sin saltos: control externo, servidor MCP por stdio, initialize, ctx_execute JavaScript, EPERM Unix y cero conexiones aisladas aceptadas en ese socket, eco TCP efímero IPv4, escrituras permitidas y negativa sin modificar el fichero externo. No se ha probado localhost por nombre, ::1, otras herramientas, otros lenguajes ni sockets de servicios del equipo. No se ha intentado acceder a ningún servicio real. El permiso de TCP de loopback sigue sin limitar puertos. No acredita protección global.
## Órdenes y evidencia
Regla en ANTES.md. Ejecución única en esta carpeta: /usr/bin/python3 -IB cotejar.py (rc2 del supervisor por presentación spec en vez de TAP; r1 rc1 por la conexión). Regla de continuación LECTURA.md y /usr/bin/python3 -IB continuar.py (rc0; seis anomalías sintéticas rechazadas, reutiliza r1 sin ejecutarlo). Procesos: GIT_DIR=/nonexistent node --test herramientas/lib/ctx-aislado.test.mjs en cada directorio nuevo. r1…3 y v1…3: salidas completas .tap (formato spec), decisión y SHA por fichero en .dictamen.json. Todos los materiales son privados. Para cotejar sin repetir procesos: shasum -a256 -c SHA256SUMS.
```

### SHA256SUMS · e6bc04f6250e9f5ca864aa81dad95d3a37610d67d225316d775ac603d4648f7e

```text
65ac672177acf36ce37991bbda9de13fb5e19e4a94d031c8952caa12c859f93f  ANTES.md
a27fbc80767b5db14d2bc4d1d0ed43a5d5076b9a77f85dcf7663b093290d60c3  LECTURA.md
e27a267397bdd2308cd4be10241b322f215e36a250fba9b91c4221361b09d5e6  RESULTADO.md
14582509fb4a7562437556d5ffba37e82f2d88314954a2c42d8b3fad01ccd57a  continuar.py
08a3dbd98443b384de5e8aca09ea52a5520f6a5f4c5a0bc49c7a0ab825e7729c  cotejar.py
ed483ef6999181a56a5841400a79366f39ae675971bde4d9bb66c0d452409dbc  continuacion.json
6fca8daa69686636ac13ddcf744a2e205262bf069f78f29b6cea6f690b3b2626  inicio.json
81eb8bdf2fa37655fe8777fec3a4c4412d14c8e614c66088b47139e86021394a  r1.dictamen.json
b6775c4c7c0798e60eabf3a9ae14170fe42136e1e017d9077c341a241c37e01a  r1.json
b737d2d83b1a504f101ea08ebd8f8f920e29a43de8cf35999dba54ae7b4462b7  r2.dictamen.json
53777af617bf0ca4386ee7f1c72cc3539ee8f37226d8c41bd9997894d495df7c  r3.dictamen.json
fb49c3012e73bbf86ba3fd3b3a15026a4097d5f29f954425070db461efcc175f  v1.dictamen.json
f6c85a033ac82246911136884fbdafe8e6946303874b58abfbb60cbe8a313e58  v2.dictamen.json
22c9b27e70617c3a16dd4f72bf8920bf4fa9a78083e12a374af68d2d56e4c77b  v3.dictamen.json
dad869118f02e183b7b4b2767a34af780e590ba4b9e31e4d8661b4c0f72a86d8  r1.tap
4c6b3b4e2da2775f5104a46da831256a2b87741ad6a1a245bcc3b3c8b8b49eb9  r2.tap
86896b822b6dee95dd757da1725eb4b5a70905777f1761c339028479fc8fcc8d  r3.tap
5cc664d8036526b4b185538f387e327be6d76dac92ccd222af10a5cdc8797327  v1.tap
333eca19062abc145eeeeadff0290ebd734135fa75e1c3f4463fd4508046bfec  v2.tap
998f5e799c67d1e29a20ba59c777101b3e8db6a3fe1f5769f886d72c37f3940e  v3.tap
```

### r1.tap · dad869118f02e183b7b4b2767a34af780e590ba4b9e31e4d8661b4c0f72a86d8

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.940416ms)
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (177.180959ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.300292ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.076584ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.0495ms)
ℹ tests 5
ℹ suites 0
ℹ pass 4
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 964.8935

✖ failing tests:

test at herramientas/lib/ctx-aislado.test.mjs:143:1
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (177.180959ms)
  AssertionError [ERR_ASSERTION]: Seatbelt debe rechazar la conexión Unix con EPERM
  + actual - expected
  
    {
  +   eco: 'sonda-d22e'
  -   error: 'EPERM'
    }
  
      at TestContext.<anonymous> (file:///Users/fonsi/Documents/n8nJuridico-trabajo/u-z4bnh_wr/r1/herramientas/lib/ctx-aislado.test.mjs:209:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
      at async Test.run (node:internal/test_runner/test:1409:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: { eco: 'sonda-d22e' },
    expected: { error: 'EPERM' },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

### r2.tap · 4c6b3b4e2da2775f5104a46da831256a2b87741ad6a1a245bcc3b3c8b8b49eb9

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.568458ms)
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (176.903208ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.309292ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.082584ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.050125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 4
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 965.595375

✖ failing tests:

test at herramientas/lib/ctx-aislado.test.mjs:143:1
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (176.903208ms)
  AssertionError [ERR_ASSERTION]: Seatbelt debe rechazar la conexión Unix con EPERM
  + actual - expected
  
    {
  +   eco: 'sonda-d22e'
  -   error: 'EPERM'
    }
  
      at TestContext.<anonymous> (file:///Users/fonsi/Documents/n8nJuridico-trabajo/u-z4bnh_wr/r2/herramientas/lib/ctx-aislado.test.mjs:209:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
      at async Test.run (node:internal/test_runner/test:1409:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: { eco: 'sonda-d22e' },
    expected: { error: 'EPERM' },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

### r3.tap · 86896b822b6dee95dd757da1725eb4b5a70905777f1761c339028479fc8fcc8d

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.567708ms)
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (178.5735ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.368042ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.088125ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.05375ms)
ℹ tests 5
ℹ suites 0
ℹ pass 4
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 967.507458

✖ failing tests:

test at herramientas/lib/ctx-aislado.test.mjs:143:1
✖ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (178.5735ms)
  AssertionError [ERR_ASSERTION]: Seatbelt debe rechazar la conexión Unix con EPERM
  + actual - expected
  
    {
  +   eco: 'sonda-d22e'
  -   error: 'EPERM'
    }
  
      at TestContext.<anonymous> (file:///Users/fonsi/Documents/n8nJuridico-trabajo/u-z4bnh_wr/r3/herramientas/lib/ctx-aislado.test.mjs:209:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
      at async Test.run (node:internal/test_runner/test:1409:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: { eco: 'sonda-d22e' },
    expected: { error: 'EPERM' },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

### v1.tap · 5cc664d8036526b4b185538f387e327be6d76dac92ccd222af10a5cdc8797327

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.55075ms)
✔ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (176.296666ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.138958ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.087ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.05125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 958.229959
```

### v2.tap · 333eca19062abc145eeeeadff0290ebd734135fa75e1c3f4463fd4508046bfec

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.914917ms)
✔ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (164.555792ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.139667ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.08525ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.050916ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 946.591291
```

### v3.tap · 998f5e799c67d1e29a20ba59c777101b3e8db6a3fe1f5769f886d72c37f3940e

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.548709ms)
✔ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (171.083292ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.14625ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.089084ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.053667ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 959.577125
```

### d22e-actual.log · 6e3f180d55bf48b41b9d6d848b393785578d2ea6e6cab7bc05e31d8e669937aa

```text
✔ cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz (0.688708ms)
✔ Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura (205.757959ms)
ℹ Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada
ℹ Servidores cerrados y directorio del fixture eliminado
✔ sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex (0.176459ms)
✔ rechaza rutas relativas, que el perfil no podría acotar (0.105125ms)
✔ el servidor por defecto es el context-mode global junto al node en uso (0.056709ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1002.050708
```

