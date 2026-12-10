import { cn } from "@/lib/utils";

const P = "var(--primary)";
const SURFACE = "var(--card)";

/**
 * Default cover for a course without its own image: a laptop playing a
 * lesson, with books, a quiz card, a certificate, and a graduation cap. Drawn
 * in the app's primary color so it follows the active theme; place it on a
 * light surface such as `bg-secondary`.
 */
export function CourseCoverIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 180"
      aria-hidden
      focusable="false"
      className={cn("size-full", className)}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Soft backdrop shapes */}
      <circle cx="236" cy="44" r="74" fill={P} fillOpacity="0.07" />
      <circle cx="62" cy="168" r="62" fill={P} fillOpacity="0.06" />
      <g fill={P} fillOpacity="0.18">
        {[0, 1, 2, 3].map((col) =>
          [0, 1, 2].map((row) => (
            <circle
              key={`${col}-${row}`}
              cx={112 + col * 9}
              cy={18 + row * 9}
              r="1.6"
            />
          )),
        )}
      </g>

      {/* Sparkles */}
      <g fill={P} fillOpacity="0.45">
        <path d="M44 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        <path d="M300 88l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
        <path d="M206 16l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" />
      </g>

      {/* Quiz card */}
      <g>
        <rect x="40" y="52" width="46" height="40" rx="6" fill={SURFACE} />
        <rect
          x="40"
          y="52"
          width="46"
          height="40"
          rx="6"
          fill="none"
          stroke={P}
          strokeOpacity="0.25"
        />
        <rect
          x="47"
          y="59"
          width="26"
          height="3.5"
          rx="1.75"
          fill={P}
          fillOpacity="0.4"
        />
        <circle cx="50" cy="71" r="3" fill={P} />
        <path
          d="M48.6 71l1 1 1.8-2"
          fill="none"
          stroke={SURFACE}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="56"
          y="69.5"
          width="22"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        <circle
          cx="50"
          cy="81"
          r="3"
          fill="none"
          stroke={P}
          strokeOpacity="0.35"
        />
        <rect
          x="56"
          y="79.5"
          width="18"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
      </g>

      {/* Books */}
      <g>
        <rect
          x="30"
          y="104"
          width="44"
          height="9"
          rx="2"
          fill={P}
          fillOpacity="0.25"
        />
        <rect
          x="34"
          y="113"
          width="40"
          height="9"
          rx="2"
          fill={P}
          fillOpacity="0.5"
        />
        <rect
          x="28"
          y="122"
          width="48"
          height="10"
          rx="2"
          fill={P}
          fillOpacity="0.85"
        />
        <rect
          x="66"
          y="125"
          width="8"
          height="4"
          rx="1"
          fill={SURFACE}
          fillOpacity="0.8"
        />
        <rect
          x="64"
          y="116"
          width="8"
          height="3"
          rx="1"
          fill={SURFACE}
          fillOpacity="0.7"
        />
      </g>

      {/* Laptop */}
      <g>
        <rect
          x="95"
          y="38"
          width="130"
          height="86"
          rx="8"
          fill={P}
          fillOpacity="0.92"
        />
        <rect x="101" y="44" width="118" height="74" rx="4" fill={SURFACE} />
        {/* Lesson video */}
        <rect
          x="107"
          y="50"
          width="66"
          height="42"
          rx="3"
          fill={P}
          fillOpacity="0.12"
        />
        <circle cx="140" cy="71" r="10" fill={P} />
        <path d="M137 65.5l8 5.5-8 5.5z" fill={SURFACE} />
        {/* Lesson outline */}
        <rect
          x="179"
          y="51"
          width="34"
          height="4"
          rx="2"
          fill={P}
          fillOpacity="0.4"
        />
        <rect
          x="179"
          y="59"
          width="26"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        <rect
          x="179"
          y="65"
          width="30"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        <circle cx="182" cy="76" r="3" fill={P} />
        <rect
          x="188"
          y="74.5"
          width="22"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.25"
        />
        <circle cx="182" cy="85" r="3" fill={P} fillOpacity="0.3" />
        <rect
          x="188"
          y="83.5"
          width="18"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        {/* Progress */}
        <rect
          x="107"
          y="99"
          width="106"
          height="5"
          rx="2.5"
          fill={P}
          fillOpacity="0.12"
        />
        <rect
          x="107"
          y="99"
          width="72"
          height="5"
          rx="2.5"
          fill={P}
          fillOpacity="0.75"
        />
        <rect
          x="107"
          y="109"
          width="40"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        {/* Base */}
        <rect x="80" y="124" width="160" height="9" rx="4.5" fill={P} />
        <rect
          x="145"
          y="124"
          width="30"
          height="3"
          rx="1.5"
          fill={SURFACE}
          fillOpacity="0.5"
        />
      </g>

      {/* Graduation cap */}
      <g>
        <path
          d="M249 33v9c0 5 28 5 28 0v-9l-14 6z"
          fill={P}
          fillOpacity="0.75"
        />
        <path d="M263 18l24 10-24 10-24-10z" fill={P} />
        <path
          d="M283 30v13"
          stroke={P}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="283" cy="45" r="2.4" fill={P} />
      </g>

      {/* Certificate */}
      <g>
        <rect x="246" y="96" width="44" height="32" rx="4" fill={SURFACE} />
        <rect
          x="246"
          y="96"
          width="44"
          height="32"
          rx="4"
          fill="none"
          stroke={P}
          strokeOpacity="0.3"
        />
        <rect
          x="253"
          y="103"
          width="24"
          height="3.5"
          rx="1.75"
          fill={P}
          fillOpacity="0.4"
        />
        <rect
          x="253"
          y="110"
          width="16"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        <rect
          x="253"
          y="116"
          width="12"
          height="3"
          rx="1.5"
          fill={P}
          fillOpacity="0.2"
        />
        <path d="M276 126l-2 8 4-2 4 2-2-8z" fill={P} fillOpacity="0.6" />
        <circle cx="279" cy="120" r="7" fill={P} />
        <path
          d="M276 120l2 2 3.5-3.8"
          fill="none"
          stroke={SURFACE}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
