import { textoComite } from "../../../../lib/metodo/confianza";

export function GET(): Response {
  return new Response(textoComite(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cotejo-confianza.txt"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
