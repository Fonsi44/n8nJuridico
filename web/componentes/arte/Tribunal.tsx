// Grabado vectorial original. La trama y la tinta salen de los mismos tokens que el texto.
const tinta = "currentColor";
const papel = "var(--papel)";
const rayado = "url(#trazo)";
const oscuro = "url(#sombra-tinta)";

function repetir(cantidad: number, dibujar: (i: number) => React.ReactNode) {
  return Array.from({ length: cantidad }, (_, i) => dibujar(i));
}

function Columna() {
  return (
    <g id="pilar" fill={papel}>
      <path d="M-23 160H23V167H-23Z M-21 168H21V172H-21Z" strokeWidth="1.7" />
      <path d="M-18 172H18V185L13 189H-13L-18 185Z" fill={rayado} />
      <path
        d="M-15 175q4 5 0 8c-5 5-11-3-6-8s15 3 19 3M15 175q-4 5 0 8c5 5 11-3 6-8s-15 3-19 3"
        fill={papel}
        strokeWidth="2"
      />
      <path d="M-14 186H14V192H-14Z" />
      <path d="M-12 193H12L16 302H-16Z" strokeWidth="2" />
      <path d="M5 193H12L16 302H6Z" fill={oscuro} />
      {repetir(7, (i) => (
        <path
          key={i}
          d={"M" + (i - 3) * 3.1 + " 195 L" + (i - 3) * 4.15 + " 300"}
          strokeWidth={i % 2 ? 0.8 : 1.55}
        />
      ))}
      <path d="M-15 198H15M-16 201H16M-17 297H17M-17 301H17" strokeWidth=".8" />
      <path d="M-17 302H17V307H-17Z M-20 308H20V312H-20Z M-22 313H22V321H-22Z" strokeWidth="1.7" />
      <path d="M2 314H21V320H8Z" fill={rayado} />
    </g>
  );
}

function Ala() {
  return (
    <g id="lateral" fill={papel}>
      <path d="M71 318V181L179 160V329Z" fill={rayado} />
      <path d="M73 198L171 183V239L73 247Z M73 251L171 244V306L73 301Z" />
      {repetir(9, (i) => (
        <path key={i} d={"M74 " + (202 + i * 11) + "l96 " + (-14 + i * 2)} strokeWidth=".64" />
      ))}
      {repetir(3, (i) => (
        <g key={i} transform={"translate(" + (90 + i * 31) + " " + (0 - i * 4) + ")"}>
          <path d="M-9 240v-22a9 9 0 0 1 18 0v22z" fill={tinta} />
          <path d="M-7 239v-20a7 7 0 0 1 14 0v20M0 212v27m-8-16H6" fill="none" stroke={papel} />
          <path d="M-12 242h24m-23 3h22" strokeWidth="2" />
          <path d="M-9 296v-29h18v29z" fill={oscuro} />
          <path d="M-11 265h22m-24 34h25" strokeWidth="2" />
        </g>
      ))}
      <path d="M65 182L183 157V165L65 188Z M68 190L176 169V178L68 197Z" strokeWidth="2" />
      <path d="M74 306L176 311V327H71Z" fill={oscuro} />
      <path d="M82 176v-15l8-2v15m19-5v-15l9-2v15m16-3v-16l9-2v16m17-4v-16l8-2v16M80 159l92-20M80 155l92-20" />
    </g>
  );
}

function Balanza() {
  return (
    <g id="justicia" fill="none" strokeWidth="2" strokeLinecap="round">
      <path d="M0 -22v45m-10 1h20m-16-3H6M-32-10q4-6 15-2T0-12q5 4 16 0t16 2" />
      <circle cy="-11" r="3" fill={papel} />
      <path d="M-31-9l-11 19h22zM31-9l-11 19h22z" strokeWidth="1.3" />
      <path d="M-43 10q12 16 24 0zM19 10q12 16 24 0z" fill={tinta} />
    </g>
  );
}

function Portico() {
  return (
    <g>
      <use href="#lateral" />
      <use href="#lateral" transform="translate(720 0) scale(-1 1)" />
      <path d="M167 146H553V324H167Z" fill={oscuro} strokeWidth="3" />
      {repetir(5, (i) => (
        <g key={i} transform={"translate(" + (227 + i * 66.5) + " 0)"}>
          <path d="M-20 298v-62a20 20 0 0 1 40 0v62z" fill={tinta} stroke={papel} />
          <path
            d="M-16 298v-61a16 16 0 0 1 32 0v61M0 222v76m-16-53h32m-32-5h32"
            fill="none"
            stroke={papel}
            strokeWidth=".8"
          />
          <path d="M-18 301H18M-22 306H22M-23 310H23" stroke={papel} />
        </g>
      ))}
      {repetir(6, (i) => (
        <use key={i} href="#pilar" x={194 + i * 66.4} />
      ))}
      <path d="M154 128H566V160H154Z" fill={papel} strokeWidth="2" />
      <path d="M154 152H566V159H154Z" fill={rayado} />
      {repetir(31, (i) => (
        <path key={i} d={"M" + (162 + i * 13) + " 139h6v9h-6z"} fill={i % 2 ? tinta : rayado} />
      ))}
      <path d="M144 124L360 34L576 124V136H144Z" fill={papel} strokeWidth="3" />
      <path
        d="M158 124L360 42L562 124ZM191 119L360 54L529 119Z"
        fill={oscuro}
        fillRule="evenodd"
        strokeWidth="2"
      />
      <path d="M197 117L360 57L523 117Z" fill={rayado} stroke="none" />
      <path d="M144 129H576" strokeWidth="2" />
      <circle cx="360" cy="91" r="28" fill={papel} strokeWidth="2" />
      <circle cx="360" cy="91" r="24" fill={papel} />
      <use href="#justicia" transform="translate(360 91) scale(.5)" />
      <path d="M151 321H569L600 371H120Z" fill={papel} strokeWidth="2.5" />
      {repetir(7, (i) => (
        <path
          key={i}
          d={
            "M" + (148 - 4 * i) + " " + (324 + i * 7) + "h" + (424 + 8 * i) + "v3H" + (148 - 4 * i) + "Z"
          }
          fill={i % 2 ? oscuro : tinta}
        />
      ))}
    </g>
  );
}

function Pagina() {
  return (
    <g id="pagina" fill={papel}>
      <path
        d="M359 434Q302 390 20 388L10 434Q164 435 322 476Q336 496 360 491Z"
        fill={tinta}
        strokeWidth="3"
      />
      <path d="M358 431Q307 388 33 379L24 425Q233 431 330 469L358 487Z" fill={papel} strokeWidth="2" />
      {repetir(12, (i) => (
        <path
          key={i}
          d={
            "M" +
            (28 + i * 0.5) +
            " " +
            (423 - 3 * i) +
            " Q238 " +
            (427 - 3 * i) +
            " 333 " +
            (466 - 3.1 * i) +
            "Q349 " +
            (473 - 3 * i) +
            " 357 " +
            (484 - 4 * i)
          }
          fill="none"
          strokeWidth={i % 3 === 0 ? 1.8 : 0.65}
        />
      ))}
      <path d="M360 440Q268 388 20 387L103 313Q293 310 360 355Z" strokeWidth="2.4" />
      <path d="M358 435Q297 381 35 379L109 319Q278 311 358 352Z" />
      <path d="M360 441Q319 378 59 374L114 320Q278 310 360 355Z" strokeWidth="1.8" />
      <path d="M359 433Q332 376 103 358L117 339Q298 328 359 365Z" fill={rayado} />
      {repetir(8, (i) => (
        <path
          key={i}
          d={
            "M" +
            (71 + i * 4) +
            " " +
            (372 - i * 2.7) +
            " Q317 " +
            (375 - i * 3.1) +
            " " +
            (354 - i * 0.55) +
            " " +
            (426 - i * 4.4)
          }
          fill="none"
          strokeWidth=".9"
        />
      ))}
      <path d="M324 471Q278 421 84 407M338 473Q219 420 38 416" fill="none" strokeWidth="1.6" />
      <path d="M15 429Q225 440 318 473" fill="none" stroke={papel} />
    </g>
  );
}

function Fondo() {
  return (
    <g fill="none" strokeWidth=".85">
      <circle cx="360" cy="232" r="216" strokeDasharray="2 4" />
      <circle cx="360" cy="232" r="204" />
      <circle cx="360" cy="232" r="197" strokeWidth=".5" />
      {repetir(93, (i) => (
        <path
          key={i}
          d={"M360 59v-" + (i % 4 ? 18 : 24)}
          transform={"rotate(" + (i - 46) * 2.8 + " 360 232)"}
          strokeWidth={i % 4 ? 0.75 : 1.5}
        />
      ))}
      <path d="M9 273h79m-66-7h57m-32-7h42M13 230q11-17 26-11q0-30 30-22q17-42 45-12m-90 44h65m-58 6h56m-36-16h43M624 195q12-25 34-12q21-29 40 2h-18m-74 13h99m-88 6h65m-54 9h43m-51 26h76m-65 7h65m-58 7h24M66 109q12-9 19 1q8-11 19-9M614 127q7-10 15-6q4-7 12-6M644 91q12-10 18-3q9-12 22-9" />
      <path d="M24 448Q70 508 362 505Q673 501 695 443Z" fill={rayado} opacity=".35" stroke="none" />
    </g>
  );
}

export function Tribunal() {
  return (
    <svg
      className="grabado"
      viewBox="0 0 720 525"
      width="720"
      height="525"
      fill="none"
      stroke={tinta}
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="trazo" patternUnits="userSpaceOnUse" width="5" height="5">
          <path d="M-1 1L1-1M0 5L5 0M4 6L6 4" strokeWidth=".85" />
        </pattern>
        <pattern id="sombra-tinta" patternUnits="userSpaceOnUse" width="4" height="4">
          <path d="M0 0H4M0 2H4M0 4H4M0 0L4 4" strokeWidth="1.2" />
        </pattern>
        <Columna />
        <Ala />
        <Balanza />
        <Pagina />
      </defs>
      <Fondo />
      <use href="#pagina" />
      <use href="#pagina" transform="translate(720 0) scale(-1 1)" />
      <g className="templo">
        <Portico />
      </g>
    </svg>
  );
}
