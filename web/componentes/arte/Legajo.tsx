import { useId } from "react";

const tinta = "currentColor";
const papel = "var(--papel)";
const hoja = "var(--hoja)";

function Folios({ trama }: { trama: string }) {
  return (
    <g strokeWidth="1.6" fill={hoja}>
      <path
        d="M22 44H33L37 29Q38 25 43 25H103Q107 25 110 29L120 42H258Q263 42 264 48L276 169H39Z"
        fill={papel}
      />
      <path d="M33 44L37 29Q38 25 43 25H103Q107 25 110 29L120 43Z" fill="var(--carpetilla)" />
      <path d="M41 39L43 31H102L110 39M25 47H260" fill="none" strokeWidth=".8" />
      <path d="M27 48H261L274 164H42Z" fill={trama} stroke="none" />
      <path d="M46 51L239 23L269 132L60 169Z" />
      <path d="M37 47L250 31L269 159L52 166Z" />
      <path d="M41 42L253 40L269 155L56 163Z" />
      <path d="M47 36L247 49L262 158L57 153Z" />
      <g transform="matrix(1 .065 .098 1 47 36)" fill="none">
        <path d="M7 6H193V91H7ZM10 9H190V88H10Z" strokeWidth=".8" />
        <path d="M25 18H87M25 22H72" strokeWidth="2" />
        <path d="M23 29H147M26 35H145M23 40H113M23 46H142M23 51H108" />
        <path d="M83 29H89M41 35H47M95 40H100M58 46H67" stroke={hoja} strokeWidth="2" />
        <g transform="translate(168 27)">
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M-1.6-12L0-15L1.6-12" transform={`rotate(${i * 22.5})`} strokeWidth="1" />
          ))}
          <circle r="12" fill={trama} />
          <circle r="9" fill={hoja} strokeWidth="1" />
          <path d="M0-6L2-2L6 0L2 2L0 6L-2 2L-6 0L-2-2Z" fill={tinta} strokeWidth=".8" />
        </g>
      </g>
    </g>
  );
}

function Cordel() {
  return (
    <g fill="none" strokeWidth="1.4" transform="translate(82 131)">
      <circle cx="-16" r="6" fill={hoja} />
      <circle cx="16" r="6" fill={hoja} />
      <circle cx="-16" r="3" fill={tinta} />
      <circle cx="16" r="3" fill={tinta} />
      <path d="M-16 0Q-1-3 16 0M-16 2Q-1 0 16 2" />
      <path
        d="M1 0C-10-25-30-14-18-8Q-12-5-1-1C5-27 30-22 18-11Q13-6 1 0Q21 16 32 9M-2 0Q-5 15-22 19"
        strokeWidth="2.5"
      />
      <path d="M-21 19L-25 19M-21 19L-24 22M32 9L35 6M32 9L36 8" strokeWidth=".85" />
      <path d="M-4-3L2-4L4 2L-2 4Z" fill={hoja} strokeWidth="2" />
    </g>
  );
}

function Cubierta({ trama }: { trama: string }) {
  return (
    <g>
      <path d="M33 157L39 183Q40 189 50 189H273Q282 189 279 178L274 146Z" fill={tinta} />
      <path d="M37 163L41 182Q42 186 51 186H272Q279 186 277 179L274 162Z" fill={hoja} />
      <path d="M45 181H273M50 184H270M269 157L274 181" strokeWidth=".9" />
      <path
        d="M18 86Q17 81 23 81H88Q95 81 99 86L104 91Q106 94 112 94H250Q256 94 257 100L274 175Q275 179 270 179H43Q39 179 38 174Z"
        fill={papel}
        strokeWidth="2.4"
      />
      <path d="M20 85L38 85L60 177H40ZM46 177L258 130L273 177Z" fill={trama} stroke="none" />
      <path d="M23 86L43 173H264M30 85H89Q93 85 96 89L101 94Q104 99 111 99H251" strokeWidth=".9" />
      <path d="M34 85L54 174M38 85L58 174M250 104L265 169" strokeWidth="1.3" />
      <path d="M54 91H85M55 94H80M63 168H119M69 165H104M236 105H245L247 114" strokeWidth=".8" />
      <path d="M90-177L256-150L272-177Z" fill={trama} stroke="none" transform="scale(1 -1)" />
      <Cordel />
    </g>
  );
}

function Pluma({ trama }: { trama: string }) {
  return (
    <g transform="translate(142 204) rotate(-33)" strokeWidth="1.8">
      <path d="M-4 4L37-9L197-5Q217-4 214 11Q211 21 193 21H36Z" fill={trama} stroke="none" />
      <path d="M0 0Q14-5 26-15L47-9V9L26 15Q14 5 0 0Z" fill={hoja} />
      <path d="M9 2L27 10L42 6V10L26 15Z" fill={trama} strokeWidth=".85" />
      <path d="M0 0H25M18-5L27-11L39-7M19 6L27 10L40 6" fill="none" strokeWidth="1.1" />
      <circle cx="25" r="2.4" fill={tinta} />
      <path d="M30 0L35-3L40 0L35 3Z" fill={papel} strokeWidth="1" />
      <path d="M43-10Q57-7 78-12L198-12Q221-11 221 0Q221 11 198 12H78Q57 7 43 10Z" fill={tinta} />
      <g stroke={hoja} fill="none">
        <path d="M48-6Q62-4 77-8H197Q212-8 216-3" strokeWidth="2.4" />
        <path d="M51-3Q63-2 77-5H190M52 6Q66 5 81 9H201Q212 8 215 5" strokeWidth=".9" />
        <path d="M94 3H199M101 6H189" strokeWidth=".7" />
      </g>
      <path
        d="M42-11H47V11H42ZM77-12H81V12H77ZM84-12H87V12H84ZM145-13H152V13H145ZM199-12H203V12H199Z"
        fill={hoja}
      />
      <path d="M148-11V10M201-10V10" strokeWidth=".8" />
      <path d="M196-13Q199-19 192-19L158-16Q154-15 157-12L162-11L190-14L191-10H196Z" fill={hoja} />
    </g>
  );
}

export function Legajo() {
  const id = useId();
  const trama = `url(#${id})`;
  return (
    <svg
      viewBox="0 0 360 220"
      width="360"
      height="220"
      aria-hidden="true"
      fill="none"
      stroke={tinta}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1-1M0 4L4 0M3 5L5 3" strokeWidth=".9" />
        </pattern>
      </defs>
      <path d="M18 192L196 151L337 176L121 208L46 206Z" fill={trama} stroke="none" opacity=".55" />
      <path
        d="M9 192H107M16 196H149M28 201H115M56 206H130M235 190H315M259 185H338M294 180H349"
        strokeWidth=".8"
      />
      <g transform="rotate(-8 156 112)">
        <Folios trama={trama} />
        <Cubierta trama={trama} />
      </g>
      <Pluma trama={trama} />
    </svg>
  );
}
