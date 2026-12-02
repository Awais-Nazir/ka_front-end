import './hero-illustration.css'

export function HeroIllustration() {
  return (
    <div className="folio-hero-art" aria-hidden="true">
      <svg
        className="folio-hero-svg"
        viewBox="0 0 560 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Architectural drafting card behind the scene */}
        <rect
          className="folio-art-backdrop-card"
          x="56"
          y="28"
          width="448"
          height="368"
          rx="28"
        />
        <rect
          className="folio-art-backdrop-frame"
          x="68"
          y="40"
          width="424"
          height="344"
          rx="22"
        />

        {/* Continuous flow tracks connecting lock -> PDF -> link / browser */}
        <path
          className="folio-art-track folio-draw-path folio-draw-delay-1"
          pathLength={1}
          d="M92 128 C92 76, 134 68, 178 86"
        />
        <path
          className="folio-art-track-flow"
          d="M92 128 C92 76, 134 68, 178 86"
        />
        <path
          className="folio-art-track folio-draw-path folio-draw-delay-2"
          pathLength={1}
          d="M362 126 C424 126, 468 134, 468 176 L468 228 C468 258, 444 274, 418 282"
        />
        <path
          className="folio-art-track-flow folio-art-track-flow-reverse"
          d="M362 126 C424 126, 468 134, 468 176 L468 228 C468 258, 444 274, 418 282"
        />

        {/* Central PDF stacked back sheet */}
        <g transform="translate(-8 6) rotate(-3.5 268 168)">
          <rect
            className="folio-art-sheet-back folio-draw-path"
            pathLength={1}
            x="174"
            y="58"
            width="186"
            height="220"
            rx="12"
          />
        </g>

        {/* Central PDF front policy page with folded corner and price rows */}
        <g className="folio-art-pdf-group">
          <path
            className="folio-art-sheet-front folio-draw-path"
            pathLength={1}
            d="M178 54 H334 L364 84 V266 A12 12 0 0 1 352 278 H178 A12 12 0 0 1 166 266 V66 A12 12 0 0 1 178 54 Z"
          />
          <path
            className="folio-art-fold folio-draw-path folio-draw-delay-1"
            pathLength={1}
            d="M334 54 V76 A8 8 0 0 0 342 84 H364"
          />

          {/* Clinic letterhead with logo cross, title bars, and PDF mark */}
          <path
            d="M178 54 H334 L334 59 H166 V66 A12 12 0 0 1 178 54 Z"
            fill="var(--art-stroke-ink)"
          />
          <rect
            x="184"
            y="67"
            width="16"
            height="16"
            rx="3.5"
            fill="var(--art-badge-bg)"
            stroke="var(--art-stroke-ink)"
            strokeWidth="1.35"
          />
          <path
            d="M192 70.5 V79.5 M187.5 75 H196.5"
            stroke="var(--art-stroke-ink)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text className="folio-art-doc-brand" x="206" y="75.5">
            CEDAR CLINIC
          </text>
          <line className="folio-art-rule-muted" x1="206" y1="81" x2="268" y2="81" />
          <rect
            className="folio-art-pill-soft"
            x="294"
            y="67"
            width="34"
            height="16"
            rx="4"
          />
          <text className="folio-art-label-xs" x="311" y="78" textAnchor="middle">
            PDF
          </text>
          <line className="folio-art-rule-divider" x1="184" y1="91" x2="346" y2="91" />

          {/* Tabular fee & notice summary band */}
          <rect className="folio-art-summary-box" x="184" y="97" width="162" height="22" rx="3" />
          <line className="folio-art-rule-divider" x1="238" y1="97" x2="238" y2="119" />
          <line className="folio-art-rule-divider" x1="292" y1="97" x2="292" y2="119" />
          <line className="folio-art-rule-muted" x1="191" y1="104" x2="224" y2="104" />
          <line className="folio-art-rule-strong" x1="191" y1="112" x2="230" y2="112" />
          <line className="folio-art-rule-muted" x1="245" y1="104" x2="278" y2="104" />
          <line className="folio-art-rule-strong" x1="245" y1="112" x2="284" y2="112" />
          <line className="folio-art-rule-muted" x1="299" y1="104" x2="332" y2="104" />
          <line className="folio-art-rule-strong" x1="299" y1="112" x2="338" y2="112" />

          {/* Ruled policy & schedule rows */}
          <line className="folio-art-rule-strong" x1="186" y1="130" x2="256" y2="130" />
          <line className="folio-art-rule" x1="186" y1="140" x2="294" y2="140" />
          <line className="folio-art-rule-price" x1="316" y1="140" x2="344" y2="140" />

          {/* Signature Source Highlight sweep across the target price/deposit line */}
          <rect
            className="folio-art-highlight-sweep"
            x="184"
            y="151"
            width="162"
            height="22"
            rx="4"
          />
          <rect
            className="folio-art-highlight-edge"
            x="184"
            y="151"
            width="3"
            height="22"
            rx="1.5"
          />
          <line className="folio-art-rule-clay" x1="194" y1="162" x2="306" y2="162" />
          <line className="folio-art-rule-clay" x1="320" y1="162" x2="340" y2="162" />

          <line className="folio-art-rule-strong" x1="186" y1="188" x2="246" y2="188" />
          <line className="folio-art-rule" x1="186" y1="198" x2="290" y2="198" />
          <line className="folio-art-rule-price" x1="316" y1="198" x2="344" y2="198" />

          <line className="folio-art-rule" x1="186" y1="218" x2="268" y2="218" />
          <line className="folio-art-rule-price" x1="312" y1="218" x2="344" y2="218" />

          {/* Small print footer and page number on sheet */}
          <line className="folio-art-rule-divider" x1="184" y1="244" x2="346" y2="244" />
          <line className="folio-art-rule-muted" x1="186" y1="256" x2="270" y2="256" />
          <text className="folio-art-doc-page" x="345" y="259" textAnchor="end">
            2 / 2
          </text>
        </g>

        {/* Citation thread from highlighted PDF clause through p. 2 chip into phone reply */}
        <path
          className="folio-art-citation-path folio-draw-path folio-draw-delay-2"
          pathLength={1}
          d="M272 173 C284 202, 294 232, 266 254 C244 272, 224 282, 200 322"
        />
        <circle className="folio-art-citation-node" cx="272" cy="173" r="4" />
        <circle className="folio-art-signal-citation" cx="0" cy="0" r="4.5" />
        <circle className="folio-art-signal-share" cx="0" cy="0" r="4" />

        {/* "p. 2" page chip on the citation arc */}
        <g className="folio-art-page-chip">
          <rect x="260" y="232" width="48" height="24" rx="12" />
          <text x="284" y="248" textAnchor="middle">
            p. 2
          </text>
        </g>

        {/* Upper hand guiding the highlighter pen across the PDF line */}
        <g className="folio-art-hand-pen">
          {/* Pen body and clay nib angled onto line */}
          <g transform="translate(328 158) rotate(-32)">
            <path
              className="folio-art-pen-tip"
              d="M0 0 L12 -5 L12 5 Z"
            />
            <rect
              className="folio-art-pen-body"
              x="12"
              y="-6.5"
              width="76"
              height="13"
              rx="4"
            />
            <line className="folio-art-pen-stripe" x1="26" y1="-6.5" x2="26" y2="6.5" />
            <rect
              className="folio-art-pen-cap"
              x="82"
              y="-6.5"
              width="14"
              height="13"
              rx="4"
            />
          </g>
          {/* Stylized upper hand holding the highlighter */}
          <path
            className="folio-art-hand-sleeve"
            d="M454 50 L498 30 L516 68 L472 88 Z"
          />
          <path
            className="folio-art-hand"
            d="M468 82 C446 96, 424 108, 402 108 C388 108, 376 102, 368 94 C362 88, 370 78, 382 82 L404 88 C392 78, 386 68, 394 61 C402 54, 418 62, 434 72 C442 66, 448 56, 456 54 Z"
          />
          <path
            className="folio-art-hand-detail"
            d="M398 92 C410 92, 422 90, 432 84 M404 75 C414 78, 424 81, 432 82"
          />
        </g>

        {/* Lower hand cradling the smartphone with customer question & cited reply */}
        <g className="folio-art-phone-scene">
          {/* Smartphone frame */}
          <rect
            className="folio-art-device"
            x="92"
            y="224"
            width="136"
            height="184"
            rx="22"
          />
          <rect
            className="folio-art-screen"
            x="100"
            y="234"
            width="120"
            height="164"
            rx="14"
          />
          <line className="folio-art-speaker" x1="146" y1="242" x2="174" y2="242" />

          {/* Phone chat header */}
          <rect className="folio-art-chat-header" x="106" y="252" width="108" height="22" rx="6" />
          <circle className="folio-art-chat-avatar" cx="118" cy="263" r="5" />
          <line className="folio-art-chat-title" x1="128" y1="263" x2="172" y2="263" />

          {/* Customer question bubble */}
          <rect
            className="folio-art-bubble-question"
            x="132"
            y="282"
            width="78"
            height="24"
            rx="9"
          />
          <line className="folio-art-bubble-question-line" x1="142" y1="294" x2="198" y2="294" />

          {/* Assistant answer bubble pointing back to p. 2 */}
          <g className="folio-art-reply-bubble">
            <rect
              className="folio-art-bubble-answer"
              x="110"
              y="314"
              width="94"
              height="48"
              rx="10"
            />
            <rect
              className="folio-art-highlight-edge"
              x="110"
              y="314"
              width="3.5"
              height="48"
              rx="1.5"
            />
            <line className="folio-art-rule-strong" x1="122" y1="326" x2="188" y2="326" />
            <line className="folio-art-rule" x1="122" y1="335" x2="174" y2="335" />
            <g className="folio-art-mini-source-pill">
              <rect className="folio-art-mini-source" x="122" y="342" width="38" height="14" rx="7" />
              <text className="folio-art-mini-source-text" x="141" y="352" textAnchor="middle">p. 2</text>
            </g>
          </g>

          {/* Stylized lower hand cradling the phone */}
          <path
            className="folio-art-hand-sleeve"
            d="M22 396 L64 366 L88 402 L48 430 Z"
          />
          <path
            className="folio-art-hand"
            d="M58 370 C74 352, 86 340, 94 334 C100 329, 108 336, 104 348 C99 360, 96 368, 98 378 C110 384, 134 388, 152 384 C162 382, 168 390, 160 398 C148 408, 114 416, 86 406 Z"
          />
          {/* Fingers gently wrapping the right edge of the phone */}
          <rect className="folio-art-hand" x="218" y="302" width="18" height="13" rx="6.5" />
          <rect className="folio-art-hand" x="219" y="319" width="20" height="13" rx="6.5" />
          <rect className="folio-art-hand" x="218" y="336" width="17" height="13" rx="6.5" />
        </g>

        {/* Browser window + embedded website chat bubble (bottom right) */}
        <g className="folio-art-browser-group">
          <rect
            className="folio-art-device"
            x="324"
            y="282"
            width="162"
            height="108"
            rx="12"
          />
          <path
            className="folio-art-browser-bar"
            d="M324 294 A12 12 0 0 1 336 282 H474 A12 12 0 0 1 486 294 V304 H324 Z"
          />
          <circle className="folio-art-window-ctrl" cx="340" cy="293" r="2.8" />
          <circle className="folio-art-window-ctrl" cx="350" cy="293" r="2.8" />
          <circle className="folio-art-window-ctrl" cx="360" cy="293" r="2.8" />
          <rect className="folio-art-url-bar" x="374" y="288" width="94" height="10" rx="5" />

          {/* Faint website lines inside browser */}
          <line className="folio-art-rule-strong" x1="342" y1="324" x2="424" y2="324" />
          <line className="folio-art-rule" x1="342" y1="340" x2="438" y2="340" />
          <line className="folio-art-rule-muted" x1="342" y1="354" x2="404" y2="354" />

          {/* Floating round website chat widget button */}
          <g className="folio-art-widget-group">
            <circle className="folio-art-widget-btn" cx="466" cy="370" r="20" />
            <path
              className="folio-art-widget-icon"
              d="M458 368.5 C458 364.4, 461.6 361, 466 361 C470.4 361, 474 364.4, 474 368.5 C474 372.6, 470.4 376, 466 376 C464.5 376, 463.1 375.6, 461.9 374.9 L458 376 L459.2 372.5 C458.4 371.3, 458 370, 458 368.5 Z"
            />
          </g>
        </g>

        {/* Floating round icon badge: Private lock (top left) */}
        <g className="folio-art-badge folio-art-float-slow">
          <circle className="folio-art-badge-outer" cx="88" cy="128" r="25" />
          <circle className="folio-art-badge-inner" cx="88" cy="128" r="19" />
          <rect className="folio-art-badge-icon" x="80.5" y="126.5" width="15" height="11" rx="2.5" />
          <path className="folio-art-badge-icon" d="M83.5 126.5 V123 A4.5 4.5 0 0 1 92.5 123 V126.5" />
        </g>

        {/* Floating round icon badge: Shareable link (top right) */}
        <g className="folio-art-badge folio-art-float-alt">
          <circle className="folio-art-badge-outer" cx="466" cy="176" r="24" />
          <circle className="folio-art-badge-inner-tint" cx="466" cy="176" r="18" />
          <path
            className="folio-art-badge-icon"
            d="M462 179 L459.5 181.5 A3.5 3.5 0 0 1 454.5 176.5 L458.5 172.5 A3.5 3.5 0 0 1 463.5 172.5 M470 173 L472.5 170.5 A3.5 3.5 0 0 1 477.5 175.5 L473.5 179.5 A3.5 3.5 0 0 1 468.5 179.5 M462.5 179.5 L469.5 172.5"
          />
        </g>

        {/* Floating WhatsApp-style speech bubble badge above browser */}
        <g transform="translate(6 -20)">
          <g className="folio-art-badge folio-art-float-mid">
            <path
              className="folio-art-badge-outer-sage"
              d="M457.6 261.5 A19 19 0 1 1 464.5 268.5 L455 271 Z"
            />
            <path
              className="folio-art-badge-icon"
              d="M468.5 247.2 C468.5 246.2, 469.3 245.5, 470.2 245.5 C470.8 245.5, 471.3 245.9, 471.6 246.5 L472.3 248.2 C472.5 248.7, 472.4 249.3, 472 249.7 L471.2 250.5 C472 252, 473.1 253.1, 474.6 253.9 L475.4 253.1 C475.8 252.7, 476.4 252.6, 476.9 252.8 L478.6 253.5 C479.2 253.8, 479.6 254.3, 479.6 254.9 C479.6 255.8, 478.8 256.6, 477.8 256.6 C472.7 256.6, 468.5 252.4, 468.5 247.2 Z"
            />
          </g>
        </g>
      </svg>
    </div>
  )
}
