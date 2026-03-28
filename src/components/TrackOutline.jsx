export default function TrackOutline({ points }) {
  if (!points.length) return null
  const pts = points.map(p => `${p.nx.toFixed(1)},${p.ny.toFixed(1)}`).join(' ')

  return (
    <g>
      {/* Outer glow */}
      <polyline
        points={pts}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Track surface */}
      <polyline
        points={pts}
        fill="none"
        stroke="#2e2e3e"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Track border highlight */}
      <polyline
        points={pts}
        fill="none"
        stroke="#4a4a5e"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0 0"
        opacity="0.5"
      />
      {/* Centerline dashes */}
      <polyline
        points={pts}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="12 20"
      />
    </g>
  )
}
