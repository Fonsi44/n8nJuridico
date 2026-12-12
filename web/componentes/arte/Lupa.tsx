// Segunda lámina de la misma serie, incluida en la explicación del método.
export function Lupa() {
  return (
    <svg
      viewBox="0 0 300 225"
      width="300"
      height="225"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="lineas-tinta" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0M-1 1L1-1M3 5L5 3" />
        </pattern>
      </defs>
      <g transform="rotate(-8 140 112)">
        <path d="M35 32H192V201H35ZM40 26H198V196H40Z" fill="url(#lineas-tinta)" strokeWidth="2" />
        <path d="M44 21H204V190H44Z" fill="var(--papel)" strokeWidth="2" />
        <path d="M57 33H191V179H57ZM64 40H184V172H64Z" strokeWidth=".8" />
        <path d="M99 55h49M76 68h95M76 70h95" strokeWidth="2" />
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            d={"M76 " + (82 + 7 * i) + "h" + (i % 4 === 3 ? 54 : 97)}
            strokeWidth={i % 4 ? 1 : 1.55}
          />
        ))}
      </g>
      <g transform="translate(165 105) rotate(-8)">
        <path d="M42 35l75 79q5 14-10 14L33 43z" fill="var(--papel)" strokeWidth="3" />
        <path
          d="M49 52l65 67-8 7-64-70M43 57l14-13m-11 17 14-13"
          fill="url(#lineas-tinta)"
          strokeWidth="2"
        />
        <circle r="60" fill="var(--papel)" strokeWidth="3" />
        <circle r="55" fill="url(#lineas-tinta)" />
        <circle r="50" fill="var(--papel)" strokeWidth="2" />
        <path d="M-39-15q5-18 25-24M-35-13q5-13 12-15" strokeWidth="2" />
        <path
          d="M-20 1q-2-15 10-19v6q-5 3-5 10h10v15h-15zM4 1q-2-15 10-19v6Q9-9 9-2h10v15H4z"
          fill="currentColor"
        />
        <path d="M-30 24H30m-55 5h50" strokeWidth="2" />
      </g>
    </svg>
  );
}
