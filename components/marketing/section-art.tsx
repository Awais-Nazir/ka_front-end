import './section-art.css'

export function StepOneArt() {
  return (
    <svg
      className="folio-step-art folio-step-art-signup"
      viewBox="0 0 220 92"
      fill="none"
      aria-hidden="true"
    >
      {/* Account card */}
      <rect className="folio-art-sheet-front" x="18" y="16" width="142" height="64" rx="10" />
      <circle className="folio-art-badge-inner" cx="42" cy="39" r="10" />
      <circle className="folio-art-rule-strong" cx="42" cy="37" r="3.2" fill="none" />
      <path className="folio-art-badge-icon" d="M36 46 C37.5 42.8, 46.5 42.8, 48 46" />
      <line className="folio-art-rule-strong" x1="62" y1="34" x2="118" y2="34" />
      <line className="folio-art-rule" x1="62" y1="45" x2="136" y2="45" />
      <rect className="folio-art-highlight-sweep" x="32" y="58" width="66" height="10" rx="5" />
      <line className="folio-art-rule-clay" x1="38" y1="63" x2="88" y2="63" />

      {/* Hand + pen tip signing */}
      <g className="folio-step-pen">
        <g transform="translate(106 60) rotate(-30)">
          <path className="folio-art-pen-tip" d="M0 0 L9 -3.5 L9 3.5 Z" />
          <rect className="folio-art-pen-body" x="9" y="-4.5" width="46" height="9" rx="3" />
        </g>
        <path
          className="folio-art-hand"
          d="M174 34 C162 34, 152 40, 146 48 C142 53, 148 59, 155 55 L164 49 C158 56, 158 64, 165 65 C172 66, 182 58, 190 48 L206 42 L198 22 Z"
        />
      </g>

      {/* Round confirmation badge */}
      <g className="folio-step-badge-pop">
        <circle className="folio-art-badge-outer" cx="160" cy="20" r="14" />
        <circle className="folio-art-badge-inner" cx="160" cy="20" r="10" />
        <path className="folio-art-badge-icon" d="M155.5 20.2 L158.6 23.2 L164.8 16.8" />
      </g>
    </svg>
  )
}

export function StepTwoArt() {
  return (
    <svg
      className="folio-step-art folio-step-art-upload"
      viewBox="0 0 220 92"
      fill="none"
      aria-hidden="true"
    >
      {/* Folder / inbox tray */}
      <path
        className="folio-art-sheet-back"
        d="M30 48 L40 34 H92 L100 44 H178 A10 10 0 0 1 188 54 V74 A10 10 0 0 1 178 84 H40 A10 10 0 0 1 30 74 Z"
      />

      {/* Sliding PDF page dropping into the folder */}
      <g className="folio-step-pdf-drop">
        <path
          className="folio-art-sheet-front"
          d="M68 10 H138 L152 24 V66 A6 6 0 0 1 146 72 H68 A6 6 0 0 1 62 66 V16 A6 6 0 0 1 68 10 Z"
        />
        <path className="folio-art-fold" d="M138 10 V20 A4 4 0 0 0 142 24 H152" />
        <line className="folio-art-rule-strong" x1="76" y1="26" x2="116" y2="26" />
        <line className="folio-art-rule" x1="76" y1="38" x2="136" y2="38" />
        <rect className="folio-art-highlight-sweep" x="75" y="46" width="60" height="10" rx="3" />
        <line className="folio-art-rule-clay" x1="80" y1="51" x2="128" y2="51" />
      </g>

      {/* Folder front lip */}
      <path
        className="folio-art-sheet-front"
        d="M28 56 H188 V74 A10 10 0 0 1 178 84 H38 A10 10 0 0 1 28 74 Z"
      />
      <line className="folio-art-rule" x1="48" y1="70" x2="108" y2="70" />

      {/* Floating Lock badge (private by default) */}
      <g className="folio-step-badge-pop">
        <circle className="folio-art-badge-outer" cx="176" cy="28" r="16" />
        <circle className="folio-art-badge-inner-tint" cx="176" cy="28" r="12" />
        <rect className="folio-art-badge-icon" x="170.5" y="27" width="11" height="8" rx="2" />
        <path className="folio-art-badge-icon" d="M172.8 27 V24.5 A3.2 3.2 0 0 1 179.2 24.5 V27" />
      </g>
    </svg>
  )
}

export function PricingLedgerVignette() {
  return (
    <svg
      className="folio-pricing-vignette"
      viewBox="0 0 260 112"
      fill="none"
      aria-hidden="true"
    >
      <rect className="folio-art-backdrop-frame" x="6" y="10" width="248" height="94" rx="14" />
      {/* Mini ledger sheet */}
      <path
        className="folio-art-sheet-front"
        d="M24 22 H132 L144 34 V90 A6 6 0 0 1 138 96 H24 A6 6 0 0 1 18 90 V28 A6 6 0 0 1 24 22 Z"
      />
      <path className="folio-art-fold" d="M132 22 V30 A4 4 0 0 0 136 34 H144" />
      <line className="folio-art-rule-strong" x1="32" y1="38" x2="88" y2="38" />
      <line className="folio-art-rule" x1="32" y1="53" x2="108" y2="53" />
      <line className="folio-art-rule-price" x1="118" y1="53" x2="132" y2="53" />
      <rect className="folio-art-highlight-sweep" x="30" y="62" width="104" height="14" rx="3" />
      <line className="folio-art-rule-clay" x1="36" y1="69" x2="98" y2="69" />
      <line className="folio-art-rule-clay" x1="116" y1="69" x2="128" y2="69" />
      <line className="folio-art-rule-muted" x1="32" y1="84" x2="86" y2="84" />

      {/* Connecting thread to round lock/seal badge */}
      <path className="folio-art-track" d="M144 62 C166 62, 174 56, 192 56" />
      <path className="folio-art-track-flow" d="M144 62 C166 62, 174 56, 192 56" />
      <circle className="folio-vignette-signal" cx="0" cy="0" r="3.8" />
      <g className="folio-vignette-float">
        <g className="folio-vignette-seal">
          <circle className="folio-art-badge-outer" cx="212" cy="56" r="22" />
          <circle className="folio-art-badge-inner" cx="212" cy="56" r="16" />
          <path className="folio-art-badge-icon" d="M206 56.5 L210 60.5 L218.5 51.5" />
        </g>
      </g>
    </svg>
  )
}

export function FaqStationeryVignette() {
  return (
    <svg
      className="folio-faq-vignette"
      viewBox="0 0 240 104"
      fill="none"
      aria-hidden="true"
    >
      {/* Envelope & note card */}
      <rect className="folio-art-sheet-back" x="14" y="28" width="132" height="64" rx="10" />
      <g className="folio-faq-note-sheet">
        <path className="folio-art-sheet-front" d="M26 16 H134 V68 H26 Z" />
        <line className="folio-art-rule-strong" x1="40" y1="30" x2="96" y2="30" />
        <line className="folio-art-rule" x1="40" y1="42" x2="116" y2="42" />
        <rect className="folio-art-highlight-sweep" x="38" y="50" width="70" height="10" rx="3" />
        <line className="folio-art-rule-clay" x1="43" y1="55" x2="98" y2="55" />
      </g>
      <path
        className="folio-art-sheet-front"
        d="M14 34 L80 68 L146 34 V82 A10 10 0 0 1 136 92 H24 A10 10 0 0 1 14 82 Z"
      />
      <path className="folio-art-track" d="M146 56 C168 56, 172 48, 186 48" />
      <path className="folio-art-track-flow" d="M146 56 C168 56, 172 48, 186 48" />
      <circle className="folio-vignette-signal folio-vignette-signal-chat" cx="0" cy="0" r="3.6" />
      <g className="folio-vignette-float-alt">
        <g className="folio-vignette-chat-badge">
          <circle className="folio-art-badge-outer" cx="204" cy="48" r="19" />
          <circle className="folio-art-badge-inner-tint" cx="204" cy="48" r="14" />
          <path
            className="folio-art-badge-icon"
            d="M197 44 H211 V53 H202 L198 56 V53 H197 Z"
          />
        </g>
      </g>
    </svg>
  )
}
