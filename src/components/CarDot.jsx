import { getTeamColor } from '../utils/teamColors'

const TRANSITION = 'cx 0.35s linear, cy 0.35s linear'

export default function CarDot({ driver, nx, ny }) {
  const color = getTeamColor(driver)
  const cx = nx.toFixed(1)
  const cy = ny.toFixed(1)

  return (
    <g>
      {/* Glow halo */}
      <circle
        cx={cx}
        cy={cy}
        r="10"
        fill={color}
        opacity="0.18"
        style={{ transition: TRANSITION }}
      />
      {/* Car dot */}
      <circle
        cx={cx}
        cy={cy}
        r="4.5"
        fill={color}
        stroke="#000000"
        strokeWidth="1.5"
        style={{ transition: TRANSITION }}
      />
      {/* Acronym label — positioned relative to dot, no transition needed */}
      <text
        x={Number(cx) + 7}
        y={Number(cy) - 5}
        fontSize="8"
        fill={color}
        fontFamily="ui-monospace, monospace"
        fontWeight="700"
        opacity="0.9"
        style={{ userSelect: 'none' }}
      >
        {driver.name_acronym}
      </text>
    </g>
  )
}
