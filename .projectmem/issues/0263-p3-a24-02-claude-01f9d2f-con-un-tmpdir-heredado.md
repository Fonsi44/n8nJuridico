# #0263 P3 A24-02 (Claude, 01f9d2f): con un TMPDIR heredado largo, la ruta de eco.sock pasa de 104 bytes y la regresión falla con listen EINVAL antes del control. Comprobar la longitud en bytes y usar una ruta corta dentro del área autorizada.

- 2026-12-16T11:48:54Z `issue`: P3 A24-02 (Claude, 01f9d2f): con un TMPDIR heredado largo, la ruta de eco.sock pasa de 104 bytes y la regresión falla con listen EINVAL antes del control. Comprobar la longitud en bytes y usar una ruta corta dentro del área autorizada. [herramientas/lib/ctx-aislado.test.mjs:164]
- 2026-12-16T12:25:18Z `fix`: Arreglado: directorioSocket elige el primer directorio (os.tmpdir(), /tmp, fixture) donde la ruta del socket cabe en 103 bytes; con TMPDIR de 123 bytes pasa de 4/5 (EINVAL) a 5/5.
