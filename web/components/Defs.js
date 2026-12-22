// Shared SVG artwork and filters (boards, coconut, splats, the linocut print, the "rough" ink).
// Rendered once per page and used everywhere with <use href="#id" />.
export default function Defs() {
  return (
    <svg className="defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="rough" x="-5%" y="-12%" width="110%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75 0.9" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -10 7.1" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
        <filter id="blob" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g" />
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="11" result="w" />
          <feDisplacementMap in="g" in2="w" scale="34" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -10 7.1" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
        <linearGradient id="resin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d0b12" /><stop offset=".42" stopColor="#b3201f" />
          <stop offset=".78" stopColor="#d9601f" /><stop offset="1" stopColor="#e9952f" />
        </linearGradient>
        <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".22" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".36" stopColor="#fff" stopOpacity="0" /><stop offset=".8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".32" />
        </linearGradient>
        <radialGradient id="husk" cx=".36" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffb347" /><stop offset=".5" stopColor="#ee7d16" /><stop offset="1" stopColor="#a8440c" />
        </radialGradient>
        <clipPath id="boardClip"><path d="M110 6 C166 70 198 210 196 345 C194 480 168 596 142 626 Q110 640 78 626 C52 596 26 480 24 345 C22 210 54 70 110 6Z" /></clipPath>
    
        <symbol id="board" viewBox="0 0 220 640">
          <path d="M110 6 C166 70 198 210 196 345 C194 480 168 596 142 626 Q110 640 78 626 C52 596 26 480 24 345 C22 210 54 70 110 6Z" fill="url(#resin)" />
          <g clipPath="url(#boardClip)">
            <path d="M0 0H220V96 Q165 120 110 100 T0 104Z" fill="#f4eedf" />
            <rect x="0" y="262" width="220" height="196" fill="#f4eedf" />
            <rect x="0" y="270" width="220" height="3" fill="#b3122b" />
            <rect x="0" y="447" width="220" height="3" fill="#b3122b" />
            <text x="110" y="398" textAnchor="middle" style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }} fontSize="92" fill="#141210" textLength="152" lengthAdjust="spacingAndGlyphs" filter="url(#rough)">CEYLON</text>
            <text x="110" y="300" textAnchor="middle" style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }} fontSize="21" letterSpacing="6" fill="#b3122b">SURFING</text>
            <text x="110" y="436" textAnchor="middle" style={{ fontFamily: 'var(--font-anton), Impact, sans-serif' }} fontSize="13" textLength="150" lengthAdjust="spacing" fill="#b3122b">SURF CAMP · SRI LANKA</text>
            <rect x="0" y="556" width="220" height="9" fill="#141210" />
            <rect x="0" y="572" width="220" height="4" fill="#141210" />
            <rect x="109" y="0" width="2" height="640" fill="#2a0a08" opacity=".45" />
            <rect x="0" y="0" width="220" height="640" fill="url(#gloss)" />
          </g>
          <circle cx="110" cy="604" r="5" fill="#141210" />
          <circle cx="110" cy="52" r="15" fill="none" stroke="#b3122b" strokeWidth="2.5" />
          <path d="M100 55 q5 -9 10 0 t10 0" fill="none" stroke="#b3122b" strokeWidth="2.5" strokeLinecap="round" />
        </symbol>
    
        {/* the same board seen from the side: thin, nose kicked up, fins under the tail */}
        <clipPath id="sideClip"><path d="M90 8 C107 60 122 170 123 330 C123 480 120 580 113 632 L105 632 C103 560 99 470 99 330 C99 190 99 70 90 8Z" /></clipPath>
        <symbol id="board-side" viewBox="0 0 220 640">
          <path d="M120 508 C150 524 168 566 166 608 C152 588 136 574 119 568Z" fill="#141210" />
          <path d="M121 452 C138 462 148 484 147 506 C139 494 130 487 120 484Z" fill="#141210" />
          <path d="M90 8 C107 60 122 170 123 330 C123 480 120 580 113 632 L105 632 C103 560 99 470 99 330 C99 190 99 70 90 8Z" fill="url(#resin)" />
          <g clipPath="url(#sideClip)">
            <rect x="0" y="0" width="220" height="100" fill="#f4eedf" />
            <rect x="0" y="262" width="220" height="196" fill="#f4eedf" />
            <rect x="0" y="270" width="220" height="3" fill="#b3122b" />
            <rect x="0" y="447" width="220" height="3" fill="#b3122b" />
            <rect x="0" y="556" width="220" height="9" fill="#141210" />
            <rect x="0" y="572" width="220" height="4" fill="#141210" />
            <rect x="100" y="0" width="5" height="640" fill="#fff" opacity=".3" />
            <rect x="116" y="0" width="8" height="640" fill="#000" opacity=".22" />
          </g>
        </symbol>
    
        <symbol id="foamie" viewBox="0 0 220 600">
          <path d="M110 8 C176 26 200 170 198 320 C196 470 176 572 154 590 H66 C44 572 24 470 22 320 C20 170 44 26 110 8Z" fill="#f4eedf" stroke="#141210" strokeWidth="5" />
          <path d="M40 150 H180 M32 200 H188" stroke="#b3122b" strokeWidth="16" />
          <path d="M110 12 V588" stroke="#141210" strokeWidth="2" opacity=".5" />
        </symbol>
        <symbol id="minimal" viewBox="0 0 200 600">
          <path d="M100 6 C150 60 180 200 178 330 C176 460 152 570 132 590 Q100 600 68 590 C48 570 24 460 22 330 C20 200 50 60 100 6Z" fill="#141210" />
          <path d="M100 10 V594" stroke="#f4eedf" strokeWidth="3" />
          <circle cx="100" cy="210" r="26" fill="none" stroke="#f4eedf" strokeWidth="4" />
        </symbol>
        <symbol id="fish" viewBox="0 0 220 480">
          <path d="M110 6 C170 60 200 170 198 270 C196 370 184 440 172 474 L110 432 L48 474 C36 440 24 370 22 270 C20 170 50 60 110 6Z" fill="#b3122b" />
          <path d="M110 10 V430" stroke="#f4eedf" strokeWidth="2.5" opacity=".8" />
          <path d="M36 300 H184" stroke="#f4eedf" strokeWidth="10" />
        </symbol>
        <symbol id="shortboard" viewBox="0 0 180 560">
          <path d="M90 4 C130 90 160 210 158 320 C156 430 140 520 124 548 Q90 558 56 548 C40 520 24 430 22 320 C20 210 50 90 90 4Z" fill="#f4eedf" stroke="#141210" strokeWidth="5" />
          <path d="M26 380 L156 300 V350 L30 430Z" fill="#141210" />
          <path d="M90 10 V552" stroke="#141210" strokeWidth="2" opacity=".5" />
        </symbol>
    
        <symbol id="splat" viewBox="0 0 400 400">
          <g filter="url(#blob)">
            <circle cx="232" cy="168" r="122" />
            <g transform="rotate(38 232 168)">
              <rect x="150" y="250" width="22" height="118" rx="11" /><rect x="194" y="262" width="16" height="88" rx="8" />
              <rect x="234" y="262" width="26" height="140" rx="13" /><rect x="282" y="252" width="14" height="72" rx="7" />
              <rect x="116" y="226" width="14" height="78" rx="7" /><circle cx="203" cy="376" r="7" /><circle cx="291" cy="346" r="5" />
            </g>
            <g transform="rotate(118 232 168)">
              <rect x="200" y="268" width="14" height="52" rx="7" /><rect x="246" y="270" width="18" height="66" rx="9" /><circle cx="255" cy="356" r="5" />
            </g>
            <g transform="rotate(-22 232 168)"><rect x="210" y="270" width="12" height="44" rx="6" /></g>
          </g>
        </symbol>
    
        <symbol id="coconut" viewBox="0 0 300 380">
          <path d="M186 96 L236 4" stroke="#f4eedf" strokeWidth="13" strokeLinecap="round" />
          <path d="M186 96 L236 4" stroke="#b3122b" strokeWidth="13" strokeDasharray="11 13" />
          <path d="M150 62 C232 62 280 128 276 218 C272 310 220 372 150 372 C80 372 28 310 24 218 C20 128 68 62 150 62Z" fill="url(#husk)" />
          <ellipse cx="150" cy="96" rx="74" ry="26" fill="#f6efdc" />
          <ellipse cx="150" cy="99" rx="56" ry="17" fill="#d9ccae" />
          <ellipse cx="150" cy="101" rx="44" ry="11" fill="#bfd9d2" opacity=".85" />
          <path d="M62 190 C56 250 76 310 112 344" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="10" strokeLinecap="round" />
        </symbol>
    
        <symbol id="linocut" viewBox="0 0 400 250">
          <rect width="400" height="250" fill="#141210" />
          <g filter="url(#rough)">
            <circle cx="286" cy="96" r="52" fill="#b3122b" />
            <path d="M0 150 C60 118 110 118 150 146 C182 168 214 164 232 138 C222 180 176 196 132 180 C92 166 46 168 0 190Z" fill="#f4eedf" />
            <path d="M0 206 C80 184 150 214 220 200 S340 178 400 196" fill="none" stroke="#f4eedf" strokeWidth="5" />
            <path d="M0 226 C90 208 170 236 250 220 S350 206 400 218" fill="none" stroke="#f4eedf" strokeWidth="3" />
            <path d="M250 150 H400 M266 164 H400 M300 178 H400" stroke="#b3122b" strokeWidth="4" />
            <path d="M52 120 C50 84 56 56 70 30 M70 30 C52 30 38 38 30 52 M70 30 C84 26 100 32 110 46 M70 30 C60 16 46 12 32 16 M70 30 C80 14 96 10 110 16" fill="none" stroke="#f4eedf" strokeWidth="5" strokeLinecap="round" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}
