// NUEVO-PORQUE: D21. Reglas puras de la salud de context-mode; la CLI que reúne los datos es ../salud.mjs.

const menor = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0);
  return false;
};

/** Avisos para la sesión. `checks` es la lista del doctor (null si no respondió); `npm`, null sin red. */
export function avisosContextMode({ checks, plugin, cli, npm }) {
  if (!checks) return ["context-mode: el doctor no responde (¿instalado?)"];
  // «copy» compara con instalaciones de plugin de otros proyectos; la versión se mira aparte.
  const avisos = checks.filter((c) => !c.ok && c.name !== "copy").map((c) => `context-mode: falla «${c.name}»: ${c.detail ?? ""}`.trim());
  if (npm && plugin && menor(plugin, npm)) {
    avisos.push(`context-mode: plugin ${plugin} < ${npm}; claude plugin marketplace update context-mode && claude plugin update context-mode@context-mode`);
  }
  if (npm && cli && menor(cli, npm)) avisos.push(`context-mode: CLI ${cli} < ${npm}; npm install -g context-mode@${npm}`);
  return avisos;
}
