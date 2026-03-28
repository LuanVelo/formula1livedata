export default function PlaybackControls({
  isPlaying,
  speed,
  frameIndex,
  totalFrames,
  onPlay,
  onPause,
  onReset,
  onSetSpeed,
  onSeek,
  loading,
}) {
  const progress = totalFrames > 0 ? (frameIndex / Math.max(totalFrames - 1, 1)) * 100 : 0
  const hasFrames = totalFrames > 0
  const disabled = !hasFrames || loading

  function handleProgressClick(e) {
    if (disabled) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    onSeek(Math.floor(ratio * (totalFrames - 1)))
  }

  // Format timestamp offset from frame 0
  function formatTime(index) {
    const secs = Math.floor((index * 500) / 1000)
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  return (
    <div className="border-t border-[#1e1e2e] bg-[#0d0d14] px-4 py-2 flex items-center gap-3 shrink-0">
      {/* Play / Pause */}
      <button
        onClick={isPlaying ? onPause : onPlay}
        disabled={disabled}
        title={isPlaying ? 'Pause' : 'Play'}
        className="w-8 h-8 flex items-center justify-center rounded bg-red-600 hover:bg-red-500 disabled:bg-[#1e1e2e] disabled:text-gray-600 text-white text-sm transition-colors"
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      {/* Reset */}
      <button
        onClick={onReset}
        disabled={disabled}
        title="Reset"
        className="w-8 h-8 flex items-center justify-center rounded bg-[#1e1e2e] hover:bg-[#2a2a3e] disabled:text-gray-700 text-gray-400 text-sm transition-colors"
      >
        ⏮
      </button>

      {/* Time */}
      <span className="text-gray-600 text-xs font-mono w-10 shrink-0">
        {hasFrames ? formatTime(frameIndex) : '--:--'}
      </span>

      {/* Scrubber */}
      <div
        className="flex-1 relative h-1.5 bg-[#1e1e2e] rounded cursor-pointer group"
        onClick={handleProgressClick}
      >
        <div
          className="h-full bg-red-600 rounded transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
        {/* Thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -ml-1.5"
          style={{ left: `${progress}%` }}
        />
      </div>

      {/* Total time */}
      <span className="text-gray-600 text-xs font-mono w-10 text-right shrink-0">
        {hasFrames ? formatTime(totalFrames - 1) : '--:--'}
      </span>

      {/* Speed selector */}
      <div className="flex gap-1 shrink-0">
        {[1, 2, 5].map(s => (
          <button
            key={s}
            onClick={() => onSetSpeed(s)}
            disabled={disabled}
            className={`px-2 py-1 text-xs font-mono rounded transition-colors disabled:text-gray-700 ${
              speed === s
                ? 'bg-red-600 text-white'
                : 'bg-[#1e1e2e] text-gray-400 hover:text-white'
            }`}
          >
            {s}×
          </button>
        ))}
      </div>

      {/* Replay loading indicator */}
      {loading && (
        <div className="flex items-center gap-1.5 text-gray-600 text-xs shrink-0">
          <span className="w-2.5 h-2.5 border border-red-700 border-t-transparent rounded-full animate-spin inline-block" />
          replay...
        </div>
      )}
    </div>
  )
}
