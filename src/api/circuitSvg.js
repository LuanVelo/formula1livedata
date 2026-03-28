import { getCircuitSvgUrl } from '../utils/circuitMap'

/**
 * Fetches the pre-drawn circuit SVG and returns the path `d` attribute string.
 * Returns null if the circuit is not found or the fetch fails.
 */
export async function fetchCircuitPath(layoutId) {
  if (!layoutId) return null
  try {
    const res = await fetch(getCircuitSvgUrl(layoutId))
    if (!res.ok) return null
    const text = await res.text()
    const parser = new DOMParser()
    const doc = parser.parseFromString(text, 'image/svg+xml')
    const path = doc.querySelector('path')
    return path?.getAttribute('d') ?? null
  } catch {
    return null
  }
}
