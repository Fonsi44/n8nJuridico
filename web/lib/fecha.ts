const formato = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" });
export function fecha(iso: string) {
  return formato.format(new Date(iso + "T00:00:00Z"));
}
export function enlaceBOE(id: string) {
  return "https://www.boe.es/buscar/act.php?id=" + encodeURIComponent(id);
}
