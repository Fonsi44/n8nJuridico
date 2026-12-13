import Link from "next/link";

// Dos cortes de folio que dejan una C en el pliegue interior.
export function Signo({ tamano = 32 }: { tamano?: number }) {
  return (
    <svg viewBox="0 0 36 36" width={tamano} height={tamano} aria-hidden="true" fill="currentColor">
      <path d="M32 2H15C7.27 2 1 8.27 1 16v4c0 7.73 6.27 14 14 14h17v-6H16a10 10 0 0 1 0-20h16z" />
      <path d="M35 11H17a7 7 0 0 0 0 14h18v-5H17a2 2 0 1 1 0-4h18z" />
    </svg>
  );
}
export function Marca() {
  return (
    <Link className="marca" href="/" aria-label="Cotejo, inicio" translate="no">
      <Signo />
      Cotejo
    </Link>
  );
}
