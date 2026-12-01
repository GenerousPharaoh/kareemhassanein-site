import { Fragment, useId } from 'react';
import { PROCESS_SURFACES } from './useProcessDrawing';
import s from './Process.module.css';

const scenes = [
  [
    <Fragment key="search">
      <circle className={s.inkWash} cx="46" cy="39" r="25" />
      <circle className={s.detail} cx="46" cy="39" r="17" />
      <path className={s.fine} d="M36 38a10 10 0 0 1 9-9" />
      <path className={s.bold} d="m59 52 15 15" />
    </Fragment>,
    <Fragment key="page">
      <path className={s.fine} d="M1 21h126m-25-10h12" />
      <path className={s.bold} d="M14 11h.1m6 0h.1m6 0h.1" />
      <rect className={s.inkWash} x="13" y="33" width="102" height="22" rx="4" />
      <circle cx="25" cy="44" r="3.7" />
      <path d="m28 47 2 2m10-5h50" />
      <path className={s.fine} d="M16 68h70m-70 9h92m-92 9h49" />
    </Fragment>,
    <Fragment key="calendar">
      <path className={s.fine} d="M1 25h104M16 49h74M16 65h74M28 33v45m17-45v45m17-45v45m17-45v45" />
      <path className={s.bold} d="M25 3v9m56-9v9" />
      <rect className={s.dark} x="46" y="50" width="15" height="14" rx="2.5" />
      <path className={`${s.knockout} ${s.inkTrace}`} pathLength="1" d="m50 57 2.5 2.5 4.5-5" />
    </Fragment>,
  ],
  [0, 1, 2].map(i => (
    <Fragment key={i}>
      <rect className={i === 0 ? s.dark : s.inkWash} x="17" y="18" width="18" height="18" rx="4" />
      {i === 0 && <path className={`${s.knockout} ${s.inkTrace}`} pathLength="1" d="m21.5 27 3 3 6-7" />}
      <path className={s.bold} d={`M50 22h${92 - i * 17}`} />
      <path className={s.fine} d={`M50 32h${66 - i * 9}M206 15v24m15-15h14m-14 6h14`} />
    </Fragment>
  )),
  [
    <Fragment key="desktop">
      <path className={s.fine} d="M1 25h316m-92-12h15m12 0h15m12 0h21" />
      <path className={s.bold} d="M16 13h.1m6 0h.1m6 0h.1" />
      <path className={`${s.bold} ${s.inkTrace}`} pathLength="1" d="M26 52h64m-64 13h111" />
      <path className={s.fine} d="M26 85h115m-115 9h101" />
      <rect className={s.dark} x="26" y="113" width="53" height="15" rx="4" />
      <path className={s.knockout} d="M37 120.5h29" />
      <rect className={s.inkWash} x="26" y="155" width="58" height="29" rx="4" />
      <rect className={s.inkWash} x="94" y="155" width="58" height="29" rx="4" />
      <path className={s.fine} d="M37 166h32m-32 8h23m45-8h29m-29 8h20" />
    </Fragment>,
    <Fragment key="image">
      <rect className={s.inkWash} x="8" y="8" width="97" height="81" rx="3" />
      <g className={s.artwork}>
        <circle className={s.dark} cx="72" cy="28" r="8" />
        <path className={s.midTone} d="M9 74 34 47q3-3 6 0l24 25 12-12q3-3 6 0l22 23v2q0 3-3 3H12q-3 0-3-3Z" />
      </g>
      <path className={s.detail} d="M11 101h57" />
      <path className={s.fine} d="M11 110h38" />
    </Fragment>,
    <Fragment key="phone">
      <path className={s.bold} d="M40 10h14M14 30h43" />
      <path className={s.fine} d="M14 40h35m-35 63h65m-65 9h52" />
      <rect className={s.inkWash} x="14" y="52" width="66" height="41" rx="3" />
      <g className={s.artwork}>
        <circle className={s.dark} cx="60" cy="63" r="4" />
        <path className={s.midTone} d="m15 85 18-16 15 13 10-8 21 15q0 3-3 3H18q-3 0-3-3Z" />
      </g>
      <path className={s.bold} d="M37 139h20" />
    </Fragment>,
  ],
  [
    <Fragment key="review">
      <circle className={s.inkWash} cx="36" cy="36" r="24" />
      <circle className={s.detail} cx="33" cy="32" r="10" />
      <path className={s.bold} d="m40.5 39.5 9 9" />
    </Fragment>,
    <Fragment key="activity">
      <path className={s.fine} d="M1 18h82M31 31h35m-35 12h27m-27 12h32" />
      <path className={s.bold} d="M13 9h.1m6 0h.1m6 0h.1" />
      <path className={s.detail} d="m17 31 2.5 2.5 4-5m-6.5 14.5 2.5 2.5 4-5" />
      <circle className={s.fine} cx="20" cy="55" r="3" />
    </Fragment>,
    <Fragment key="completion">
      <circle className={s.inkWash} cx="36" cy="36" r="24" />
      <path className={`${s.bold} ${s.inkTrace}`} pathLength="1" d="m25 36 7 7 15-15" />
    </Fragment>,
  ],
];

export function ProcessIllustration() {
  const finish = useId();

  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 10 440 270" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id={finish} x2=".3" y2="1">
            <stop className={s.paperLight} />
            <stop className={s.paperShade} offset="1" />
          </linearGradient>
        </defs>

        <g className={s.support} data-process-support="0">
          <path className={s.trace} pathLength="1" d="M92 97H164Q188 97 188 122V173Q188 199 214 199H345" />
        </g>
        <g className={s.support} data-process-support="1">
          <rect className={s.backplate} x="75" y="28" width="290" height="222" rx="12" />
          <path className={s.fine} d="M111 241h218" />
        </g>
        <g className={s.support} data-process-support="2">
          <path className={s.backplate} d="m161 231-4 16a8 8 0 0 1-8 6h-20v6h112v-6h-20a8 8 0 0 1-8-6l-4-16Z" />
        </g>
        <g className={s.support} data-process-support="3">
          <path className={s.trace} pathLength="1" d="M68 147v-17q0-56 56-56h190q56 0 56 56v34q0 56-56 56H124q-56 0-56-56Z" />
          <path className={s.traceEnd} d="m134 69 6 5-6 5m172 146-6-5 6-5" />
          <rect className={s.backplate} x="172" y="187" width="96" height="65" rx="8" />
          <path className={s.fine} d="M185 202v34h70m-70-11h70m-70-11h70" />
          <path className={`${s.trace} ${s.report}`} pathLength="1" d="m189 226 13-9 14 3 14-13 12 4 10-10" />
        </g>

        {PROCESS_SURFACES[0].map(([x, y, width, height, rx], surface) => (
          <g key={surface} data-process-panel>
            <rect className={s.surface} data-process-surface x={x} y={y} width={width} height={height} rx={rx} fill={`url(#${finish})`} />
            {scenes.map((details, scene) => (
              <g key={scene} className={s.scene} data-scene={scene} data-process-detail={surface} transform={`translate(${x} ${y})`}>
                {details[surface]}
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
