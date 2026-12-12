"use client";
import { useEffect, useRef, useState } from "react";
import type {
  PDFDocumentProxy,
  PDFDocumentLoadingTask,
  PDFPageProxy,
  RenderTask,
  TextLayer,
} from "pdfjs-dist";

type Carga = { pdf: PDFDocumentProxy; modulo: typeof import("pdfjs-dist") };
type Pagina = { numero: number; escala: number; modoTexto: boolean; alLeer: (texto: string) => void };
type Lector = Pagina & { url: string };

function usePdf(url: string) {
  const [carga, cargar] = useState<Carga>();
  const [error, fallo] = useState(false);
  useEffect(() => {
    let tarea: PDFDocumentLoadingTask | undefined;
    const abortar = new AbortController();
    const { signal } = abortar;
    async function iniciar() {
      const [modulo, respuesta] = await Promise.all([
        import("pdfjs-dist"),
        fetch(url, { signal, cache: "no-store" }),
      ]);
      if (!respuesta.ok) throw Error();
      const datos = await respuesta.arrayBuffer();
      if (signal.aborted) return;
      modulo.GlobalWorkerOptions.workerSrc = "/api/visor/pdf.worker.mjs";
      tarea = modulo.getDocument({
        data: datos,
        stopAtErrors: true,
        useWorkerFetch: false,
        useWasm: false,
        verbosity: 0,
        maxImageSize: 25_000_000,
        canvasMaxAreaInBytes: 64 * 1024 * 1024,
      });
      const pdf = await tarea.promise;
      if (!signal.aborted) cargar({ pdf, modulo });
    }
    iniciar().catch(() => {
      if (!signal.aborted) fallo(true);
    });
    return () => {
      abortar.abort();
      void tarea?.destroy().catch(() => undefined);
    };
  }, [url]);
  return { carga, error };
}

type Dibujo = { pagina: PDFPageProxy; modulo: Carga["modulo"]; caja: HTMLDivElement; ancho: number };
function dibujar({ pagina, modulo, caja, ancho }: Dibujo) {
  const base = pagina.getViewport({ scale: 1 });
  const escala = Math.min(ancho / base.width, 4500 / base.height, 4500 / base.width);
  const vista = pagina.getViewport({ scale: escala });
  const factor = Math.min(
    devicePixelRatio || 1,
    2,
    Math.sqrt(12_000_000 / (vista.width * vista.height)),
  );
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.floor(vista.width * factor);
  lienzo.height = Math.floor(vista.height * factor);
  lienzo.setAttribute("aria-hidden", "true");
  const capa = document.createElement("div");
  capa.className = "capa-pdf";
  capa.setAttribute("role", "region");
  capa.setAttribute("aria-label", "Texto seleccionable del PDF");
  caja.style.width = vista.width + "px";
  caja.style.height = vista.height + "px";
  caja.style.setProperty("--total-scale-factor", String(vista.scale * vista.userUnit));
  caja.replaceChildren(lienzo, capa);
  const render = pagina.render({
    canvas: lienzo,
    viewport: vista,
    transform: [factor, 0, 0, factor, 0, 0],
    annotationMode: modulo.AnnotationMode.DISABLE,
  });
  const texto = new modulo.TextLayer({
    textContentSource: pagina.streamTextContent(),
    container: capa,
    viewport: vista,
  });
  return { render, texto };
}
type Pintura = { render: RenderTask; texto: TextLayer };
function cancelar(activa?: Pintura) {
  activa?.render.cancel();
  activa?.texto.cancel();
}

function Hoja({ carga, numero, escala, alLeer, modoTexto }: Pagina & { carga: Carga }) {
  const hoja = useRef<HTMLDivElement>(null);
  const [texto, cambiar] = useState<string>();
  const [error, fallo] = useState(false);
  useEffect(() => {
    const caja = hoja.current;
    const marco = caja?.parentElement;
    if (!caja || !marco) return;
    let activa: Pintura | undefined;
    let ultima = 0;
    let pendiente = 0;
    let anchoPrevio = 0;
    const ajustar = (ancho: number) => {
      if (ancho < 1 || ancho === anchoPrevio) return;
      anchoPrevio = ancho;
      const turno = ++ultima;
      cancelar(activa);
      async function mostrar(destino: HTMLDivElement) {
        const pagina = await carga.pdf.getPage(numero);
        if (ultima !== turno) return;
        activa = dibujar({ pagina, modulo: carga.modulo, caja: destino, ancho: (ancho * escala) / 100 });
        await Promise.all([activa.render.promise, activa.texto.render()]);
        if (ultima !== turno) return;
        const plano = activa.texto.textContentItemsStr.join(" ").replace(/\s+/gu, " ").trim();
        cambiar(plano);
        alLeer(plano);
      }
      mostrar(caja).catch(() => {
        if (ultima === turno) fallo(true);
      });
    };
    const observador = new ResizeObserver(([entrada]) => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => ajustar(Math.floor(entrada.contentRect.width)));
    });
    observador.observe(marco);
    return () => {
      ultima++;
      cancelar(activa);
      cancelAnimationFrame(pendiente);
      observador.disconnect();
    };
  }, [carga, numero, escala, alLeer]);
  if (error)
    return (
      <p className="error" role="alert">
        No se pudo dibujar la página. Descargue el original para revisarla.
      </p>
    );
  return (
    <>
      {texto === undefined && <p role="status">Abriendo la página…</p>}
      {texto === "" && (
        <p role="status">
          Esta página no contiene texto seleccionable. Puede consultar la imagen original.
        </p>
      )}
      <div ref={hoja} className="pagina-pdf" hidden={modoTexto} />
      {modoTexto && (
        <div className="texto-legal texto-pdf" tabIndex={0} role="region" aria-label="Lectura en texto">
          {texto}
        </div>
      )}
    </>
  );
}
export function PaginaPdf({ url, ...resto }: Lector) {
  const { carga, error } = usePdf(url);
  if (error)
    return (
      <p role="alert" className="error">
        No se pudo abrir el PDF. Revise el acceso al expediente y vuelva a intentarlo.
      </p>
    );
  if (!carga) return <p role="status">Abriendo el PDF…</p>;
  return <Hoja key={resto.numero} carga={carga} {...resto} />;
}
