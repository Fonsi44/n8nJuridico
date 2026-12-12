import { fecha } from "../lib/fecha";
export function Fuente({ sello }: { sello: string | null }) {
  return (
    <p className="fuente ayuda">
      Fuente: Agencia Estatal Boletín Oficial del Estado
      <br />
      {sello ? (
        <>
          Copia actualizada el <time dateTime={sello}>{fecha(sello)}</time>
        </>
      ) : (
        "Fecha de la copia no disponible"
      )}
    </p>
  );
}
