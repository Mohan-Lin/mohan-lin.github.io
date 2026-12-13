/**
 * Subtle iso-probability contour and Bayesian posterior PDF vector watermarks.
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
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="header-power-mask-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="17%" stopColor="white" stopOpacity="0" />
          <stop offset="28%" stopColor="white" stopOpacity="0.88" />
          <stop offset="46%" stopColor="white" stopOpacity="0.95" />
          <stop offset="60%" stopColor="white" stopOpacity="0.22" />
          <stop offset="100%" stopColor="white" stopOpacity="0.12" />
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
          strokeOpacity="0.08"
        />
        <path
          d="M 175 76 C 275 64, 310 28, 405 23 C 512 18, 582 62, 702 56 C 835 50, 955 24, 1255 36"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.07"
        />
        <path
          d="M 205 9 C 315 6, 440 66, 585 63 C 735 60, 865 20, 1140 10"
          className="text-[#06b6d4] dark:text-cyan-400"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeOpacity="0.15"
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
          strokeOpacity="0.08"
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
          strokeOpacity="0.15"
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
          strokeOpacity="0.085"
        />
        <ellipse
          cx="361"
          cy="40"
          rx="44"
          ry="10.5"
          transform="rotate(-4 361 40)"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.08"
        />

        {/* Scientific '+' Coordinate Fiducials */}
        <g stroke="currentColor" strokeWidth="1" strokeOpacity="0.10">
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
    </svg>
  );
}
