/**
 * SVG liquid-distortion filters for water/refraction effects.
 *
 * `#luna-liquid` (strong) and `#luna-liquid-soft` (subtle) displace source
 * pixels with animated feTurbulence — applied ONLY to decorative layers
 * via `.liquid-distort` / `.liquid-distort-soft` in globals.css, never to
 * text or controls. Rendered once near the app root; zero-size, inert.
 */
export function LiquidFilters() {
  return (
    <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute h-0 w-0" role="presentation">
      <defs>
        <filter id="luna-liquid" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="2" seed="7" result="noise">
            <animate
              attributeName="baseFrequency"
              dur="14s"
              values="0.011 0.017; 0.016 0.010; 0.011 0.017"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="luna-liquid-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.021" numOctaves="2" seed="11" result="noise">
            <animate
              attributeName="baseFrequency"
              dur="18s"
              values="0.014 0.021; 0.019 0.013; 0.014 0.021"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
