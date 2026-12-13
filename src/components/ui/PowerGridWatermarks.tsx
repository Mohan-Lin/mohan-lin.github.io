/**
 * Subtle power-system single-line diagram, rotor-angle swing waveform,
 * iso-probability contour, and Bayesian posterior PDF vector watermarks.
 */

function buildGaussianPath(
  mu: number,
  sigma: number,
  amp: number,
  xStart: number,
  xEnd: number,
  steps: number,
  y0: number,
  closeArea: boolean
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const z = (x - mu) / sigma;
    const y = y0 - amp * Math.exp(-0.5 * z * z);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  if (closeArea) {
    pts.push(`L ${xEnd.toFixed(2)} ${y0.toFixed(2)}`);
    pts.push(`L ${xStart.toFixed(2)} ${y0.toFixed(2)} Z`);
  }
  return pts.join(' ');
}

const PDF_BASELINE_Y = 126;
const PDF_PRIOR_PATH = buildGaussianPath(214, 44, 46, 54, 286, 90, PDF_BASELINE_Y, false);
const PDF_INTERMEDIATE_PATH = buildGaussianPath(224, 29, 70, 94, 286, 90, PDF_BASELINE_Y, false);
const PDF_POSTERIOR_PATH = buildGaussianPath(236, 17, 94, 145, 286, 90, PDF_BASELINE_Y, false);
const PDF_POSTERIOR_AREA = buildGaussianPath(236, 17, 94, 145, 286, 90, PDF_BASELINE_Y, true);

const GRID_X = [18, 36, 54, 72, 90, 108, 126, 144, 162, 180, 198, 216, 234, 252, 270];
const GRID_Y = [18, 36, 54, 72, 90, 108, 126];

export function HeaderPowerContourWatermark() {
  return (
    <svg
      className="pointer-events-none select-none absolute inset-0 h-full w-full z-0 text-[#1e3a5f] dark:text-sky-300"
      viewBox="0 0 1280 80"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="header-power-mask-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="0.12" />
          <stop offset="14%" stopColor="white" stopOpacity="0.92" />
          <stop offset="52%" stopColor="white" stopOpacity="1" />
          <stop offset="86%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0.28" />
        </linearGradient>
        <mask id="header-power-contour-mask">
          <rect x="0" y="0" width="1280" height="80" fill="url(#header-power-mask-grad)" />
        </mask>
      </defs>

      <g mask="url(#header-power-contour-mask)" fill="none">
        {/* Flowing phase-portrait / equipotential isolines */}
        <path
          d="M 155 68 C 255 58, 290 20, 385 16 C 495 12, 565 56, 685 50 C 815 44, 935 16, 1240 28"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.09"
        />
        <path
          d="M 175 76 C 275 64, 310 28, 405 23 C 512 18, 582 62, 702 56 C 835 50, 955 24, 1255 36"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.075"
        />
        <path
          d="M 205 9 C 315 6, 440 66, 585 63 C 735 60, 865 20, 1140 10"
          className="text-[#06b6d4] dark:text-cyan-400"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeOpacity="0.17"
        />

        {/* Nested Iso-Probability / Lyapunov Stability Region Contours */}
        <ellipse
          cx="355"
          cy="40"
          rx="132"
          ry="33"
          transform="rotate(-4 355 40)"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.09"
        />
        <ellipse
          cx="357"
          cy="40"
          rx="102"
          ry="25"
          transform="rotate(-4 357 40)"
          className="text-[#06b6d4] dark:text-cyan-400"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeOpacity="0.18"
          strokeDasharray="4 3"
        />
        <ellipse
          cx="359"
          cy="40"
          rx="74"
          ry="18"
          transform="rotate(-4 359 40)"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeOpacity="0.1"
        />
        <ellipse
          cx="361"
          cy="40"
          rx="44"
          ry="10.5"
          transform="rotate(-4 361 40)"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.095"
        />

        {/* IEEE Power-System Single-Line Diagram (SLD): Generator -> Bus 1 -> Transformer -> Bus 2 -> Double Circuit -> Bus 3 */}
        <g stroke="currentColor" strokeOpacity="0.16" strokeLinecap="round" strokeLinejoin="round">
          {/* Synchronous Generator (G~) */}
          <circle cx="224" cy="42" r="10.5" strokeWidth="1.25" />
          <path d="M 218 42 Q 221 36.5 224 42 T 230 42" strokeWidth="1.15" />
          <line x1="234.5" y1="42" x2="245" y2="42" strokeWidth="1.15" />

          {/* Bus 1 */}
          <line x1="245" y1="26" x2="245" y2="58" strokeWidth="2.3" />

          {/* Feeder to Step-Up Two-Winding Transformer */}
          <line x1="245" y1="42" x2="255" y2="42" strokeWidth="1.15" />
          <circle cx="262" cy="42" r="7" strokeWidth="1.15" />
          <circle cx="272" cy="42" r="7" strokeWidth="1.15" />
          <line x1="279" y1="42" x2="289" y2="42" strokeWidth="1.15" />

          {/* Bus 2 */}
          <line x1="289" y1="24" x2="289" y2="60" strokeWidth="2.3" />

          {/* Double-Circuit Transmission Corridor */}
          <line x1="289" y1="35" x2="348" y2="35" strokeWidth="1.05" />
          <rect x="348" y="32" width="16" height="6" rx="1" strokeWidth="1.05" />
          <line x1="364" y1="35" x2="428" y2="35" strokeWidth="1.05" />
          {/* Power-flow chevron on upper line */}
          <path d="M 320 32.5 L 325 35 L 320 37.5" strokeWidth="1" />

          <line x1="289" y1="49" x2="428" y2="49" strokeWidth="1.05" />
          <path d="M 392 46.5 L 397 49 L 392 51.5" strokeWidth="1" />

          {/* Renewable Wind / IBR Feeder Branch */}
          <circle cx="396" cy="15" r="2.2" strokeWidth="1" />
          <path d="M 396 15 L 390 10 M 396 15 L 403 13 M 396 15 L 394 22" strokeWidth="1" />
          <line x1="396" y1="17.2" x2="396" y2="27" strokeWidth="1" />
          <path d="M 396 27 L 428 27" strokeWidth="1" />

          {/* Bus 3 */}
          <line x1="428" y1="25" x2="428" y2="59" strokeWidth="2.3" />
        </g>

        {/* Post-fault Damped Rotor-Angle Transient Stability Swing Waveform delta(t) */}
        <line
          x1="428"
          y1="42"
          x2="605"
          y2="42"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.11"
          strokeDasharray="2.5 2.5"
        />
        <path
          d="M 428 42 C 443 15, 459 65, 475 42 C 490 25, 506 55, 522 42 C 536 33, 552 47, 568 42 L 598 42"
          className="text-[#06b6d4] dark:text-cyan-400"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeOpacity="0.25"
          strokeLinecap="round"
        />

        {/* Subtle Secondary Grid Node on Right */}
        <g stroke="currentColor" strokeOpacity="0.12" strokeLinecap="round">
          <line x1="948" y1="40" x2="980" y2="40" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="980" y1="26" x2="980" y2="54" strokeWidth="2" />
          <line x1="980" y1="34" x2="1014" y2="34" strokeWidth="1" />
          <line x1="980" y1="46" x2="1010" y2="46" strokeWidth="1" />
        </g>

        {/* Scientific '+' Coordinate Fiducials */}
        <g stroke="currentColor" strokeWidth="1" strokeOpacity="0.13">
          <path d="M 212 18 H 218 M 215 15 V 21" />
          <path d="M 538 64 H 544 M 541 61 V 67" />
          <path d="M 884 18 H 890 M 887 15 V 21" />
        </g>
      </g>
    </svg>
  );
}

export function ResearchPowerPdfWatermark() {
  return (
    <svg
      className="pointer-events-none select-none absolute inset-0 h-full w-full z-0 text-[#1e3a5f] dark:text-sky-300"
      viewBox="0 0 289 138"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="research-posterior-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Fine 18px coordinate grid */}
      <g stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.045">
        {GRID_X.map((gx) => (
          <line key={`gx-${gx}`} x1={gx} y1="0" x2={gx} y2="138" />
        ))}
        {GRID_Y.map((gy) => (
          <line key={`gy-${gy}`} x1="0" y1={gy} x2="289" y2={gy} />
        ))}
      </g>

      {/* Baseline */}
      <line
        x1="12"
        y1={PDF_BASELINE_Y}
        x2="282"
        y2={PDF_BASELINE_Y}
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.11"
      />

      {/* Bayesian Prior -> Intermediate -> Posterior Probability Density Curves */}
      <path d={PDF_POSTERIOR_AREA} fill="url(#research-posterior-fill)" stroke="none" />
      <path
        d={PDF_PRIOR_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.15"
        strokeDasharray="3.5 3"
      />
      <path
        d={PDF_INTERMEDIATE_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.16"
      />
      <path
        d={PDF_POSTERIOR_PATH}
        fill="none"
        className="text-[#06b6d4] dark:text-cyan-400"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.32"
      />
      <line
        x1="236"
        y1="32"
        x2="236"
        y2={PDF_BASELINE_Y}
        className="text-[#0891b2] dark:text-cyan-400"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.24"
        strokeDasharray="2 2"
      />
      <circle
        cx="236"
        cy="32"
        r="2.2"
        className="text-[#06b6d4] dark:text-cyan-400"
        fill="currentColor"
        fillOpacity="0.36"
      />

      {/* Mini IEEE Power-System Bus-Generator-Transformer Feeder Motif in Upper-Right */}
      <g
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Generator (~) */}
        <circle cx="218" cy="21" r="6.2" strokeWidth="1.05" />
        <path d="M 214.5 21 Q 216.2 17.5 218 21 T 221.5 21" strokeWidth="0.95" />
        <line x1="224.2" y1="21" x2="232" y2="21" strokeWidth="1" />
        {/* Bus A */}
        <line x1="232" y1="13" x2="232" y2="29" strokeWidth="1.8" />
        {/* Two-winding transformer */}
        <line x1="232" y1="21" x2="239" y2="21" strokeWidth="1" />
        <circle cx="243.5" cy="21" r="4.5" strokeWidth="1" />
        <circle cx="249.5" cy="21" r="4.5" strokeWidth="1" />
        <line x1="254" y1="21" x2="262" y2="21" strokeWidth="1" />
        {/* Bus B & feeder down to baseline */}
        <line x1="262" y1="13" x2="262" y2="29" strokeWidth="1.8" />
        <line x1="262" y1="21" x2="275" y2="21" strokeWidth="1" />
        <line x1="275" y1="21" x2="275" y2={PDF_BASELINE_Y} strokeWidth="0.95" strokeDasharray="2.5 2.5" />
      </g>
    </svg>
  );
}
