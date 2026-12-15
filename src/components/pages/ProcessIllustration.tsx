import { Fragment, memo, useId } from 'react';
import { PROCESS_SURFACES } from './useProcessDrawing';
import s from './Process.module.css';

// Paint Surface 0 last so it sits cleanly above Surface 1 when it docks inside the desktop preview during Revisions.
const PAINT_ORDER = [1, 2, 0] as const;

export const ProcessIllustration = memo(function ProcessIllustration() {
  const uid = useId();

  const scenes = [
    // Scene 0: Planning - Site, Search & Tracking Audit (0) + Fixed-price priority scope (1, 2)
    [
      <Fragment key="plan-audit">
        <rect x="0" y="0" width="164" height="28" fill="#f1ece0" />
        <line x1="0" y1="28" x2="164" y2="28" stroke="#dcd4c3" strokeWidth="1" />
        <circle cx="15" cy="14" r="2.9" fill="#c7bfb0" />
        <circle cx="24.5" cy="14" r="2.9" fill="#c7bfb0" />
        <circle cx="34" cy="14" r="2.9" fill="#c7bfb0" />
        <rect x="46" y="8" width="104" height="12" rx="6" fill="#fffdf9" stroke="#ddd5c4" strokeWidth="1" />
        <circle cx="55" cy="14" r="2.4" fill="#236c70" />
        <line x1="63" y1="14" x2="124" y2="14" stroke="#7d8d94" strokeWidth="2.2" strokeLinecap="round" />

        {/* Audit layer 1: Page structure & speed dial */}
        <rect x="14" y="40" width="136" height="48" rx="8" fill="#f6f2e8" stroke="#dfd8c7" strokeWidth="1" />
        <path d="M25 69a10 10 0 1 1 18 0" stroke="#d5cebd" strokeWidth="2.4" strokeLinecap="round" />
        <path className={s.inkTrace} pathLength="1" d="M25 69a10 10 0 0 1 15.5-8.2" stroke="#236c70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="34" y1="67" x2="39.5" y2="61.5" stroke="#122b3a" strokeWidth="2" strokeLinecap="round" />
        <circle cx="34" cy="67" r="2" fill="#122b3a" />
        <line x1="53" y1="57" x2="116" y2="57" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="53" y1="70" x2="96" y2="70" stroke="#8a989f" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="135" cy="54" r="5.5" fill="#236c70" />
        <path d="m132.7 54 1.7 1.7 3.2-3.4" stroke="#fffdf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Audit layer 2: Search visibility & indexing bars */}
        <rect x="14" y="96" width="136" height="48" rx="8" fill="#f6f2e8" stroke="#dfd8c7" strokeWidth="1" />
        <rect x="24" y="122" width="4.5" height="9" rx="1.5" fill="#94a3a9" />
        <rect x="31" y="116" width="4.5" height="15" rx="1.5" fill="#236c70" />
        <rect x="38" y="109" width="4.5" height="22" rx="1.5" fill="#122b3a" />
        <line x1="53" y1="113" x2="112" y2="113" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="53" y1="126" x2="124" y2="126" stroke="#8a989f" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="135" cy="110" r="5.5" fill="#236c70" />
        <path d="m132.7 110 1.7 1.7 3.2-3.4" stroke="#fffdf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Audit layer 3: Broken ad/conversion tracking chain under crafted inspection loupe */}
        <rect x="14" y="152" width="136" height="64" rx="8.5" fill="#fbf0ea" stroke="#d96e46" strokeWidth="1.35" />
        <circle cx="28" cy="172" r="5.8" fill="#d45b38" />
        <line x1="28" y1="168.9" x2="28" y2="172.6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="28" cy="175.3" r="0.95" fill="#fff" />
        <line x1="41" y1="168" x2="114" y2="168" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="41" y1="180" x2="88" y2="180" stroke="#9e6d5b" strokeWidth="2.2" strokeLinecap="round" />
        {/* Broken tracking chain: click -> gap (x) -> uncounted goal */}
        <circle cx="44" cy="198" r="3.4" fill="#183442" />
        <line x1="50" y1="198" x2="64" y2="198" stroke="#183442" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.5 2.5" />
        <path d="m69 194.5 7 7m0-7-7 7" stroke="#d45b38" strokeWidth="2" strokeLinecap="round" />
        <line x1="81" y1="198" x2="95" y2="198" stroke="#c7a598" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.5 2.5" />
        <circle cx="101" cy="198" r="3.4" fill="none" stroke="#b89182" strokeWidth="1.6" />

        {/* Crafted glass loupe */}
        <line x1="138" y1="205" x2="149" y2="216" stroke="#122b3a" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="136.5" y1="203.5" x2="140" y2="207" stroke="#c8a574" strokeWidth="3" strokeLinecap="round" />
        <circle cx="126" cy="193" r="15.5" fill={`url(#${uid}-loupe)`} stroke="#122b3a" strokeWidth="2.3" />
        <circle cx="126" cy="193" r="13.2" fill="none" stroke="#c8a574" strokeWidth="1" opacity="0.85" />
        <path d="M118.5 187.5a8.5 8.5 0 0 1 7.5-4.2" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="plan-priorities-top">
        <rect x="18" y="17" width="24" height="24" rx="6.5" fill="#122b3a" />
        <path className={s.inkTrace} pathLength="1" d="m24.5 29 3.8 3.8 7.4-7.8" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="54" y1="23" x2="180" y2="23" stroke="#122b3a" strokeWidth="4" strokeLinecap="round" />
        <line x1="54" y1="36" x2="144" y2="36" stroke="#7d8d94" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="208" y="16" width="78" height="26" rx="13" fill="#ede2ca" stroke="#c8b48c" strokeWidth="1.15" />
        <circle cx="222" cy="29" r="3.4" fill="#9a7942" />
        <line x1="232" y1="29" x2="272" y2="29" stroke="#122b3a" strokeWidth="3" strokeLinecap="round" />

        <line x1="18" y1="57" x2="286" y2="57" stroke="#e2dccd" strokeWidth="1" />

        <rect x="18" y="71" width="24" height="24" rx="6.5" fill="#122b3a" />
        <path className={s.inkTrace} pathLength="1" d="m24.5 83 3.8 3.8 7.4-7.8" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="54" y1="77" x2="164" y2="77" stroke="#122b3a" strokeWidth="4" strokeLinecap="round" />
        <line x1="54" y1="90" x2="130" y2="90" stroke="#7d8d94" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="208" y="70" width="78" height="26" rx="13" fill="#ede2ca" stroke="#c8b48c" strokeWidth="1.15" />
        <circle cx="222" cy="83" r="3.4" fill="#9a7942" />
        <line x1="232" y1="83" x2="268" y2="83" stroke="#122b3a" strokeWidth="3" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="plan-priorities-bottom">
        <rect x="18" y="15" width="24" height="24" rx="6.5" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m24.5 27 3.8 3.8 7.4-7.8" stroke="#fbf9f3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="54" y1="21" x2="158" y2="21" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="54" y1="33.5" x2="124" y2="33.5" stroke="#7d8d94" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="208" y="14" width="78" height="25" rx="12.5" fill="#ede2ca" stroke="#c8b48c" strokeWidth="1.15" />
        <circle cx="222" cy="26.5" r="3.4" fill="#236c70" />
        <line x1="232" y1="26.5" x2="268" y2="26.5" stroke="#122b3a" strokeWidth="2.9" strokeLinecap="round" />

        <line x1="18" y1="52" x2="286" y2="52" stroke="#e2dccd" strokeWidth="1" />

        {/* Optional item left unselected by the owner */}
        <rect x="19" y="64" width="22" height="22" rx="6" fill="#f7f4ec" stroke="#b9b2a3" strokeWidth="1.5" strokeDasharray="3 2" />
        <line x1="54" y1="70" x2="142" y2="70" stroke="#909ea4" strokeWidth="3.3" strokeLinecap="round" />
        <line x1="54" y1="82" x2="110" y2="82" stroke="#b3bbbf" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="208" y="63" width="78" height="24" rx="12" fill="#f3efe5" stroke="#dad3c3" strokeWidth="1" />
        <circle cx="222" cy="75" r="3" fill="#c2bcb0" />
        <line x1="232" y1="75" x2="264" y2="75" stroke="#95a2a8" strokeWidth="2.4" strokeLinecap="round" />
      </Fragment>,
    ],

    // Scene 1: Design - Two distinct layout options (0, 2) + Chosen live working preview (1)
    [
      <Fragment key="design-option-a">
        <rect x="10" y="10" width="94" height="12" rx="4" fill="#ece7db" />
        <circle cx="57" cy="16" r="2.5" fill="#9aa7ad" />
        <line x1="25" y1="33" x2="89" y2="33" stroke="#75868e" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="34" y1="43" x2="80" y2="43" stroke="#9eaab0" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="42" y="51" width="30" height="8" rx="4" fill="#c6c0b2" />
        <rect x="12" y="67" width="42" height="39" rx="6" fill="#eae5d8" stroke="#d8d0bf" strokeWidth="1" />
        <rect x="60" y="67" width="42" height="39" rx="6" fill="#eae5d8" stroke="#d8d0bf" strokeWidth="1" />
      </Fragment>,

      <Fragment key="design-live-preview">
        <rect x="0" y="0" width="354" height="34" fill="#f1ece0" />
        <line x1="0" y1="34" x2="354" y2="34" stroke="#dcd4c3" strokeWidth="1" />
        <circle cx="18" cy="17" r="3.1" fill="#c7bfb0" />
        <circle cx="28.5" cy="17" r="3.1" fill="#c7bfb0" />
        <circle cx="39" cy="17" r="3.1" fill="#c7bfb0" />
        <rect x="82" y="8" width="186" height="18" rx="9" fill="#fffdf9" stroke="#dbd3c1" strokeWidth="1" />
        <circle cx="95" cy="17" r="4" fill="#2a887c" fillOpacity="0.22" />
        <circle cx="95" cy="17" r="2.4" fill="#2a887c" />
        <line x1="106" y1="17" x2="236" y2="17" stroke="#647881" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="292" y="10" width="46" height="14" rx="7" fill="#122b3a" />
        <line x1="304" y1="17" x2="326" y2="17" stroke="#fbf9f3" strokeWidth="2" strokeLinecap="round" />

        {/* Split hero inside working preview */}
        <rect x="24" y="48" width="42" height="8" rx="4" fill="#e5efe9" />
        <path className={s.inkTrace} pathLength="1" d="M24 68h130M24 83h104" stroke="#122b3a" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="24" y1="101" x2="148" y2="101" stroke="#788991" strokeWidth="2.7" strokeLinecap="round" />
        <line x1="24" y1="113" x2="124" y2="113" stroke="#788991" strokeWidth="2.7" strokeLinecap="round" />
        <rect x="24" y="127" width="76" height="23" rx="11.5" fill="#122b3a" />
        <line x1="39" y1="138.5" x2="80" y2="138.5" stroke="#fbf9f3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="m84 136 2.8 2.5-2.8 2.5" stroke="#ebd3b1" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="112" y1="138.5" x2="146" y2="138.5" stroke="#236c70" strokeWidth="2.5" strokeLinecap="round" />

        {/* Crafted editorial showcase plate on the hero right */}
        <g className={s.artwork}>
          <rect x="182" y="48" width="148" height="104" rx="11" fill="#ebe4d4" stroke="#d5cab4" strokeWidth="1" />
          <rect x="193" y="59" width="78" height="82" rx="8" fill="#132f3e" />
          <circle cx="232" cy="94" r="19" fill="#ebd3b1" fillOpacity="0.92" />
          <path d="M193 123c16-11 32-11 48-2s20 9 30 4v16h-78z" fill="#236c70" fillOpacity="0.72" />
          <rect x="279" y="59" width="40" height="37" rx="6.5" fill="#236c70" />
          <path d="M290 83l7-9 6 6 5-7" stroke="#fbf9f3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="279" y="104" width="40" height="37" rx="6.5" fill="#fbf8f1" stroke="#d6ccb8" strokeWidth="1" />
          <line x1="288" y1="118" x2="310" y2="118" stroke="#122b3a" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="288" y1="128" x2="304" y2="128" stroke="#8a99a0" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Three distinct modular capability cards with bespoke icons */}
        {[
          { x: 24, accent: '#236c70', bg: '#e4f0ee', kind: 'compass' },
          { x: 128, accent: '#122b3a', bg: '#e6eaed', kind: 'booking' },
          { x: 232, accent: '#b86b35', bg: '#f5eadf', kind: 'growth' },
        ].map(({ x, accent, bg, kind }) => (
          <g key={x}>
            <rect x={x} y="166" width="98" height="82" rx="9.5" fill="#f5f0e5" stroke="#dfd8c7" strokeWidth="1" />
            <rect x={x + 11} y="177" width="22" height="22" rx="6" fill={bg} />
            {kind === 'compass' ? (
              <>
                <circle cx={x + 21} cy="187" r="5" stroke={accent} strokeWidth="1.8" />
                <line x1={x + 25} y1="191" x2={x + 28} y2="194" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
              </>
            ) : kind === 'booking' ? (
              <>
                <rect x={x + 16} y="182" width="12" height="11" rx="2.2" stroke={accent} strokeWidth="1.7" />
                <path d={`m${x + 19.5} 188 2 2 3.5-3.6`} stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <path d={`M${x + 16} 192l4-5 3.5 2.5 4.5-6`} stroke={accent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <line x1={x + 11} y1="211" x2={x + 79} y2="211" stroke="#183442" strokeWidth="3.1" strokeLinecap="round" />
            <line x1={x + 11} y1="223" x2={x + 68} y2="223" stroke="#8a99a0" strokeWidth="2.3" strokeLinecap="round" />
            <line x1={x + 11} y1="234" x2={x + 52} y2="234" stroke="#8a99a0" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        ))}
      </Fragment>,

      <Fragment key="design-option-b-selected">
        <rect x="4.5" y="4.5" width="105" height="109" rx="8.5" fill="#f6faf9" stroke="#236c70" strokeWidth="2.1" />
        <line x1="14" y1="23" x2="52" y2="23" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="14" y1="33" x2="45" y2="33" stroke="#788991" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="14" y="43" width="28" height="10" rx="5" fill="#122b3a" />
        <rect x="58" y="19" width="40" height="35" rx="5.5" fill="#163544" />
        <circle cx="75" cy="36" r="7.5" fill="#ebd3b1" />
        <rect x="14" y="65" width="26" height="36" rx="4.5" fill="#e9e3d4" stroke="#d7cebc" strokeWidth="0.9" />
        <rect x="44" y="65" width="26" height="36" rx="4.5" fill="#e9e3d4" stroke="#d7cebc" strokeWidth="0.9" />
        <rect x="74" y="65" width="26" height="36" rx="4.5" fill="#e9e3d4" stroke="#d7cebc" strokeWidth="0.9" />
        <circle cx="94" cy="19" r="9.5" fill="#236c70" stroke="#fbf9f3" strokeWidth="1.5" />
        <path className={s.inkTrace} pathLength="1" d="m90 19 2.6 2.7 5.2-5.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Fragment>,
    ],

    // Scene 2: Revisions - Reworked focal module (0) docked inside Desktop preview (1) + Synchronised Phone flow (2)
    [
      <Fragment key="revise-focal-module">
        <rect x="2" y="2" width="288" height="86" rx="9" fill="#edf6f4" stroke="#236c70" strokeWidth="1.8" />
        {/* Architectural revision corner crop ticks */}
        <path d="M9 14V9h5M283 14V9h-5M9 76v5h5M283 76v5h-5" stroke="#236c70" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />

        <rect x="18" y="19" width="34" height="34" rx="9" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m28 36 4.4 4.4 9.2-9.6" stroke="#fffdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        <line x1="65" y1="26" x2="164" y2="26" stroke="#122b3a" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="65" y1="40" x2="146" y2="40" stroke="#597577" strokeWidth="2.6" strokeLinecap="round" />

        {/* Verified step chips along bottom of reworked module */}
        <rect x="65" y="54" width="50" height="17" rx="8.5" fill="#fffdf9" stroke="#bfd6d2" strokeWidth="1.1" />
        <circle cx="74" cy="62.5" r="2.5" fill="#236c70" />
        <line x1="81" y1="62.5" x2="106" y2="62.5" stroke="#236c70" strokeWidth="2.2" strokeLinecap="round" />

        <rect x="122" y="54" width="46" height="17" rx="8.5" fill="#fffdf9" stroke="#bfd6d2" strokeWidth="1.1" />
        <line x1="132" y1="62.5" x2="158" y2="62.5" stroke="#597577" strokeWidth="2.2" strokeLinecap="round" />

        {/* Primary interactive action button */}
        <rect x="186" y="25" width="88" height="40" rx="20" fill="#122b3a" />
        <line x1="204" y1="45" x2="246" y2="45" stroke="#fbf9f3" strokeWidth="3" strokeLinecap="round" />
        <path d="m253 41.5 3.6 3.5-3.6 3.5" stroke="#ebd3b1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Fragment>,

      <Fragment key="revise-desktop-host">
        <rect x="0" y="0" width="332" height="32" fill="#f1ece0" />
        <line x1="0" y1="32" x2="332" y2="32" stroke="#dcd4c3" strokeWidth="1" />
        <circle cx="16" cy="16" r="3" fill="#c7bfb0" />
        <circle cx="26" cy="16" r="3" fill="#c7bfb0" />
        <circle cx="36" cy="16" r="3" fill="#c7bfb0" />
        <rect x="80" y="8" width="172" height="16" rx="8" fill="#fffdf9" stroke="#dbd3c1" strokeWidth="1" />
        <circle cx="92" cy="16" r="3" fill="#2a887c" />
        <line x1="102" y1="16" x2="226" y2="16" stroke="#647881" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="278" y="10" width="38" height="12" rx="6" fill="#e5dfd1" />

        {/* Subtle dashed dock slot where Surface 0 rests at y=50..140 */}
        <rect x="18" y="48" width="296" height="94" rx="11" fill="none" stroke="#c8d8d4" strokeWidth="1" strokeDasharray="3 3" />

        {/* Supporting sections underneath */}
        <rect x="20" y="156" width="140" height="82" rx="9" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <rect x="33" y="169" width="24" height="5" rx="2.5" fill="#236c70" />
        <line x1="33" y1="185" x2="124" y2="185" stroke="#183442" strokeWidth="3.3" strokeLinecap="round" />
        <line x1="33" y1="199" x2="138" y2="199" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="33" y1="212" x2="106" y2="212" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />

        <rect x="172" y="156" width="140" height="82" rx="9" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <rect x="185" y="169" width="24" height="5" rx="2.5" fill="#122b3a" />
        <line x1="185" y1="185" x2="276" y2="185" stroke="#183442" strokeWidth="3.3" strokeLinecap="round" />
        <line x1="185" y1="199" x2="290" y2="199" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="185" y1="212" x2="254" y2="212" stroke="#8a99a0" strokeWidth="2.4" strokeLinecap="round" />
      </Fragment>,

      <Fragment key="revise-phone-sync">
        <rect x="5" y="5" width="128" height="246" rx="18" fill="none" stroke="#183442" strokeWidth="2.2" />
        <rect x="49" y="12" width="40" height="6" rx="3" fill="#183442" />
        <line x1="16" y1="30" x2="58" y2="30" stroke="#183442" strokeWidth="3.1" strokeLinecap="round" />
        <line x1="106" y1="27.5" x2="120" y2="27.5" stroke="#687b84" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="106" y1="32.5" x2="120" y2="32.5" stroke="#687b84" strokeWidth="2.1" strokeLinecap="round" />

        {/* Matching reworked focal module adapted cleanly to mobile thumb reach */}
        <rect x="14" y="44" width="110" height="94" rx="9.5" fill="#ebf5f2" stroke="#236c70" strokeWidth="1.65" />
        <circle cx="108" cy="58" r="8.5" fill="#236c70" />
        <path className={s.inkTrace} pathLength="1" d="m104.3 58 2.4 2.4 4.8-5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="24" y1="57" x2="86" y2="57" stroke="#122b3a" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="24" y1="70" x2="76" y2="70" stroke="#597577" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="24" y="81" width="44" height="11" rx="5.5" fill="#fffdf9" stroke="#bfd6d2" strokeWidth="1" />
        <line x1="31" y1="86.5" x2="60" y2="86.5" stroke="#236c70" strokeWidth="1.9" strokeLinecap="round" />
        <rect x="22" y="100" width="94" height="28" rx="14" fill="#122b3a" />
        <line x1="43" y1="114" x2="89" y2="114" stroke="#fbf9f3" strokeWidth="2.7" strokeLinecap="round" />
        <path d="m94 111.5 2.5 2.5-2.5 2.5" stroke="#ebd3b1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

        <rect x="14" y="148" width="110" height="40" rx="7.5" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="24" y1="163" x2="94" y2="163" stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="175" x2="78" y2="175" stroke="#8a99a0" strokeWidth="2.2" strokeLinecap="round" />

        <rect x="14" y="195" width="110" height="36" rx="7.5" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <line x1="24" y1="209" x2="88" y2="209" stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="220" x2="70" y2="220" stroke="#8a99a0" strokeWidth="2.2" strokeLinecap="round" />

        <line x1="48" y1="241" x2="90" y2="241" stroke="#183442" strokeWidth="3.2" strokeLinecap="round" />
      </Fragment>,
    ],

    // Scene 3: After launch - Verified conversions (0), Compounding growth ledger (1), Channel attribution (2)
    [
      <Fragment key="launch-conversions">
        <circle cx="27" cy="27" r="11.5" fill="#2a887c" />
        <path className={s.inkTrace} pathLength="1" d="m21.8 27 3.5 3.6 7.1-7.3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="47" y1="22" x2="132" y2="22" stroke="#122b3a" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="47" y1="33.5" x2="102" y2="33.5" stroke="#7d8d94" strokeWidth="2.3" strokeLinecap="round" />
        <line x1="16" y1="45" x2="142" y2="45" stroke="#e3ddce" strokeWidth="1" />

        {/* Three distinct verified conversion streams: Enquiries, Bookings, Orders/Calls */}
        {[
          { y: 59, w: 58, color: '#236c70', pill: '#dff0ec' },
          { y: 79, w: 48, color: '#122b3a', pill: '#e6eaed' },
          { y: 99, w: 53, color: '#9a7338', pill: '#efe5d0' },
        ].map(({ y, w, color, pill }) => (
          <g key={y}>
            <rect x="17" y={y - 6.5} width="13" height="13" rx="3.8" fill={pill} />
            <path d={`m20.8 ${y} 2 2 3.8-4`} stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="38" y1={y} x2={38 + w} y2={y} stroke="#183442" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="112" y={y - 6.5} width="30" height="13" rx="6.5" fill="#ece2cb" stroke="#d2c19d" strokeWidth="0.9" />
            <line x1="120" y1={y} x2="134" y2={y} stroke="#122b3a" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
      </Fragment>,

      <Fragment key="launch-growth-chart">
        <line x1="24" y1="24" x2="156" y2="24" stroke="#122b3a" strokeWidth="4.3" strokeLinecap="round" />
        <rect x="222" y="14" width="68" height="20" rx="10" fill="#dff0ec" stroke="#2a887c" strokeWidth="1.1" />
        <circle cx="234" cy="24" r="3" fill="#2a887c" />
        <line x1="243" y1="24" x2="278" y2="24" stroke="#195f55" strokeWidth="2.6" strokeLinecap="round" />

        {/* Dual KPI cards inside ledger */}
        <rect x="24" y="46" width="128" height="46" rx="8.5" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <path d="M35 65l5-5 3.5 3.5 6-6.5m0 0h-4.5m4.5 0v4.5" stroke="#236c70" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="58" y1="62" x2="104" y2="62" stroke="#236c70" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="35" y1="78" x2="128" y2="78" stroke="#7d8d94" strokeWidth="2.3" strokeLinecap="round" />

        <rect x="162" y="46" width="128" height="46" rx="8.5" fill="#f4efe3" stroke="#dfd8c7" strokeWidth="1" />
        <path d="M173 65l5-5 3.5 3.5 6-6.5m0 0h-4.5m4.5 0v4.5" stroke="#122b3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="196" y1="62" x2="240" y2="62" stroke="#122b3a" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="173" y1="78" x2="266" y2="78" stroke="#7d8d94" strokeWidth="2.3" strokeLinecap="round" />

        {/* Reference gridlines, pre-launch baseline, and month ticks */}
        <line x1="24" y1="118" x2="290" y2="118" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="152" x2="290" y2="152" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="186" x2="290" y2="186" stroke="#ded7c6" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="24" y1="210" x2="290" y2="210" stroke="#9aa7ad" strokeWidth="1.1" strokeDasharray="4 3" opacity="0.55" />
        <line x1="24" y1="224" x2="290" y2="224" stroke="#cbc2ae" strokeWidth="1.25" />
        {[28, 80, 132, 184, 236, 286].map((tx) => (
          <line key={tx} x1={tx} y1="224" x2={tx} y2="229" stroke="#bfb6a2" strokeWidth="1.2" strokeLinecap="round" />
        ))}

        <path
          className={s.artwork}
          d="M28 210 C68 209, 98 198, 132 184 C166 170, 200 144, 236 127 C256 118, 272 113, 286 109 L286 224 L28 224 Z"
          fill={`url(#${uid}-growth)`}
        />
        <path
          className={s.inkTrace}
          pathLength="1"
          d="M28 210 C68 209, 98 198, 132 184 C166 170, 200 144, 236 127 C256 118, 272 113, 286 109"
          fill="none"
          stroke="#236c70"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {[
          [28, 210],
          [80, 203],
          [132, 184],
          [184, 157],
          [236, 127],
          [286, 109],
        ].map(([cx, cy], idx) => (
          <g key={cx} className={s.artwork}>
            {idx === 5 && <circle cx={cx} cy={cy} r="9" fill="#2a887c" fillOpacity="0.18" />}
            <circle
              cx={cx}
              cy={cy}
              r={idx === 5 ? 5 : 3.5}
              fill={idx === 5 ? '#236c70' : '#fbf9f3'}
              stroke="#236c70"
              strokeWidth="2.1"
            />
          </g>
        ))}
      </Fragment>,

      <Fragment key="launch-attribution">
        <line x1="18" y1="21" x2="112" y2="21" stroke="#122b3a" strokeWidth="3.6" strokeLinecap="round" />

        <circle cx="21" cy="40" r="3" fill="#122b3a" />
        <line x1="29" y1="40" x2="88" y2="40" stroke="#687a82" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="47" width="122" height="8.5" rx="4.25" fill="#eae4d7" />
        <rect x="18" y="47" width="104" height="8.5" rx="4.25" fill="#122b3a" />

        <circle cx="21" cy="67" r="3" fill="#236c70" />
        <line x1="29" y1="67" x2="78" y2="67" stroke="#687a82" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="74" width="122" height="8.5" rx="4.25" fill="#eae4d7" />
        <rect x="18" y="74" width="80" height="8.5" rx="4.25" fill="#236c70" />

        <circle cx="21" cy="94" r="3" fill="#c78539" />
        <line x1="29" y1="94" x2="94" y2="94" stroke="#687a82" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="18" y="101" width="122" height="8.5" rx="4.25" fill="#eae4d7" />
        <rect x="18" y="101" width="54" height="8.5" rx="4.25" fill="#c78539" />
      </Fragment>,
    ],
  ];

  return (
    <div className={s.canvas} aria-hidden="true">
      <svg viewBox="0 0 560 340" fill="none">
        <defs>
          <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="0.18" y2="1">
            <stop offset="0%" stopColor="#fefcf8" />
            <stop offset="100%" stopColor="#f0ebe0" />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-loupe`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#ebf3f2" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`${uid}-growth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a887c" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#2a887c" stopOpacity="0.02" />
          </linearGradient>
          {PROCESS_SURFACES[0].map(([x, y, width, height, rx], surface) => (
            <clipPath key={surface} id={`${uid}-clip-${surface}`}>
              <rect data-process-clip={surface} x={x} y={y} width={width} height={height} rx={rx} />
            </clipPath>
          ))}
        </defs>

        {/* Architectural drafting grid & corner registration marks on the deep marine stage */}
        <g opacity="0.13" stroke="#d8e3e6" strokeWidth="1">
          <line x1="24" y1="170" x2="536" y2="170" strokeDasharray="2 6" />
          <line x1="280" y1="20" x2="280" y2="320" strokeDasharray="2 6" />
        </g>
        <g opacity="0.22" stroke="#ebd3b1" strokeWidth="1.2" strokeLinecap="round">
          <path d="M18 30V20h10M542 30V20h-10M18 310v10h10M542 310v10h-10" />
        </g>

        {/* Stage 0 support: diagnostic manifold connecting audit card to ranked priorities */}
        <g className={s.support} data-process-support="0">
          <path
            className={s.trace}
            pathLength="1"
            d="M198 112 H222 M198 234 H222 M210 112 V234"
            stroke="#ebd3b1"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="210" cy="173" r="3.2" fill="#ebd3b1" />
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
          <circle cx="160" cy="237" r="3.2" fill="#ebd3b1" />
        </g>

        {/* Stage 2 support: bi-directional responsive sync bridge between desktop and mobile preview */}
        <g className={s.support} data-process-support="2">
          <path
            className={s.trace}
            pathLength="1"
            d="M364 136 H390"
            stroke="#ebd3b1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="377" cy="136" r="5" fill="#132e3c" stroke="#ebd3b1" strokeWidth="2" />
        </g>

        {/* Stage 3 support: measurement bridge connecting verified conversions & attribution to growth */}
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
              <rect
                data-process-rim={surface}
                x={x + 1.25}
                y={y + 1.25}
                width={width - 2.5}
                height={height - 2.5}
                rx={Math.max(1, rx - 1.2)}
                fill="none"
                stroke={`url(#${uid}-rim)`}
                strokeWidth="1.1"
                pointerEvents="none"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
});
