import { useState, useEffect } from 'react'
import { getMeetings, getSessions } from '../api/openf1'

const YEARS = [2024, 2023]
const SESSION_TYPES = ['Race', 'Qualifying', 'Sprint', 'Practice 1', 'Practice 2', 'Practice 3']

export default function SessionPicker({ onSessionSelect }) {
  const [year, setYear] = useState(2024)
  const [meetings, setMeetings] = useState([])
  const [selectedMeeting, setSelectedMeeting] = useState(null)
  const [sessionType, setSessionType] = useState('Race')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setSelectedMeeting(null)
    getMeetings(year)
      .then(data => {
        // Sort by round number
        const sorted = [...data].sort((a, b) => (a.meeting_key - b.meeting_key))
        setMeetings(sorted)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [year])

  async function handleLoad() {
    if (!selectedMeeting) return
    setLoading(true)
    setError(null)
    try {
      const sessions = await getSessions(year, sessionType)
      const match = sessions.find(s => s.meeting_key === selectedMeeting.meeting_key)
      if (!match) {
        setError(`Sessão "${sessionType}" não encontrada para este GP.`)
        return
      }
      // Merge meeting fields so useSession can look up the circuit SVG
      onSessionSelect({
        ...match,
        circuit_short_name: selectedMeeting.circuit_short_name,
        year,
      })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-[#111118] border border-[#2a2a3a] rounded-xl p-6 space-y-4">
      <h2 className="text-white text-lg font-bold tracking-widest uppercase text-center">
        Selecionar Sessão
      </h2>

      {/* Year */}
      <div className="flex gap-2">
        {YEARS.map(y => (
          <button
            key={y}
            onClick={() => setYear(y)}
            className={`flex-1 py-2 rounded-lg text-sm font-bold tracking-wider transition-all ${
              year === y
                ? 'bg-red-600 text-white'
                : 'bg-[#1a1a28] text-gray-400 hover:bg-[#22223a] hover:text-white'
            }`}
          >
            {y}
          </button>
        ))}
      </div>

      {/* Session type */}
      <div className="grid grid-cols-3 gap-1.5">
        {SESSION_TYPES.map(type => (
          <button
            key={type}
            onClick={() => setSessionType(type)}
            className={`py-1.5 rounded text-xs font-semibold tracking-wider transition-all ${
              sessionType === type
                ? 'bg-red-600 text-white'
                : 'bg-[#1a1a28] text-gray-500 hover:text-gray-200'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* GP list */}
      <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
        {loading && (
          <p className="text-gray-500 text-sm text-center py-4">Carregando GPs...</p>
        )}
        {!loading && meetings.map(m => (
          <button
            key={m.meeting_key}
            onClick={() => setSelectedMeeting(m)}
            className={`w-full text-left px-3 py-2 rounded text-sm transition-all ${
              selectedMeeting?.meeting_key === m.meeting_key
                ? 'bg-red-600/20 border border-red-600/50 text-white'
                : 'bg-[#1a1a28] text-gray-400 hover:bg-[#22223a] hover:text-gray-200 border border-transparent'
            }`}
          >
            <span className="text-gray-500 mr-2">
              {m.country_name}
            </span>
            {m.meeting_name}
          </button>
        ))}
      </div>

      {error && (
        <p className="text-red-400 text-xs text-center">{error}</p>
      )}

      <button
        onClick={handleLoad}
        disabled={!selectedMeeting || loading}
        className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:bg-[#1a1a28] disabled:text-gray-600 text-white font-bold tracking-widest uppercase text-sm rounded-lg transition-all"
      >
        {loading ? 'Carregando...' : 'Carregar Sessão'}
      </button>
    </div>
  )
}
