import { useState, useEffect } from 'react'
import { getDrivers, getLocation, getLocationWindow } from '../api/openf1'
import { fetchCircuitPath } from '../api/circuitSvg'
import { findLayoutId } from '../utils/circuitMap'
import { computeGpsBounds, extractFirstLap, downsample, computeTransform, applyTransform } from '../utils/normalize'
import { groupFrames } from '../utils/groupFrames'

const VIEWPORT_W = 1200
const VIEWPORT_H = 800

export function useSession(session) {
  const [drivers, setDrivers] = useState([])
  const [svgPathData, setSvgPathData] = useState(null)   // pre-drawn circuit path
  const [trackPoints, setTrackPoints] = useState([])      // GPS-derived fallback
  const [gpsBounds, setGpsBounds] = useState(null)        // {minX,maxX,minY,maxY}
  const [carPositions, setCarPositions] = useState({})    // {driverNum: {x,y}} raw GPS
  const [replayFrames, setReplayFrames] = useState([])
  const [replayLoading, setReplayLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!session) {
      setDrivers([])
      setSvgPathData(null)
      setTrackPoints([])
      setGpsBounds(null)
      setCarPositions({})
      setReplayFrames([])
      setReplayLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      setReplayLoading(true)
      setError(null)
      setSvgPathData(null)
      setTrackPoints([])
      setGpsBounds(null)
      setCarPositions({})
      setReplayFrames([])

      try {
        // ── Phase 0: fetch pre-drawn circuit SVG (non-blocking) ──────────────
        const year = new Date(session.date_start).getFullYear()
        const layoutId = findLayoutId(session, year)
        if (layoutId) {
          fetchCircuitPath(layoutId).then(pathData => {
            if (!cancelled) setSvgPathData(pathData)
          })
        }

        // ── Phase 1: drivers + GPS track (fallback) + initial positions ───────
        setStatus('Carregando pilotos...')
        const driverData = await getDrivers(session.session_key)
        if (cancelled) return
        const sortedDrivers = [...driverData].sort((a, b) => a.driver_number - b.driver_number)
        setDrivers(sortedDrivers)

        const refDriver = sortedDrivers[0]
        setStatus(`Carregando pista via ${refDriver.name_acronym}...`)
        const refData = await getLocation(session.session_key, refDriver.driver_number)
        if (cancelled) return

        if (!refData.length) {
          setError('Sem dados de localização para esta sessão.')
          setLoading(false)
          setReplayLoading(false)
          return
        }

        const rawPoints = refData.map(d => ({ x: d.x, y: d.y }))

        // GPS bounds (used by TrackMap to align cars to the SVG path)
        const bounds = computeGpsBounds(rawPoints)
        setGpsBounds(bounds)

        // GPS-derived fallback track (shown if pre-drawn SVG fails to load)
        const fallbackTransform = computeTransform(rawPoints, VIEWPORT_W, VIEWPORT_H)
        const firstLap = extractFirstLap(rawPoints)
        const fallbackPoints = downsample(firstLap, 3).map(p => ({
          ...p, ...applyTransform(p.x, p.y, fallbackTransform),
        }))
        if (cancelled) return
        setTrackPoints(fallbackPoints)

        // Initial car positions (raw GPS for first 60s window)
        setStatus('Carregando posições iniciais...')
        const firstDate = new Date(refData[0].date)
        const windowEnd = new Date(firstDate.getTime() + 60_000)
        const initData = await getLocationWindow(
          session.session_key,
          firstDate.toISOString(),
          windowEnd.toISOString()
        )
        if (cancelled) return

        const posMap = {}
        for (const point of initData) {
          const num = point.driver_number
          if (!posMap[num]) posMap[num] = { x: point.x, y: point.y }
        }
        setCarPositions(posMap)
        setLoading(false)
        setStatus('')

        // ── Phase 2: replay frames for all drivers ────────────────────────────
        setReplayLoading(true)
        const allData = []
        for (let i = 0; i < sortedDrivers.length; i++) {
          if (cancelled) return
          const d = sortedDrivers[i]
          setStatus(`Replay: piloto ${i + 1}/${sortedDrivers.length} (${d.name_acronym})...`)
          const data = await getLocation(session.session_key, d.driver_number)
          allData.push(...data)
          if (i < sortedDrivers.length - 1) {
            await new Promise(r => setTimeout(r, 250))
          }
        }
        if (cancelled) return

        // Update GPS bounds with all drivers' data for more accurate alignment
        setGpsBounds(computeGpsBounds(allData.map(d => ({ x: d.x, y: d.y }))))

        const frames = groupFrames(allData, 500)
        if (cancelled) return
        setReplayFrames(frames)
        setStatus('')
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setReplayLoading(false)
          setStatus('')
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [session])

  return {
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
  }
}
