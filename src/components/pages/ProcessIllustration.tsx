import { Fragment, memo, useId } from 'react';
import { PROCESS_SURFACES } from './useProcessDrawing';
import s from './Process.module.css';

// Paint Surface 0 last so it sits cleanly above Surface 1 when it docks inside the desktop preview during Revisions.
const PAINT_ORDER = [1, 2, 0] as const;

export const ProcessIllustration = memo(function ProcessIllustration() {
  const uid = useId();

  const scenes = [
    // Scene 0: Planning - Audit of current setup (0) + Fixed-price ranked priorities (1, 2)
    [
      <Fragment key="plan-audit">
        <rect x="0" y="0" width="164" height="28" fill="#f3eee2" />
        <line x1="0" y1="28" x2="164" y2="28" stroke="#ded7c7" strokeWidth="1" />
        <circle cx="16" cy="14" r="3" fill="#c7bfb0" />
        <circle cx="26" cy="14" r="3" fill="#c7bfb0" />
        <circle cx="36" cy="14" r="3" fill="#c7bfb0" />
        <rect x="48" y="8" width="100" height="12" rx="6" fill="#fffdf8" stroke="#dfd8c8" strokeWidth="1" />
        <line x1="58" y1="14" x2="118" y2="14" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />

        {/* Inspected layers: Pages, Search, Tracking gap */}
        <rect x="16" y="44" width="132" height="44" rx="8" fill="#f5f1e7" stroke="#dfd8c8" strokeWidth="1" />
        <circle cx="32" cy="66" r="6" fill="#236c70" />
        <path d="m29.5 66 2 2 3.8-4" stroke="#fffdf8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="47" y1="60" x2="116" y2="60" stroke="#183442" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="47" y1="72" x2="94" y2="72" stroke="#8c9ba1" strokeWidth="2.4" strokeLinecap="round" />

        <rect x="16" y="98" width="132" height="44" rx="8" fill="#f5f1e7" stroke="#dfd8c8" strokeWidth="1" />
        <circle cx="32" cy="120" r="6" fill="#236c70" />
        <path d="m29.5 120 2 2 3.8-4" stroke="#fffdf8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="47" y1="114" x2="108" y2="114" stroke="#183442" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="47" y1="126" x2="128" y2="126" stroke="#8c9ba1" strokeWidth="2.4" strokeLinecap="round" />

        <rect x="16" y="152" width="132" height="58" rx="8" fill="#fbf0ea" stroke="#d97149" strokeWidth="1.35" />
        <circle cx="32" cy="174" r="6" fill="#d45b38" />
        <line x1="32" y1="170.8" x2="32" y2="174.6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="32" cy="177.5" r="1" fill="#fff" />
        <line x1="47" y1="168" x2="114" y2="168" stroke="#183442" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="47" y1="180" x2="98" y2="180" stroke="#9e6d5b" strokeWidth="2.4" strokeLinecap="round" />

        {/* Diagnostic lens */}
        <circle cx="126" cy="192" r="15" fill="#fffdf8" fillOpacity="0.9" stroke="#122b3a" strokeWidth="2.4" />
        <path d="M119 187a8 8 0 0 1 7-4" stroke="#236c70" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="137" y1="203" x2="147" y2="213" stroke="#122b3a" strokeWidth="3.4" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="plan-priorities-top">
        <rect x="18" y="18" width="22" height="22" rx="6" fill="#122b3a" />
        <path className={s.inkTrace} pathLength="1" d="m24 29 3.6 3.6 7-7.4" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="52" y1="23" x2="178" y2="23" stroke="#122b3a" strokeWidth="4" strokeLinecap="round" />
        <line x1="52" y1="36" x2="142" y2="36" stroke="#7d8d94" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="216" y="17" width="70" height="24" rx="12" fill="#ece2cb" stroke="#cbb993" strokeWidth="1.1" />
        <line x1="232" y1="29" x2="270" y2="29" stroke="#122b3a" strokeWidth="3" strokeLinecap="round" />

        <line x1="18" y1="57" x2="286" y2="57" stroke="#e2dccd" strokeWidth="1" />

        <rect x="18" y="72" width="22" height="22" rx="6" fill="#122b3a" />
        <path className={s.inkTrace} pathLength="1" d="m24 83 3.6 3.6 7-7.4" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="52" y1="77" x2="162" y2="77" stroke="#122b3a" strokeWidth="4" strokeLinecap="round" />
        <line x1="52" y1="90" x2="128" y2="90" stroke="#7d8d94" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="216" y="71" width="70" height="24" rx="12" fill="#ece2cb" stroke="#cbb993" strokeWidth="1.1" />
        <line x1="234" y1="83" x2="268" y2="83" stroke="#122b3a" strokeWidth="3" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="plan-priorities-bottom">
        <rect x="18" y="16" width="22" height="22" rx="6" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m24 27 3.6 3.6 7-7.4" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="52" y1="21" x2="156" y2="21" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="52" y1="33" x2="124" y2="33" stroke="#7d8d94" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="216" y="15" width="70" height="23" rx="11.5" fill="#ece2cb" stroke="#cbb993" strokeWidth="1.1" />
        <line x1="234" y1="26.5" x2="268" y2="26.5" stroke="#122b3a" strokeWidth="2.8" strokeLinecap="round" />

        <line x1="18" y1="52" x2="286" y2="52" stroke="#e2dccd" strokeWidth="1" />

        <rect x="19" y="65" width="20" height="20" rx="5.5" fill="#f7f4ec" stroke="#b9b2a3" strokeWidth="1.5" />
        <line x1="52" y1="70" x2="140" y2="70" stroke="#8a989f" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="52" y1="82" x2="110" y2="82" stroke="#b0b8bc" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="216" y="64" width="70" height="22" rx="11" fill="#f3efe5" stroke="#dad3c3" strokeWidth="1" />
        <line x1="236" y1="75" x2="266" y2="75" stroke="#8a989f" strokeWidth="2.5" strokeLinecap="round" />
      </Fragment>,
    ],

    // Scene 1: Design - Two layout direction thumbnails (0, 2) + Live interactive working preview (1)
    [
      <Fragment key="design-option-a">
        <rect x="10" y="10" width="94" height="14" rx="4" fill="#efebe0" />
        <line x1="24" y1="36" x2="90" y2="36" stroke="#6f8189" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="32" y1="46" x2="82" y2="46" stroke="#9aa7ad" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="12" y="60" width="42" height="44" rx="6" fill="#ece7da" stroke="#dad3c3" strokeWidth="1" />
        <rect x="60" y="60" width="42" height="44" rx="6" fill="#ece7da" stroke="#dad3c3" strokeWidth="1" />
      </Fragment>,

      <Fragment key="design-live-preview">
        <rect x="0" y="0" width="354" height="34" fill="#f2ede1" />
        <line x1="0" y1="34" x2="354" y2="34" stroke="#ddd5c4" strokeWidth="1" />
        <circle cx="18" cy="17" r="3.2" fill="#c7bfb0" />
        <circle cx="29" cy="17" r="3.2" fill="#c7bfb0" />
        <circle cx="40" cy="17" r="3.2" fill="#c7bfb0" />
        <rect x="88" y="8" width="178" height="18" rx="9" fill="#fffdf9" stroke="#dcd4c3" strokeWidth="1" />
        <circle cx="101" cy="17" r="3.4" fill="#2a887c" />
        <line x1="112" y1="17" x2="238" y2="17" stroke="#687b84" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="294" y="10" width="44" height="14" rx="7" fill="#122b3a" />

        {/* Split hero inside working preview */}
        <path className={s.inkTrace} pathLength="1" d="M24 62h128M24 78h102" stroke="#122b3a" strokeWidth="5.4" strokeLinecap="round" />
        <line x1="24" y1="97" x2="146" y2="97" stroke="#788991" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="109" x2="124" y2="109" stroke="#788991" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="24" y="125" width="74" height="22" rx="11" fill="#122b3a" />
        <line x1="40" y1="136" x2="82" y2="136" stroke="#fbf9f3" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="110" y1="136" x2="144" y2="136" stroke="#236c70" strokeWidth="2.6" strokeLinecap="round" />

        <g className={s.artwork}>
          <rect x="184" y="52" width="146" height="96" rx="10" fill="#ece5d6" stroke="#d6ccb8" strokeWidth="1" />
          <rect x="198" y="66" width="72" height="68" rx="6" fill="#163544" />
          <circle cx="234" cy="96" r="16" fill="#ebd3b1" fillOpacity="0.88" />
          <rect x="278" y="66" width="38" height="30" rx="5" fill="#236c70" />
          <rect x="278" y="104" width="38" height="30" rx="5" fill="#d9cab0" />
        </g>

        {/* Three modular preview blocks */}
        {[24, 128, 232].map((x, idx) => (
          <g key={x}>
            <rect x={x} y="168" width="98" height="78" rx="9" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
            <rect x={x + 12} y="181" width="26" height="5" rx="2.5" fill={idx === 0 ? '#236c70' : idx === 1 ? '#122b3a' : '#c67d3b'} />
            <line x1={x + 12} y1="198" x2={x + 78} y2="198" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
            <line x1={x + 12} y1="211" x2={x + 66} y2="211" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />
            <line x1={x + 12} y1="223" x2={x + 54} y2="223" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
      </Fragment>,

      <Fragment key="design-option-b-selected">
        <rect x="5" y="5" width="104" height="108" rx="8" fill="none" stroke="#236c70" strokeWidth="2" />
        <line x1="15" y1="24" x2="54" y2="24" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="15" y1="34" x2="46" y2="34" stroke="#788991" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="15" y="44" width="28" height="10" rx="5" fill="#122b3a" />
        <rect x="60" y="20" width="38" height="34" rx="5" fill="#236c70" fillOpacity="0.2" stroke="#236c70" strokeWidth="1" />
        <rect x="15" y="66" width="25" height="34" rx="4" fill="#ece6d8" />
        <rect x="45" y="66" width="25" height="34" rx="4" fill="#ece6d8" />
        <rect x="75" y="66" width="25" height="34" rx="4" fill="#ece6d8" />
        <circle cx="93" cy="20" r="9.5" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m89 20 2.6 2.7 5.2-5.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Fragment>,
    ],

    // Scene 2: Revisions - Elevated reworked module (0) inside Desktop preview (1) + Synchronised Phone preview (2)
    [
      <Fragment key="revise-focal-module">
        <rect x="2" y="2" width="288" height="86" rx="9" fill="#eef6f4" stroke="#236c70" strokeWidth="1.8" />
        <rect x="16" y="18" width="36" height="36" rx="9" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m27 36 4.5 4.5 9.5-10" stroke="#fffdf8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="66" y1="27" x2="164" y2="27" stroke="#122b3a" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="66" y1="42" x2="146" y2="42" stroke="#5b7678" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="66" y1="65" x2="132" y2="65" stroke="#236c70" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="188" y="24" width="86" height="38" rx="19" fill="#122b3a" />
        <line x1="208" y1="43" x2="254" y2="43" stroke="#fbf9f3" strokeWidth="3.2" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="revise-desktop-host">
        <rect x="0" y="0" width="332" height="32" fill="#f2ede1" />
        <line x1="0" y1="32" x2="332" y2="32" stroke="#ddd5c4" strokeWidth="1" />
        <circle cx="16" cy="16" r="3" fill="#c7bfb0" />
        <circle cx="26" cy="16" r="3" fill="#c7bfb0" />
        <circle cx="36" cy="16" r="3" fill="#c7bfb0" />
        <rect x="82" y="8" width="168" height="16" rx="8" fill="#fffdf9" stroke="#dcd4c3" strokeWidth="1" />
        <circle cx="94" cy="16" r="3" fill="#2a887c" />
        <line x1="104" y1="16" x2="224" y2="16" stroke="#687b84" strokeWidth="2.2" strokeLinecap="round" />

        {/* Slot at y=50..140 hosts Surface 0; lower sections sit neatly below */}
        <rect x="20" y="156" width="140" height="80" rx="9" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="34" y1="176" x2="122" y2="176" stroke="#183442" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="34" y1="191" x2="138" y2="191" stroke="#8a99a0" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="34" y1="205" x2="108" y2="205" stroke="#8a99a0" strokeWidth="2.5" strokeLinecap="round" />

        <rect x="172" y="156" width="140" height="80" rx="9" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="186" y1="176" x2="272" y2="176" stroke="#183442" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="186" y1="191" x2="290" y2="191" stroke="#8a99a0" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="186" y1="205" x2="254" y2="205" stroke="#8a99a0" strokeWidth="2.5" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="revise-phone-sync">
        <rect x="5" y="5" width="128" height="246" rx="18" fill="none" stroke="#183442" strokeWidth="2.2" />
        <line x1="52" y1="15" x2="86" y2="15" stroke="#183442" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="16" y1="31" x2="62" y2="31" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="106" y1="29" x2="120" y2="29" stroke="#687b84" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="106" y1="34" x2="120" y2="34" stroke="#687b84" strokeWidth="2.2" strokeLinecap="round" />

        {/* Matching updated focal module tested on mobile */}
        <rect x="14" y="46" width="110" height="88" rx="9" fill="#eaf4f1" stroke="#236c70" strokeWidth="1.6" />
        <circle cx="108" cy="60" r="8.5" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m104.3 60 2.4 2.4 4.8-5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="24" y1="60" x2="86" y2="60" stroke="#122b3a" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="24" y1="73" x2="76" y2="73" stroke="#5b7678" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="24" y="92" width="90" height="28" rx="14" fill="#122b3a" />
        <line x1="46" y1="106" x2="92" y2="106" stroke="#fbf9f3" strokeWidth="2.8" strokeLinecap="round" />

        <rect x="14" y="146" width="110" height="40" rx="7" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="24" y1="161" x2="94" y2="161" stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="173" x2="78" y2="173" stroke="#8a99a0" strokeWidth="2.2" strokeLinecap="round" />

        <rect x="14" y="194" width="110" height="36" rx="7" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="24" y1="208" x2="88" y2="208" stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="219" x2="70" y2="219" stroke="#8a99a0" strokeWidth="2.2" strokeLinecap="round" />

        <line x1="48" y1="241" x2="90" y2="241" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
      </Fragment>,
    ],

    // Scene 3: After launch - Verified conversions (0), Growth curve ledger (1), Source attribution bars (2)
    [
      <Fragment key="launch-conversions">
        <circle cx="28" cy="28" r="12" fill="#2a887c" />
        <path className={s.inkTrace} pathLength="1" d="m22.5 28 3.6 3.7 7.4-7.6" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="49" y1="23" x2="128" y2="23" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="49" y1="34" x2="102" y2="34" stroke="#7d8d94" strokeWidth="2.4" strokeLinecap="round" />

        {[56, 77, 98].map((y, idx) => (
          <g key={y}>
            <circle cx="24" cy={y} r="4" fill={idx < 2 ? '#236c70' : '#122b3a'} />
            <line x1="36" y1={y} x2={104 - idx * 10} y2={y} stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="116" y={y - 6} width="26" height="12" rx="6" fill="#ece2cb" />
          </g>
        ))}
      </Fragment>,

      <Fragment key="launch-growth-chart">
        <line x1="24" y1="25" x2="152" y2="25" stroke="#122b3a" strokeWidth="4.4" strokeLinecap="round" />
        <rect x="226" y="15" width="64" height="20" rx="10" fill="#dff0ec" stroke="#2a887c" strokeWidth="1.1" />
        <line x1="241" y1="25" x2="275" y2="25" stroke="#1c675d" strokeWidth="2.8" strokeLinecap="round" />

        <rect x="24" y="48" width="126" height="44" rx="8" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="36" y1="63" x2="82" y2="63" stroke="#236c70" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="36" y1="78" x2="126" y2="78" stroke="#7d8d94" strokeWidth="2.4" strokeLinecap="round" />

        <rect x="164" y="48" width="126" height="44" rx="8" fill="#f3eee2" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="176" y1="63" x2="220" y2="63" stroke="#122b3a" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="176" y1="78" x2="266" y2="78" stroke="#7d8d94" strokeWidth="2.4" strokeLinecap="round" />

        {/* Gridlines & rising curve */}
        <line x1="24" y1="122" x2="290" y2="122" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="156" x2="290" y2="156" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="190" x2="290" y2="190" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="224" x2="290" y2="224" stroke="#cfc7b4" strokeWidth="1.2" />

        <path
          className={s.artwork}
          d="M28 214 C72 212, 102 198, 138 184 C174 170, 204 146, 238 131 C258 122, 272 116, 286 112 L286 224 L28 224 Z"
          fill={`url(#${uid}-growth)`}
        />
        <path
          className={s.inkTrace}
          pathLength="1"
          d="M28 214 C72 212, 102 198, 138 184 C174 170, 204 146, 238 131 C258 122, 272 116, 286 112"
          fill="none"
          stroke="#236c70"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {[
          [28, 214],
          [138, 184],
          [238, 131],
          [286, 112],
        ].map(([cx, cy], idx) => (
          <circle
            key={cx}
            className={s.artwork}
            cx={cx}
            cy={cy}
            r={idx === 3 ? 5 : 3.8}
            fill={idx === 3 ? '#236c70' : '#fbf9f3'}
            stroke="#236c70"
            strokeWidth="2.2"
          />
        ))}
      </Fragment>,

      <Fragment key="launch-attribution">
        <line x1="18" y1="22" x2="112" y2="22" stroke="#122b3a" strokeWidth="3.6" strokeLinecap="round" />

        <line x1="18" y1="42" x2="78" y2="42" stroke="#6f8189" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="49" width="122" height="8" rx="4" fill="#eae4d7" />
        <rect x="18" y="49" width="104" height="8" rx="4" fill="#122b3a" />

        <line x1="18" y1="68" x2="68" y2="68" stroke="#6f8189" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="75" width="122" height="8" rx="4" fill="#eae4d7" />
        <rect x="18" y="75" width="80" height="8" rx="4" fill="#236c70" />

        <line x1="18" y1="94" x2="86" y2="94" stroke="#6f8189" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="101" width="122" height="8" rx="4" fill="#eae4d7" />
        <rect x="18" y="101" width="54" height="8" rx="4" fill="#c98a3c" />
      </Fragment>,
    ],
  ];

  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 0 560 340" fill="none">
        <defs>
          <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#fdfcf8" />
            <stop offset="100%" stopColor="#f1ece0" />
          </linearGradient>
          <linearGradient id={`${uid}-growth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a887c" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#2a887c" stopOpacity="0.02" />
          </linearGradient>
          {PROCESS_SURFACES[0].map(([x, y, width, height, rx], surface) => (
            <clipPath key={surface} id={`${uid}-clip-${surface}`}>
              <rect data-process-clip={surface} x={x} y={y} width={width} height={height} rx={rx} />
            </clipPath>
          ))}
        </defs>

        {/* Subtle drafting grid on the deep marine stage */}
        <g opacity="0.12" stroke="#d8e3e6" strokeWidth="1">
          <line x1="24" y1="170" x2="536" y2="170" strokeDasharray="2 6" />
          <line x1="280" y1="20" x2="280" y2="320" strokeDasharray="2 6" />
        </g>

        {/* Stage 0 support: diagnostic route connecting audit card to ranked priorities */}
        <g className={s.support} data-process-support="0">
          <path
            className={s.trace}
            pathLength="1"
            d="M198 112 H222 M198 234 H222 M210 112 V234"
            stroke="#ebd3b1"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Stage 1 support: selection connector from chosen option B to live working preview */}
        <g className={s.support} data-process-support="1">
          <path
            className={s.trace}
            pathLength="1"
            d="M148 237 H172"
            stroke="#ebd3b1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Stage 2 support: cross-device verification bridge between desktop and mobile preview */}
        <g className={s.support} data-process-support="2">
          <path
            className={s.trace}
            pathLength="1"
            d="M364 136 H390"
            stroke="#ebd3b1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="377" cy="136" r="4" fill="#ebd3b1" />
        </g>

        {/* Stage 3 support: feedback loop connecting verified tracking & attribution to ongoing growth */}
        <g className={s.support} data-process-support="3">
          <path
            className={s.trace}
            pathLength="1"
            d="M192 103 H212 M192 237 H212"
            stroke="#ebd3b1"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {PAINT_ORDER.map((surface) => {
          const [x, y, width, height, rx] = PROCESS_SURFACES[0][surface];
          return (
            <g key={surface} data-process-panel={surface}>
              <rect
                data-process-shadow={surface}
                x={x}
                y={y + 8}
                width={width}
                height={height}
                rx={rx}
                fill="#06161f"
                opacity="0.32"
              />
              <rect
                className={s.surface}
                data-process-surface={surface}
                x={x}
                y={y}
                width={width}
                height={height}
                rx={rx}
                fill={`url(#${uid}-plate)`}
              />
              <g clipPath={`url(#${uid}-clip-${surface})`}>
                {scenes.map((details, scene) => (
                  <g
                    key={scene}
                    className={s.scene}
                    data-scene={scene}
                    data-process-detail={surface}
                    transform={`translate(${x} ${y})`}
                  >
                    {details[surface]}
                  </g>
                ))}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
