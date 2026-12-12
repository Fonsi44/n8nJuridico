import Link from "next/link";
export function Marca() {
  return (
    <Link className="marca" href="/" aria-label="Cotejo, inicio">
      <svg
        viewBox="0 0 36 36"
        width="32"
        height="32"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 7v22c6-1 10 0 15 3 5-3 9-4 15-3V7l-4 .4M18 32V9C14 6 10 5 7 5v20c4 0 8 1 11 4 3-3 7-4 11-4V5c-3 0-7 1-11 4" />
        <path d="M21 13l5-2m-5 7 5-2m-5 7 5-2" />
      </svg>
      Cotejo
    </Link>
  );
}
