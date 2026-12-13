import { fromBufferPromise } from "yauzl";

export async function leerWord(datos: Buffer) {
  const zip = await fromBufferPromise(datos, { strictFileNames: true });
  const archivos = new Map<string, string>();
  try {
    for await (const entrada of zip.eachEntry()) {
      if (!/^word\/(?:document|footnotes|footer\d+)\.xml$/u.test(entrada.fileName)) continue;
      const flujo = await zip.openReadStreamPromise(entrada);
      const partes: Buffer[] = [];
      for await (const parte of flujo) partes.push(Buffer.from(parte));
      archivos.set(entrada.fileName, Buffer.concat(partes).toString("utf8"));
    }
  } finally {
    zip.close();
  }
  return {
    cuerpo: archivos.get("word/document.xml")!,
    notas: archivos.get("word/footnotes.xml")!,
    pie: archivos.get("word/footer1.xml")!,
  };
}

type Caja = { texto: string; x: number; y: number; derecha: number };
export async function leerPdf(datos: Buffer) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const tarea = getDocument({
    data: Uint8Array.from(datos),
    verbosity: 0,
    stopAtErrors: true,
    useSystemFonts: false,
  });
  const paginas: Caja[][] = [];
  try {
    const doc = await tarea.promise;
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i);
      const texto = await p.getTextContent();
      paginas.push(
        texto.items.flatMap((el) => {
          if (!("str" in el) || !el.str.trim()) return [];
          const x = Number(el.transform[4]);
          return [{ texto: el.str, x, y: Number(el.transform[5]), derecha: x + el.width }];
        }),
      );
      p.cleanup();
    }
    return paginas;
  } finally {
    await tarea.destroy();
  }
}
