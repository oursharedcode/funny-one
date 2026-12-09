// SPDX-License-Identifier: AGPL-3.0-only

// A bored creature drumming its fingers on a desk (DESIGN_SYSTEM §5).
// Idle finger-tap loop via CSS.
//
// `hat` (B-37, the owner's pick 1 of five, 2026-12-09): a red Santa hat with
// a white fur brim, its tip flopping right to a white pompom, tilted 8° with
// the face. The hat reaches 12 units above the face's box, so the box grows
// upward (viewBox `0 -12 100 112`): a caller keeps the face its size by
// making the element 1.12 times as tall (WaitingScreen: h-36 for h-32).

interface Props {
  className?: string;
  hat?: boolean;
}

export default function WaitingMascot({ className = '', hat = false }: Props) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={hat ? '0 -12 100 112' : '0 0 100 100'}
      fill="none"
    >
      <path d="M8 80 h84" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="44" cy="46" r="30" fill="#facc15" stroke="#1f2937" strokeWidth="2.5" />
      <circle cx="36" cy="40" r="10" fill="#fff" stroke="#1f2937" strokeWidth="2.5" />
      <circle cx="56" cy="43" r="10" fill="#fff" stroke="#1f2937" strokeWidth="2.5" />
      <circle cx="40" cy="43" r="4" fill="#1f2937" />
      <circle cx="60" cy="46" r="4" fill="#1f2937" />
      <path d="M36 60 h17" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M64 58 q14 7 17 20" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
      <g className="mascot-tap">
        <line
          x1="71"
          y1="78"
          x2="71"
          y2="71"
          stroke="#1f2937"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="78"
          y1="78"
          x2="78"
          y2="71"
          stroke="#1f2937"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="85"
          y1="78"
          x2="85"
          y2="71"
          stroke="#1f2937"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
      {hat && <SantaHat />}
    </svg>
  );
}

function SantaHat() {
  const line = {
    stroke: '#1f2937',
    strokeWidth: 2.5,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  } as const;
  return (
    <g data-testid="christmas-hat" transform="rotate(8 44 46)">
      <path
        d="M25 22 C24 6 34 -6 49 -8 C62 -10 73 -3 79 9 C71 5 64 7 63 13 L64 22 Z"
        fill="#dc2626"
        {...line}
      />
      <path d="M41 -4 C47 -6 52 -6 56 -4" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round" />
      <rect x="18" y="17" width="52" height="11" rx="5.5" fill="#fff" {...line} />
      <circle cx="80" cy="12" r="6.5" fill="#fff" {...line} />
    </g>
  );
}
