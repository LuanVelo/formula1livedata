import { useState, useEffect } from 'react'
import './index.css'
import SessionPicker from './components/SessionPicker'
import DriverList from './components/DriverList'
import TrackMap from './components/TrackMap'
import PlaybackControls from './components/PlaybackControls'
import { useSession } from './hooks/useSession'
import { useReplay } from './hooks/useReplay'
import { getMeetings, getSessions } from './api/openf1'

// Default session loaded on startup
const DEFAULT_YEAR = 2024
const DEFAULT_CIRCUIT = 'interlagos' // GP do Brasil

export default function App() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    async function loadDefault() {
      try {
        const [meetings, sessions] = await Promise.all([
          getMeetings(DEFAULT_YEAR),
          getSessions(DEFAULT_YEAR, 'Race'),
        ])
        const meeting = meetings.find(m =>
          m.circuit_short_name?.toLowerCase().includes(DEFAULT_CIRCUIT) ||
          m.country_name?.toLowerCase().includes('brazil')
        )
        if (!meeting) return
        const match = sessions.find(s => s.meeting_key === meeting.meeting_key)
        if (match) {
          setSession({
            ...match,
            circuit_short_name: meeting.circuit_short_name,
            year: DEFAULT_YEAR,
          })
        }
      } catch {
        // silently ignore — user can select manually
      }
    }
    loadDefault()
  }, [])
  const {
    drivers,
    svgPathData,
    trackPoints,
    gpsBounds,
    carPositions,
    replayFrames,
    replayLoading,
    loading,
    status,
    error,
  } = useSession(session)

  const {
    currentFrame,
    frameIndex,
    totalFrames,
    isPlaying,
    speed,
    play,
    pause,
    reset,
    setSpeed,
    seek,
  } = useReplay(replayFrames)

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#1e1e2e] px-6 py-4 flex items-center gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-6 bg-red-600 rounded-sm" />
          <span className="text-white font-black text-lg tracking-widest uppercase">
            F1 Live
          </span>
          <span className="text-gray-600 font-light text-lg tracking-widest uppercase">
            Track
          </span>
        </div>
        {session && (
          <div className="ml-4 text-gray-500 text-xs tracking-wider">
            <span className="text-red-500 font-semibold">{session.session_name}</span>
            {' · '}
            {session.country_name}
            {' · '}
            {new Date(session.date_start).getFullYear()}
          </div>
        )}
        {(loading || replayLoading) && status && (
          <div className="ml-auto text-gray-600 text-xs tracking-wider flex items-center gap-2">
            <span className="w-3 h-3 border border-red-600 border-t-transparent rounded-full animate-spin inline-block" />
            {status}
          </div>
        )}
      </header>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r border-[#1e1e2e] flex flex-col overflow-hidden bg-[#0d0d14] shrink-0">
          <div className="p-4 border-b border-[#1e1e2e]">
            <SessionPicker onSessionSelect={setSession} />
          </div>
          <DriverList
            session={session}
            drivers={drivers}
            loading={loading}
            error={error}
          />
        </aside>

        {/* Track + controls */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0f]">
          <TrackMap
            svgPathData={svgPathData}
            trackPoints={trackPoints}
            gpsBounds={gpsBounds}
            carPositions={carPositions}
            currentFrame={currentFrame}
            drivers={drivers}
            loading={loading}
            status={status}
            error={error}
          />
          <PlaybackControls
            isPlaying={isPlaying}
            speed={speed}
            frameIndex={frameIndex}
            totalFrames={totalFrames}
            onPlay={play}
            onPause={pause}
            onReset={reset}
            onSetSpeed={setSpeed}
            onSeek={seek}
            loading={replayLoading && !loading}
          />
        </main>
      </div>
    </div>
  )
}
