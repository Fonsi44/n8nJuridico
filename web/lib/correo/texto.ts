import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { DocumentoInvalido } from "../documentos/repositorio";

const omitir = new Set([
  "head",
  "script",
  "style",
  "noscript",
  "template",
  "title",
  "svg",
  "form",
  "object",
  "iframe",
  "video",
  "audio",
  "canvas",
  "math",
]);
const separar = new Set([
  "p",
  "div",
  "section",
  "li",
  "tr",
  "blockquote",
  "pre",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "article",
  "address",
  "hr",
  "br",
]);
type Nodo = DefaultTreeAdapterTypes.ChildNode;
function ignorar(n: DefaultTreeAdapterTypes.Element) {
  return (
    omitir.has(n.tagName) ||
    n.attrs.some((a) => a.name === "hidden" || (a.name === "aria-hidden" && a.value === "true"))
  );
}
function leerElemento(n: DefaultTreeAdapterTypes.Element, cola: (Nodo | string)[], resultado: string[]) {
  if (separar.has(n.tagName)) {
    resultado.push("\n");
    cola.push("\n");
  }
  if (n.tagName === "td" || n.tagName === "th") cola.push("\t");
  for (let i = n.childNodes.length - 1; i >= 0; i--) cola.push(n.childNodes[i]);
}
// Árbol sin navegador, red ni interpretación de enlaces. Nunca se reenvían
// atributos, estilos o imágenes, solo se recupera el texto del cuerpo.
export function extraerTexto(html: string) {
  if (html.length > 1024 * 1024 || (html.match(/</g)?.length ?? 0) > 20_000)
    throw new DocumentoInvalido("El cuerpo HTML del correo supera el límite.", 413);
  const raiz = parseFragment(html, { scriptingEnabled: false });
  const cola: (Nodo | string)[] = [...raiz.childNodes].reverse();
  const resultado: string[] = [];
  while (cola.length) {
    const n = cola.pop()!;
    if (typeof n === "string") {
      resultado.push(n);
      continue;
    }
    if ("value" in n) {
      resultado.push(n.value.replace(/\s+/g, " "));
      continue;
    }
    if (!("tagName" in n) || ignorar(n)) continue;
    leerElemento(n, cola, resultado);
  }
  return resultado
    .join("")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean)
    .join("\n");
}
