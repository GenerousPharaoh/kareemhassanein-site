import { Fragment } from 'react';
import { processTrace } from './processTrace';
import { PROCESS_SURFACES } from './useProcessDrawing';
import s from './Process.module.css';

const scenes = [
  [
    <Fragment key="search"><circle cx="46" cy="39" r="17" /><path d="m59 52 15 15" /></Fragment>,
    <Fragment key="page"><path d="M0 21h128M14 11h2m6 0h2m6 0h2M16 40h57M16 52h80M16 64h40" /><circle className={s.solid} cx="24" cy="93" r="3.5" /></Fragment>,
    <path key="calendar" d="M0 25h106M27 0v8m52-8v8m-47 46 14 14 27-30" />,
  ],
  [0, 1, 2].map(i => (
    <Fragment key={i}>
      <rect className={s.inset} x="18" y="19" width="16" height="16" rx="3" />
      <path d={`M53 23h${121 - i * 22}M53 34h${75 - i * 12}M225 20v14m-7-7h14`} />
    </Fragment>
  )),
  [
    <path key="desktop" d="M0 25h318M16 13h2m6 0h2m6 0h2M29 56h86M29 72h116M29 88h58M29 146h63m-63 12h96M126 202v18m-29 0h78" />,
    <Fragment key="image"><rect className={s.inset} x="1" y="1" width="111" height="120" rx="2" /><path d="m1 88 33-38 25 25 19-15 34 28" /></Fragment>,
    <Fragment key="phone">
      <path d="M32 10h30M14 28h49M14 39h34M35 135h24" />
      <rect className={s.inset} x="14" y="54" width="66" height="55" rx="3" />
      <path d="m14 93 20-21 17 14 12-10 17 15" />
    </Fragment>,
  ],
  [
    <Fragment key="search"><circle cx="31" cy="30" r="12" /><path d="m40 39 13 13" /></Fragment>,
    <path key="page" d="M0 19h84M13 33h42m-42 11h57m-57 10h29" />,
    <path key="completion" d="m17 36 12 12 24-25" />,
  ],
];

export function ProcessIllustration() {
  const start = processTrace(0, 0, 0, 0);
  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 0 440 290" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path className={s.support} data-process-support="0" d="M94 96H162Q184 96 184 118V174Q184 199 209 199H338" />
        <rect className={s.support} data-process-support="1" x="71" y="24" width="298" height="238" rx="12" />
        <path className={s.support} data-process-support="3" d="M111 74H325Q374 74 374 122V176Q374 226 325 226H111Q68 226 68 176V122Q68 74 111 74Z" />
        <path className={s.guide} data-process-guide d={start.guide} />
        <path className={s.trace} data-process-trace d={start.trace} />

        {PROCESS_SURFACES[0].map(([x, y, width, height, rx], surface) => (
          <g key={surface}>
            <rect className={s.surface} data-process-surface x={x} y={y} width={width} height={height} rx={rx} />
            {scenes.map((details, scene) => (
              <g key={scene} className={s.scene} data-scene={scene} data-process-detail={surface} transform={`translate(${x} ${y})`}>
                {details[surface]}
              </g>
            ))}
          </g>
        ))}

        <path className={s.support} data-process-support="3" d="m110 67 10 7-10 7m223 138-10 7 10 7M172 210h112" />
        <g className={s.marker} data-process-marker transform={`translate(${start.marker.join(' ')})`}>
          <circle r="8" className={s.markerRing} />
          <circle r="4.5" className={s.markerDot} />
        </g>
      </svg>
    </div>
  );
}
