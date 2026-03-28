import { getTeamColor } from '../utils/teamColors'

export default function DriverCard({ driver }) {
  const color = getTeamColor(driver)

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#111118] border border-[#1e1e2e] hover:border-[#2a2a3a] transition-all"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
    >
      {/* Number */}
      <span
        className="text-lg font-black w-8 text-right shrink-0 tabular-nums"
        style={{ color }}
      >
        {driver.driver_number}
      </span>

      {/* Headshot */}
      {driver.headshot_url ? (
        <img
          src={driver.headshot_url}
          alt={driver.name_acronym}
          className="w-9 h-9 rounded-full object-cover bg-[#1a1a28] shrink-0"
        />
      ) : (
        <div
          className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: `${color}22`, color }}
        >
          {driver.name_acronym}
        </div>
      )}

      {/* Name & Team */}
      <div className="flex-1 min-w-0">
        <div className="text-white text-sm font-semibold truncate leading-tight">
          {driver.full_name}
        </div>
        <div className="text-gray-500 text-xs truncate leading-tight mt-0.5">
          {driver.team_name}
        </div>
      </div>

      {/* Acronym badge */}
      <span
        className="text-xs font-black tracking-widest shrink-0 px-1.5 py-0.5 rounded"
        style={{ color, backgroundColor: `${color}22` }}
      >
        {driver.name_acronym}
      </span>
    </div>
  )
}
