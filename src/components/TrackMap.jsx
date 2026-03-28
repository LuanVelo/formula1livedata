import { useRef, useEffect, useState } from 'react'
import TrackOutline from './TrackOutline'
import CarDot from './CarDot'

// Pre-drawn SVG paths live in a 500×500 coordinate space
const SVG_SIZE = 500

/**
 * Maps a raw GPS (x, y) to SVG (nx, ny) coordinates.
 * Uses the pre-drawn path's bounding box to align car positions.
 */
function gpsToSvg(gpsX, gpsY, gpsBounds, pathBbox) {
  const { minX, maxX, minY, maxY } = gpsBounds
  const gpsRangeX = maxX - minX || 1
  const gpsRangeY = maxY - minY || 1

  // Fit GPS into path bbox while preserving aspect ratio
  const scale = Math.min(pathBbox.w / gpsRangeX, pathBbox.h / gpsRangeY)

  // Center the result within the path bbox
  const ox = pathBbox.x + (pathBbox.w - gpsRangeX * scale) / 2
  const oy = pathBbox.y + (pathBbox.h - gpsRangeY * scale) / 2

  return {
    nx: (gpsX - minX) * scale + ox,
    ny: (maxY - gpsY) * scale + oy,  // flip Y (GPS: Y up, SVG: Y down)
  }
}

export default function TrackMap({
  svgPathData,
  trackPoints,
  gpsBounds,
  carPositions,
  currentFrame,
  drivers,
  loading,
  status,
  error,
}) {
  const pathRef = useRef(null)
  const [pathBbox, setPathBbox] = useState(null)

  // Compute bounding box of the pre-drawn path after it mounts
  useEffect(() => {
    if (!svgPathData) { setPathBbox(null); return }
    // Use rAF to ensure the SVG has been painted
    const id = requestAnimationFrame(() => {
      if (pathRef.current) {
        const b = pathRef.current.getBBox()
        if (b.width > 0) {
          setPathBbox({ x: b.x, y: b.y, w: b.width, h: b.height })
        }
      }
    })
    return () => cancelAnimationFrame(id)
  }, [svgPathData])

  // Resolve active GPS positions (replay frame or static initial)
  const rawPositions = currentFrame?.positions ?? carPositions

  // Convert raw GPS positions → SVG coordinates
  function resolvePositions() {
    if (!gpsBounds) return {}
    if (svgPathData && pathBbox) {
      // Align to pre-drawn path bbox
      return Object.fromEntries(
        Object.entries(rawPositions).map(([num, pos]) => [
          num,
          gpsToSvg(pos.x, pos.y, gpsBounds, pathBbox),
        ])
      )
    }
    // Fallback: GPS-derived track uses its own normalization (trackPoints space)
    // Re-normalize to 0-SVG_SIZE for consistent viewport
    const { minX, maxX, minY, maxY } = gpsBounds
    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1
    const scale = Math.min((SVG_SIZE - 80) / rangeX, (SVG_SIZE - 80) / rangeY)
    const ox = (SVG_SIZE - rangeX * scale) / 2
    const oy = (SVG_SIZE - rangeY * scale) / 2
    return Object.fromEntries(
      Object.entries(rawPositions).map(([num, pos]) => [
        num,
        {
          nx: (pos.x - minX) * scale + ox,
          ny: (maxY - pos.y) * scale + oy,
        },
      ])
    )
  }

  if (!loading && !trackPoints.length && !svgPathData && !error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-gray-600 text-sm tracking-wider">
          Selecione uma sessão para ver o circuito
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-red-400 text-sm">Erro: {error}</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-red-600/20" />
          <div className="absolute inset-0 rounded-full border-2 border-t-red-600 animate-spin" />
        </div>
        <p className="text-gray-500 text-sm tracking-wider">{status || 'Carregando...'}</p>
      </div>
    )
  }

  const svgPositions = resolvePositions()
  const driversWithPos = drivers.filter(d => svgPositions[d.driver_number])

  return (
    <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
      <svg
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        className="w-full h-full"
        style={{ maxHeight: 'calc(100vh - 120px)' }}
        preserveAspectRatio="xMidYMid meet"
      >
        <rect width={SVG_SIZE} height={SVG_SIZE} fill="transparent" />

        {/* Track: pre-drawn SVG path */}
        {svgPathData && (
          <g>
            {/* Glow layer */}
            <path
              ref={pathRef}
              d={svgPathData}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="22"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Main track surface */}
            <path
              d={svgPathData}
              fill="none"
              stroke="#2a2a3e"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Edge highlight */}
            <path
              d={svgPathData}
              fill="none"
              stroke="#404058"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.6"
            />
            {/* Centerline */}
            <path
              d={svgPathData}
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 16"
            />
          </g>
        )}

        {/* Fallback: GPS-derived polyline track */}
        {!svgPathData && trackPoints.length > 0 && (
          <TrackOutline points={trackPoints} />
        )}

        {/* Car dots */}
        {driversWithPos.map(driver => {
          const pos = svgPositions[driver.driver_number]
          return (
            <CarDot
              key={driver.driver_number}
              driver={driver}
              nx={pos.nx}
              ny={pos.ny}
            />
          )
        })}
      </svg>
    </div>
  )
}
