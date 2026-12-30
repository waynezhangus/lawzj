const C = 200;
const HQ = { x: C, y: 338 };

/** Dots on two rings, leaving a gap at the bottom for the headquarters. */
const NODES = Array.from({ length: 20 }, (_, i) => {
  const angle = ((116 + (i * 308) / 19) * Math.PI) / 180;
  const radius = i % 2 ? 108 : 158;
  return {
    x: Math.round(C + radius * Math.cos(angle)),
    y: Math.round(C + radius * Math.sin(angle)),
  };
});

interface NetworkDiagramProps {
  /** Dalian, at the centre. */
  city: string;
  headquarters: string;
}

/**
 * Dalian linked to the headquarters and to the firm's other offices. The dots
 * are an illustration, not a map or an exact count.
 */
export default function NetworkDiagram({ city, headquarters }: NetworkDiagramProps) {
  return (
    <div
      data-pause-offscreen
      className="relative isolate overflow-hidden rounded-4xl bg-brand-900 p-4 shadow-2xl shadow-brand-900/20 sm:p-6"
    >
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 size-96 -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(121_163_185/0.35),transparent)]"
      />
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`${city} – ${headquarters}`}
        className="mx-auto block w-full max-w-lg"
      >
        {[108, 158].map(r => (
          <circle
            key={r}
            cx={C}
            cy={C}
            r={r}
            fill="none"
            stroke="rgb(175 206 221 / 0.18)"
            strokeDasharray="2 7"
          />
        ))}
        {NODES.map((node, i) => (
          <g key={i}>
            <line
              x1={C}
              y1={C}
              x2={node.x}
              y2={node.y}
              stroke="rgb(175 206 221 / 0.28)"
              strokeDasharray="3 11"
              className="svg-flow"
            />
            <circle cx={node.x} cy={node.y} r="8" fill="#79a3b9" fillOpacity="0.16" />
            <circle cx={node.x} cy={node.y} r="3" fill="#afcedd" />
          </g>
        ))}

        <line x1={C} y1={C} x2={HQ.x} y2={HQ.y} stroke="#dfeef6" strokeOpacity="0.7" />
        <circle cx={HQ.x} cy={HQ.y} r="15" fill="#dfeef6" fillOpacity="0.16" />
        <circle cx={HQ.x} cy={HQ.y} r="6" fill="#dfeef6" />
        <text x={HQ.x} y={HQ.y + 34} textAnchor="middle" fontSize="13" fill="#dfeef6">
          {headquarters}
        </text>

        <circle
          cx={C}
          cy={C}
          r="44"
          fill="none"
          stroke="#dfeef6"
          strokeOpacity="0.8"
          className="svg-halo"
        />
        <circle cx={C} cy={C} r="44" fill="#f2f8fb" />
        <text
          x={C}
          y={C + 8}
          textAnchor="middle"
          className="heading"
          fontSize={city.length > 4 ? 24 : 26}
          fill="#153154"
        >
          {city}
        </text>
      </svg>
    </div>
  );
}
