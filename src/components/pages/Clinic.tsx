/* The arched entrance, lower brick wing and stone parapets follow the
   Endorphins exterior. The browser, the phone and the lens share this print. */
export function Clinic({ id }: { id: string }) {
  const paint = (part: string) => `url(#${id}-${part})`;
  return (
    <g id={`${id}-clinic`}>
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor="#76b6bd" />
          <stop offset=".64" stopColor="#ffdfac" />
          <stop offset="1" stopColor="#ffeac5" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2=".25" y2="1">
          <stop stopColor="#122e40" />
          <stop offset=".58" stopColor="#366172" />
          <stop offset="1" stopColor="#79a2a5" />
        </linearGradient>
        <pattern id={`${id}-stone`} width="32" height="13" patternUnits="userSpaceOnUse">
          <rect width="32" height="13" fill="#e9bc87" />
          <path fill="#f6d39e" d="M0 0H11V6H0zM18 7h14v6H18z" />
          <path stroke="#c99361" strokeWidth=".8" fill="none" d="M0 0h32M0 6.5h32M11 0v6m15-6v6M3 7v6M18 7v6" />
        </pattern>
        <pattern id={`${id}-brick`} width="18" height="8" patternUnits="userSpaceOnUse">
          <rect width="18" height="8" fill="#af6143" />
          <path stroke="#dd9061" strokeWidth=".75" d="M0 0h18M0 4h18M5 0v4m9 0v4" />
        </pattern>
        <g id={`${id}-window`}>
          <rect width="34" height="56" fill="#ffe3b6" />
          <path fill={paint('glass')} d="M2 2h30v51H2z" />
          <path fill="#b5d7ce" opacity=".28" d="M2 42 23 5h6L2 51zm8 10L32 14v24l-9 14z" />
          <path stroke="#f3ca98" strokeWidth="1.6" d="M2 15h30M17 15v38M0 54h34" />
          <path fill="#733e30" d="M0 0h34v3H3v53H0z" />
        </g>
        <g id={`${id}-entrance`}>
          <path fill="#986447" d="M-39 2Q0-23 39 2v78h-78z" />
          <path fill="#563d33" d="M-36 5Q0-18 36 5v75h-72z" />
          <path fill={paint('glass')} stroke="#ffe8bf" strokeWidth="3" d="M-31 10Q0-9 31 10v68h-62z" />
          <path fill="#142f3a" d="M-19 30h38v46h-38z" />
          <path fill="#83adae" opacity=".52" d="M-30 60-9 30h8l-29 41zM3 67l28-40v14L9 76H3z" />
          <path stroke="#fff0d6" strokeWidth="2.6" fill="none" d="M-32 26H32M-20 79V29h40v50M0 28v49m-4-26v9m8-9v9" />
          <path stroke="#e6b479" strokeWidth="2" d="M-40 80h80" />
        </g>
        <g id={`${id}-pine`}>
          <path fill="#174453" d="M0 0-7 24l4-2-9 19 5-1-10 20 6-2-11 21L0 75l22 4-12-21 7 2L7 39l5 2-9-19 4 2Z" />
          <path fill="#46766c" d="M0 0-7 24l4-2-9 19 5-1-10 20 6-2-11 21 19-14-6 1 8-15-7 4 7-15-4 1 5-15Z" />
        </g>
      </defs>

      <path fill={paint('sky')} d="M0 0h540v198H0z" />
      <circle cx="219" cy="54" r="39" fill="#fff2c9" />
      <path fill="#fff0d3" opacity=".8" d="M0 43q18-9 33-7 19-23 49-2 25-4 63 9ZM241 55q17-9 41-8 10-10 25-9 12-17 35-9 16 0 30 8l27 18ZM413 22q24-10 46-9 9-11 29-6 23-9 52 3v12Z" />
      <path fill="none" stroke="#274754" strokeWidth="1.7" strokeLinecap="round" d="M126 22q7-1 11 4 3-6 10-7m10 13q5-1 8 3 2-5 8-6m93-10q4-1 7 3 2-4 7-5" />
      <path fill="#648d78" d="m0 109 35-31 38 26 79-20 59 8 31-13 52 15 116-16 57 15 73-23v118H0Z" />
      {[24, 59, 170, 279, 469, 520].map((x, i) => (
        <use key={x} href={`#${id}-pine`} transform={`translate(${x} ${[57, 69, 72, 59, 51, 36][i]}) scale(.94 1.46)`} />
      ))}
      <path fill="#fae4bd" d="M0 161h540v37H0z" />
      <path fill="#c09a7a" d="m48 174 420-4 72 13v5l-184-7-163 4z" />
      <path fill="#88513c" d="M22 88 57 75h424v97H22z" />
      <path fill={paint('brick')} d="M26 89h326v83H26z" />
      <path fill="#78432e" d="M147 85h65v87h-65zm144 0h33v87h-33z" />
      <path fill="#ffe4b5" d="M21 84h312v5H21zM21 103h300v3H21zM24 165h295v7H24z" />
      <path fill="#834933" d="M25 89h286v4H25zm0 17h285v3H25z" />
      <use href={`#${id}-window`} transform="translate(212 111) scale(.5 1)" />
      <use href={`#${id}-window`} transform="translate(242 111) scale(1.34 1)" />
      <use href={`#${id}-window`} transform="translate(36 111) scale(.6 1)" />

      <path fill="#965638" d="m164 70 38 14v88h-38z" />
      <path fill={paint('stone')} d="M65 70Q119 51 175 70v102H65Z" />
      <path fill="#845039" d="M65 70Q119 51 175 70v7q-55-19-110 0zm0 36h110v5H65z" />
      <path stroke="#ffe7bf" strokeWidth="5" fill="none" d="M62 69Q119 49 178 69M62 104H178" />
      <use href={`#${id}-entrance`} transform="translate(120 114) scale(.73 .75)" />

      <path fill="#805640" d="m441 42 54 30v96l-54 6z" />
      <path fill={paint('stone')} d="M306 42h143v132H306z" />
      <path fill="#895337" d="M306 43h143v8H306zm-1 43h144v7H305z" />
      <path fill="#ffedcf" d="M301 38h153v6H301zm0 44h153v5H301zm3 86h147v6H304z" />
      <path fill="#c09167" d="m454 38 45 31v5l-45-30zm0 44 45 19v4l-45-18zm-3 86 46-6v6l-46 6z" />
      <path fill="#233f46" d="M466 111l18 6v43l-18 1z" />
      <path fill="#244953" d="M335 53h85v24h-85z" />
      <path fill="#f8db9f" d="M377 73c-1-10 4-14 13-16-1 9-5 15-13 16m-2-4q-11 0-11-11 11 1 11 11" />
      <use href={`#${id}-entrance`} transform="translate(377 97) scale(1 .97)" />
      <path fill="#234b42" d="M0 156q14-12 22-6 4-6 12-1 2-16 12-9 9 1 9 16 22-1 20 18H0zm150 17q3-17 18-12 15-31 28 0 11-4 15 12zm311 0q-9-18 12-18 9-15 25-10 10-6 14 3 20-13 28-4v29Z" />
      <path fill="#719357" d="M0 155q18-13 29-6 4-10 13-10 12 0 13 17-9-10-20 1-18-5-35 12zm154 11q3-7 14-5 13-28 28-1-12-9-20 2t-22 4zm313-10q22-23 43-8 13-14 30-5v9q-23-3-27 6-27-10-46-2" />
      <path fill="#729799" d="m0 184 177 14H0zm464 14 76-12v12z" />
    </g>
  );
}
