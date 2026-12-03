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
        {/* Architectural stage card framing the 3-step pipeline */}
        <rect
          className="folio-art-backdrop-card"
          x="36"
          y="20"
          width="488"
          height="400"
          rx="28"
        />
        <rect
          className="folio-art-backdrop-frame"
          x="48"
          y="32"
          width="464"
          height="376"
          rx="22"
        />

        {/* STAGE 1 (Left Intake Arch): Multi-format files (PDF, DOCX, TXT) flow into Folio */}
        <path
          className="folio-art-intake-track folio-draw-path"
          pathLength={1}
          d="M64 218 C62 114, 92 78, 150 112"
        />
        <path
          className="folio-art-track-flow"
          d="M64 218 C62 114, 92 78, 150 112"
        />

        {/* Streaming file-type chips sliding cleanly into the document intake port */}
        <g className="folio-hero-intake-stream">
          <g className="folio-hero-file-token folio-hero-token-1">
            <rect className="folio-art-token-chip" x="-26" y="-13" width="52" height="26" rx="13" />
            <text className="folio-art-token-label" x="0" y="3.5" textAnchor="middle">
              PDF
            </text>
          </g>
          <g className="folio-hero-file-token folio-hero-token-2">
            <rect className="folio-art-token-chip" x="-28" y="-13" width="56" height="26" rx="13" />
            <text className="folio-art-token-label" x="0" y="3.5" textAnchor="middle">
              DOCX
            </text>
          </g>
          <g className="folio-hero-file-token folio-hero-token-3">
            <rect className="folio-art-token-chip" x="-26" y="-13" width="52" height="26" rx="13" />
            <text className="folio-art-token-label" x="0" y="3.5" textAnchor="middle">
              TXT
            </text>
          </g>
        </g>

        {/* Intake entry port on left rim of central document */}
        <circle className="folio-art-intake-port" cx="152" cy="113" r="5" />

        {/* STAGE 2 (Center Hub): Approved document indexed & clause highlighted */}
        <g transform="translate(-8 5) rotate(-3 250 145)">
          <rect
            className="folio-art-sheet-back folio-draw-path"
            pathLength={1}
            x="156"
            y="54"
            width="192"
            height="186"
            rx="12"
          />
        </g>

        <g className="folio-art-pdf-group">
          <path
            className="folio-art-sheet-front folio-draw-path"
            pathLength={1}
            d="M164 50 H318 L348 80 V228 A12 12 0 0 1 336 240 H164 A12 12 0 0 1 152 228 V62 A12 12 0 0 1 164 50 Z"
          />
          <path
            className="folio-art-fold folio-draw-path folio-draw-delay-1"
            pathLength={1}
            d="M318 50 V72 A8 8 0 0 0 326 80 H348"
          />

          {/* Top letterhead accent & cross mark (generic document sheet) */}
          <path
            d="M164 50 H318 V55 H152 V62 A12 12 0 0 1 164 50 Z"
            fill="var(--art-stroke-ink)"
          />
          <rect
            x="170"
            y="63"
            width="15"
            height="15"
            rx="3.5"
            fill="var(--art-badge-bg)"
            stroke="var(--art-stroke-ink)"
            strokeWidth="1.35"
          />
          <path
            d="M177.5 66.5 V74.5 M173.5 70.5 H181.5"
            stroke="var(--art-stroke-ink)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text className="folio-art-doc-brand" x="192" y="71.5">
            CEDAR CLINIC
          </text>
          <line className="folio-art-rule-muted" x1="192" y1="77" x2="254" y2="77" />
          <line className="folio-art-rule-divider" x1="170" y1="86" x2="332" y2="86" />

          {/* Compact 3-column summary rule strip */}
          <rect className="folio-art-summary-box" x="170" y="92" width="162" height="20" rx="3" />
          <line className="folio-art-rule-divider" x1="224" y1="92" x2="224" y2="112" />
          <line className="folio-art-rule-divider" x1="278" y1="92" x2="278" y2="112" />
          <line className="folio-art-rule-muted" x1="177" y1="98.5" x2="210" y2="98.5" />
          <line className="folio-art-rule-strong" x1="177" y1="106" x2="216" y2="106" />
          <line className="folio-art-rule-muted" x1="231" y1="98.5" x2="264" y2="98.5" />
          <line className="folio-art-rule-strong" x1="231" y1="106" x2="270" y2="106" />
          <line className="folio-art-rule-muted" x1="285" y1="98.5" x2="318" y2="98.5" />
          <line className="folio-art-rule-strong" x1="285" y1="106" x2="324" y2="106" />

          {/* Document clauses & tabular figures */}
          <line className="folio-art-rule-strong" x1="172" y1="124" x2="246" y2="124" />
          <line className="folio-art-rule" x1="172" y1="135" x2="282" y2="135" />
          <line className="folio-art-rule-price" x1="302" y1="135" x2="330" y2="135" />

          {/* Highlighted Source Clause (matched passage) */}
          <rect
            className="folio-art-highlight-sweep"
            x="170"
            y="148"
            width="162"
            height="24"
            rx="4"
          />
          <rect
            className="folio-art-highlight-edge"
            x="170"
            y="148"
            width="3.5"
            height="24"
            rx="1.5"
          />
          <line className="folio-art-rule-clay" x1="181" y1="160" x2="288" y2="160" />
          <line className="folio-art-rule-clay" x1="302" y1="160" x2="324" y2="160" />

          <line className="folio-art-rule-strong" x1="172" y1="186" x2="236" y2="186" />
          <line className="folio-art-rule" x1="172" y1="196" x2="276" y2="196" />
          <line className="folio-art-rule-price" x1="302" y1="196" x2="330" y2="196" />

          {/* Small-print footer & page indicator */}
          <line className="folio-art-rule-divider" x1="170" y1="214" x2="332" y2="214" />
          <line className="folio-art-rule-muted" x1="172" y1="225" x2="254" y2="225" />
          <text className="folio-art-doc-page" x="331" y="228" textAnchor="end">
            2 / 2
          </text>
        </g>

        {/* Upper hand guiding the highlighter stylus across the matched passage */}
        <g className="folio-art-hand-pen">
          <g transform="translate(314 156) rotate(-32)">
            <path className="folio-art-pen-tip" d="M0 0 L12 -5 L12 5 Z" />
            <rect className="folio-art-pen-body" x="12" y="-6.5" width="76" height="13" rx="4" />
            <line className="folio-art-pen-stripe" x1="26" y1="-6.5" x2="26" y2="6.5" />
            <rect className="folio-art-pen-cap" x="82" y="-6.5" width="14" height="13" rx="4" />
          </g>
          <path className="folio-art-hand-sleeve" d="M440 48 L484 28 L502 66 L458 86 Z" />
          <path
            className="folio-art-hand"
            d="M454 80 C432 94, 410 106, 388 106 C374 106, 362 100, 354 92 C348 86, 356 76, 368 80 L390 86 C378 76, 372 66, 380 59 C388 52, 404 60, 420 70 C428 64, 434 54, 442 52 Z"
          />
          <path
            className="folio-art-hand-detail"
            d="M384 90 C396 90, 408 88, 418 82 M390 73 C400 76, 410 79, 418 80"
          />
        </g>

        {/* Direct Citation Pipeline: Highlighted line -> p. 2 node -> Chat Answer */}
        <path
          className="folio-art-citation-path folio-draw-path folio-draw-delay-2"
          pathLength={1}
          d="M332 160 C414 160, 444 196, 444 256"
        />
        <circle className="folio-art-citation-node" cx="332" cy="160" r="4" />
        <circle className="folio-art-signal-citation" cx="0" cy="0" r="4.8" />

        {/* "p. 2" source checkpoint on the extraction path */}
        <g className="folio-art-page-chip">
          <rect x="406" y="196" width="48" height="24" rx="12" />
          <text x="430" y="212" textAnchor="middle">
            p. 2
          </text>
        </g>

        {/* STAGE 3 (Lower Right): Shareable Chat / Embedded Widget answering with citation */}
        <g className="folio-art-chat-scene">
          {/* Clean chat window card */}
          <rect
            className="folio-art-device-card"
            x="176"
            y="256"
            width="314"
            height="148"
            rx="14"
          />
          {/* Clinic chat bar + share link indicator */}
          <path
            className="folio-art-chat-header"
            d="M176 270 A14 14 0 0 1 190 256 H476 A14 14 0 0 1 490 270 V284 H176 Z"
          />
          <circle className="folio-art-chat-avatar" cx="196" cy="270" r="6" />
          <line className="folio-art-chat-title" x1="210" y1="270" x2="294" y2="270" />
          <rect className="folio-art-link-pill" x="394" y="261.5" width="80" height="17" rx="8.5" />
          <text className="folio-art-link-text" x="434" y="273" textAnchor="middle">
            /c/clinic
          </text>

          {/* Customer Question Bubble (right-aligned) */}
          <g className="folio-art-question-bubble">
            <rect
              className="folio-art-bubble-question"
              x="298"
              y="293"
              width="174"
              height="26"
              rx="10"
            />
            <circle cx="313" cy="306" r="6" fill="rgba(255,255,255,.2)" />
            <text
              x="313"
              y="309.5"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9"
              fontWeight="700"
              fontFamily="var(--folio-code)"
            >
              ?
            </text>
            <line className="folio-art-bubble-question-line" x1="327" y1="306" x2="458" y2="306" />
          </g>

          {/* Grounded Answer Bubble (left-aligned, amber marker + Source: p. 2) */}
          <g className="folio-art-reply-bubble">
            <rect
              className="folio-art-bubble-answer"
              x="194"
              y="327"
              width="244"
              height="62"
              rx="10"
            />
            <rect
              className="folio-art-highlight-edge"
              x="194"
              y="327"
              width="4"
              height="62"
              rx="2"
            />
            <line className="folio-art-rule-strong" x1="208" y1="341" x2="418" y2="341" />
            <line className="folio-art-rule" x1="208" y1="352" x2="366" y2="352" />
            <g className="folio-art-mini-source-pill">
              <rect className="folio-art-mini-source" x="208" y="362" width="76" height="18" rx="9" />
              <text className="folio-art-mini-source-text" x="246" y="374.5" textAnchor="middle">
                Source: p. 2
              </text>
            </g>
          </g>

          {/* Embedded site chat launcher cue */}
          <g className="folio-art-widget-group">
            <circle className="folio-art-widget-btn" cx="486" cy="392" r="19" />
            <path
              className="folio-art-widget-icon"
              d="M478.5 390.5 C478.5 386.6, 481.9 383.5, 486 383.5 C490.1 383.5, 493.5 386.6, 493.5 390.5 C493.5 394.4, 490.1 397.5, 486 397.5 C484.6 397.5, 483.3 397.1, 482.1 396.5 L478.5 397.5 L479.6 394.2 C478.9 393.1, 478.5 391.8, 478.5 390.5 Z"
            />
          </g>

          {/* Outlined lower-left hand supporting the chat workspace */}
          <path className="folio-art-hand-sleeve" d="M48 394 L92 368 L114 406 L70 430 Z" />
          <path
            className="folio-art-hand"
            d="M84 374 C102 356, 120 342, 134 336 C142 332, 150 339, 146 350 C141 360, 138 368, 142 376 C158 380, 178 382, 194 378 C202 376, 206 384, 198 392 C184 404, 144 412, 108 402 Z"
          />
          <rect className="folio-art-hand" x="166" y="314" width="16" height="12" rx="6" />
          <rect className="folio-art-hand" x="166" y="330" width="17" height="12" rx="6" />
        </g>
      </svg>
    </div>
  )
}
