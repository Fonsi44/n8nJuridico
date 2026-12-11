// NUEVO-PORQUE: coloca los avisos del pipeline al pie de ambos resultados.

export function Notices({ notices }: { notices: string[] }) {
  return (
    <footer className="notices">
      {notices.map((notice, index) => <p key={index}>{notice}</p>)}
    </footer>
  );
}
