import DriverCard from './DriverCard'

// drivers, loading and error are now provided by the parent via useSession
export default function DriverList({ session, drivers = [], loading = false, error = null }) {
  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600 text-sm">
        Selecione uma sessão para ver os pilotos
      </div>
    )
  }

  if (loading && !drivers.length) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        Carregando pilotos...
      </div>
    )
  }

  if (error && !drivers.length) {
    return (
      <div className="flex-1 flex items-center justify-center text-red-400 text-sm px-4 text-center">
        Erro: {error}
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-[#1e1e2e]">
        <p className="text-gray-400 text-xs tracking-widest uppercase">
          {drivers.length} pilotos — {session.session_name}
        </p>
        <p className="text-white text-sm font-semibold mt-0.5 truncate">
          {session.meeting_name ?? session.country_name}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {drivers.map(driver => (
          <DriverCard key={driver.driver_number} driver={driver} />
        ))}
      </div>
    </div>
  )
}
