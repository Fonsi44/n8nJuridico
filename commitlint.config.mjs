// NUEVO-PORQUE: D27. Formato del asunto «<TARJETA|tipo>(ámbito): resumen» con commitlint, no con una regla propia.
const TARJETA = /^[A-Z]\d{2}-[A-Z0-9-]+: \S/;   // T01-… (tareas del plan), H01-… (herramientas)

const config = {
  extends: ['@commitlint/config-conventional'],
  // Un asunto de tarjeta bien formado (T01-ESQUELETO: …) no pasa por las reglas de tipos.
  ignores: [(mensaje) => TARJETA.test(mensaje)],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'docs', 'chore', 'test', 'refactor', 'perf', 'build', 'ci', 'style', 'revert']],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-case': [0],
    'header-max-length': [2, 'always', 120],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};

export default config;
