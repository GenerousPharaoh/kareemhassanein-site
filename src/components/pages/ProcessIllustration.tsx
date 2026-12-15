import { memo, useId } from 'react';
import { Clinic } from './Clinic';
import { initialDrawing, type Part } from './processScene';
import s from './Process.module.css';

const pose = (part: Part) => ({ 'data-part': part, transform: initialDrawing[part] });

function CalendarIcon() {
  return (
    <g>
      <rect width="42" height="40" rx="7" fill="#fcf7ea" />
      <path fill="#e57245" d="M0 12V7q0-7 7-7h28q7 0 7 7v5z" />
      <path stroke="#264759" strokeWidth="3" strokeLinecap="round" d="M10-2v7m22-7v7M10 21h2m8 0h2m8 0h2M10 29h2m8 0h2m8 0h2" />
    </g>
  );
}

function AppointmentSheet({ id }: { id: string }) {
  return (
    <g {...pose('calendar')}>
      <g {...pose('backing')}>
        <rect x="-218" y="-160" width="436" height="354" rx="23" fill="#091e29" opacity=".25" />
        <rect x="-218" y="-170" width="436" height="348" rx="23" fill="#dcc5a3" />
        <rect x="-218" y="-172" width="436" height="344" rx="23" fill="#f6e6ca" />
      </g>
      <rect x="-218" y="-162" width="436" height="348" rx="23" fill="#142831" opacity=".23" />
      <rect x="-218" y="-164" width="436" height="348" rx="23" fill="#c7ab88" />
      <rect x="-218" y="-168" width="436" height="346" rx="23" fill="#eddcc1" />
      <rect x="-218" y="-172" width="436" height="344" rx="23" fill={`url(#${id}-paper)`} />
      <path fill="#bb4b2d" d="M-218-149q0-23 23-23h390q23 0 23 23v56h-436z" />
      <path fill={`url(#${id}-coral)`} d="M-218-149q0-23 23-23h390q23 0 23 23v52h-436z" />
      {[-148, -110, 110, 148].map(x => (
        <g key={x} transform={`translate(${x} -145)`}>
          <circle r="12" fill="#a03823" />
          <circle cy="-2" r="10" fill="#172e37" />
          <rect x="-6" y="-49" width="14" height="55" rx="7" fill={`url(#${id}-steel)`} />
        </g>
      ))}
      <path d="M-19-133h38" stroke="#fff5db" strokeWidth="8" strokeLinecap="round" />
      <path fill="none" stroke="#dccbb2" strokeWidth="1.4" d="M-182-40H182M-182 11H182M-182 63H182M-182 115H182M-130-77V147M-78-77V147M-26-77V147M26-77V147M78-77V147M130-77V147" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => <circle key={i} cx={-156 + i * 52} cy="-65" r="5.5" fill="#769a95" />)}
      {[[-52, -15], [0, -15], [52, -15], [156, -15], [-156, 37], [-104, 37], [-52, 37], [0, 37], [-104, 88], [-52, 88], [52, 88], [104, 88], [156, 88], [-104, 136], [0, 136]].map(([x, y]) => (
        <rect key={`${x}/${y}`} x={x - 9} y={y - 4} width="18" height="8" rx="4" fill="#b9c6bc" />
      ))}
    </g>
  );
}

function Browser({ id }: { id: string }) {
  return (
    <g {...pose('desktop')}>
      <rect x="1" y="12" width="540" height="378" rx="19" fill="#071b27" opacity=".26" />
      <rect y="6" width="540" height="376" rx="17" fill="#b5b6a9" />
      <rect width="540" height="376" rx="16" fill="#eee5d4" />
      <path fill="#fffcf0" d="M0 54V16Q0 0 16 0h508q16 0 16 16v38Z" />
      <use href={`#${id}-badge`} x="36" y="27" />
      <path stroke="#163e4d" strokeWidth="7" strokeLinecap="round" d="M64 27h83" />
      <path stroke="#748f93" strokeWidth="5" strokeLinecap="round" d="M301 27h29m21 0h39m21 0h30" />
      <rect x="463" y="16" width="58" height="22" rx="11" fill="#236c70" />
      <g {...pose('print')}>
        <path fill="#0b2938" opacity=".22" d="M0 7h540v198H0z" />
        <use href={`#${id}-clinic`} />
      </g>
      <g {...pose('lines')}>
        <path fill="#0b2938" opacity=".18" d="M0 5h540v54H0z" />
        <path fill="#fffcf0" d="M0 0h540v54H0z" />
        <path stroke="#1d4854" strokeWidth="10" strokeLinecap="round" d="M28 20h185" />
        <path stroke="#94a4a2" strokeWidth="5" strokeLinecap="round" d="M26 37h265m10 0h48" />
        <path stroke="#226866" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M482 27h29m-9-9 9 9-9 9" />
      </g>
      <g {...pose('times')}>
        <rect y="6" width="540" height="70" rx="13" fill="#071e2d" opacity=".22" />
        <rect y="3" width="540" height="70" rx="13" fill="#98b4ad" />
        <rect width="540" height="70" rx="13" fill="#d2e7dd" />
        <g transform="translate(23 16)"><CalendarIcon /></g>
        <path stroke="#25515b" strokeWidth="7" strokeLinecap="round" d="M81 28h86" />
        <path stroke="#789590" strokeWidth="5" strokeLinecap="round" d="M81 44h114" />
        {[234, 332, 430].map(x => (
          <g key={x} transform={`translate(${x} 17)`}>
            <rect width="87" height="36" rx="18" fill="#227370" />
            <circle cx="20" cy="18" r="8" fill="none" stroke="#fff9e4" strokeWidth="1.8" />
            <path d="M20 13v5l3 2M38 18h30" stroke="#fff9e4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Phone({ id }: { id: string }) {
  return (
    <g {...pose('phone')}>
      <rect x="-5" y="9" width="211" height="405" rx="34" fill="#061d2b" opacity=".3" />
      <rect x="-2" y="-2" width="216" height="408" rx="36" fill={`url(#${id}-steel)`} />
      <rect width="212" height="404" rx="34" fill="#0a2029" />
      <rect x="8" y="8" width="196" height="388" rx="26" fill="#fffbef" />
      <path stroke="#0a2029" strokeWidth="10" strokeLinecap="round" d="M84 20h44" />
      <use href={`#${id}-badge`} transform="translate(34 52) scale(.8)" />
      <path stroke="#254658" strokeWidth="5" strokeLinecap="round" d="M56 52h61" />
      <path stroke="#254658" strokeWidth="3" strokeLinecap="round" d="M167 48h19m-19 8h19" />
      <path fill="#d2e7dd" d="M8 78h196v102H8z" />
      <g transform="translate(20 92) scale(.7)"><CalendarIcon /></g>
      <path stroke="#2a5457" strokeWidth="6" strokeLinecap="round" d="M62 101h78" />
      <path stroke="#86a7a1" strokeWidth="4" strokeLinecap="round" d="M62 113h96" />
      {[22, 81, 140].map(x => (
        <g key={x}>
          <rect x={x} y="132" width="50" height="32" rx="16" fill="#227370" />
          <path stroke="#fff9e4" strokeWidth="3" strokeLinecap="round" d={`M${x + 12} 148h26`} />
        </g>
      ))}
      <g clipPath={`url(#${id}-crop)`}>
        <use href={`#${id}-clinic`} transform="translate(-142 180) scale(.68)" />
      </g>
      <path stroke="#1e4051" strokeWidth="8" strokeLinecap="round" d="M27 335h110" />
      <path stroke="#abc0b9" strokeWidth="5" strokeLinecap="round" d="M25 351h151M25 363h124" />
      <path stroke="#1b3442" strokeWidth="4" strokeLinecap="round" d="M81 385h50" />
    </g>
  );
}

function Tools({ id }: { id: string }) {
  return (
    <>
      <path data-mark="" fill="none" stroke="#da5631" strokeWidth="4.5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1"
        d="M548 358C677 384 601 427 483 432S278 418 310 388 515 336 591 366" />
      <g {...pose('pencil')}>
        <path fill="#102632" opacity=".23" d="M-8 4 30-7h257q8 0 8 8v13q0 8-8 8H30Z" />
        <path fill="#ffd59e" d="m0 0 39-14v28Z" />
        <path fill="#d59259" d="m0 0 38 4v10Z" />
        <path fill="#d4512d" d="M0 0 12-4v8Z" />
        <path fill="#eb7b3e" d="M37-14h214v28H37Q27 8 35 4q-9-6 1-10-5-4 1-8" />
        <path fill="#ffbc6c" d="M38-14h212v7H34q-3-4 4-7" />
        <path fill="#a53c25" d="M36 4h216v10H37Q29 11 36 4" />
        <rect x="264" y="-13" width="37" height="26" rx="7" fill="#235965" />
        <path stroke="#6c9596" strokeLinecap="round" strokeWidth="4" d="M267-7h28" />
        <rect x="247" y="-15" width="24" height="30" rx="3" fill={`url(#${id}-ferrule)`} />
        <path stroke="#485757" opacity=".65" d="M251-14v28m3-28v28m10-28v28m3-28v28" />
      </g>

      <g {...pose('lens')}>
        <g {...pose('handle')}>
          <rect x="-14" y="87" width="28" height="69" rx="7" fill={`url(#${id}-steel)`} />
          <rect x="-22" y="123" width="44" height="146" rx="20" fill={`url(#${id}-steel)`} />
          <rect x="-23" y="129" width="46" height="130" rx="12" fill={`url(#${id}-grip)`} />
          <path stroke="#092533" strokeWidth="3" strokeOpacity=".62" d="M-22 148h44m-44 5h44M-22 239h44m-44 5h44" />
        </g>
        <circle cy="9" r="102" fill="none" stroke="#0c2330" strokeWidth="22" strokeOpacity=".24" />
        <circle r="110" fill={`url(#${id}-rim)`} stroke="#152f3b" strokeWidth="2" />
        <circle r="101" fill="#173b48" stroke="#f3e9ca" strokeWidth="2" />
        <g clipPath={`url(#${id}-glass-edge)`}>
          <use href={`#${id}-illustration`} {...pose('zoom')} />
          <circle r="98" fill={`url(#${id}-glint)`} />
        </g>
        <path d="M-86-14a87 87 0 0 1 62-70" stroke="white" strokeLinecap="round" strokeWidth="5" opacity=".73" fill="none" />
        <path d="M88 7a88 88 0 0 1-26 55" stroke="white" strokeLinecap="round" strokeWidth="3" opacity=".55" fill="none" />
      </g>
    </>
  );
}

export const ProcessIllustration = memo(function ProcessIllustration() {
  const id = useId();
  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 0 720 480" fill="none">
        <defs>
          <linearGradient id={`${id}-paper`} x2=".4" y2="1">
            <stop stopColor="#fffdf0" />
            <stop offset="1" stopColor="#f6ead0" />
          </linearGradient>
          <linearGradient id={`${id}-coral`} x2="1" y2=".25">
            <stop stopColor="#f29356" />
            <stop offset="1" stopColor="#dd5935" />
          </linearGradient>
          <linearGradient id={`${id}-steel`}>
            <stop stopColor="#536b70" />
            <stop offset=".14" stopColor="#fbf8db" />
            <stop offset=".35" stopColor="#cdd4ca" />
            <stop offset=".61" stopColor="#7c9396" />
            <stop offset=".9" stopColor="#445966" />
            <stop offset="1" stopColor="#e2d6ad" />
          </linearGradient>
          <linearGradient id={`${id}-rim`} href={`#${id}-steel`} x2=".62" y2=".83" />
          <linearGradient id={`${id}-ferrule`} href={`#${id}-steel`} x2="0" y2="1" />
          <linearGradient id={`${id}-grip`}>
            <stop stopColor="#0c2531" />
            <stop offset=".25" stopColor="#27505e" />
            <stop offset=".74" stopColor="#111f2a" />
            <stop offset="1" stopColor="#1d3f4d" />
          </linearGradient>
          <radialGradient id={`${id}-glint`}>
            <stop offset=".55" stopColor="#dbffff" stopOpacity="0" />
            <stop offset=".9" stopColor="#bce8ec" stopOpacity=".17" />
            <stop offset="1" stopColor="#136776" stopOpacity=".48" />
          </radialGradient>
          <clipPath id={`${id}-crop`}><rect x="8" y="180" width="196" height="134" /></clipPath>
          <clipPath id={`${id}-glass-edge`}><circle r="97" /></clipPath>
          <g id={`${id}-badge`}>
            <circle r="16" fill="#286c6b" />
            <path fill="#fff1c7" d="M0 9Q-1-5 11-8 9 5 0 9m-3-5Q-11 5-10-6-1-4-3 4" />
          </g>
          <Clinic id={id} />
        </defs>
        <g id={`${id}-illustration`}>
          <Browser id={id} />
          <Phone id={id} />
          <AppointmentSheet id={id} />
          <g {...pose('tick')}>
            <circle cy="3" r="31" fill="#174e4e" />
            <circle r="31" fill="#2a887c" stroke="#fff9e6" strokeWidth="2" />
            <path d="m-14 0 9 9 19-20" fill="none" stroke="#fff9e6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
        <Tools id={id} />
      </svg>
    </div>
  );
});
