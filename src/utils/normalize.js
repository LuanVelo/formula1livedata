const VIEWPORT_W = 1200
const VIEWPORT_H = 800
const PADDING = 60

/**
 * Computes transformation parameters from a set of raw {x, y} points.
 * Returns the scale and offsets needed to map raw coords → SVG coords.
 * Y axis is flipped (F1 coords: Y up → SVG: Y down).
 */
export function computeTransform(points, viewportW = VIEWPORT_W, viewportH = VIEWPORT_H, padding = PADDING) {
  const xs = points.map(p => p.x)
  const ys = points.map(p => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1
  const scaleX = (viewportW - padding * 2) / rangeX
  const scaleY = (viewportH - padding * 2) / rangeY
  const scale = Math.min(scaleX, scaleY)
  // Center the scaled track within the viewport
  const scaledW = rangeX * scale
  const scaledH = rangeY * scale
  const ox = (viewportW - scaledW) / 2
  const oy = (viewportH - scaledH) / 2
  return { minX, minY, maxY, scale, ox, oy }
}

/**
 * Applies a pre-computed transform to a single {x, y} point.
 * Returns {nx, ny} in SVG coordinates.
 */
export function applyTransform(x, y, transform) {
  const { minX, maxY, scale, ox, oy } = transform
  return {
    nx: (x - minX) * scale + ox,
    ny: (maxY - y) * scale + oy, // flip Y axis for SVG
  }
}

/**
 * Normalizes an array of {x, y} points to SVG coordinates.
 * Returns { points: [{...original, nx, ny}], transform }.
 */
export function normalizePoints(points, viewportW = VIEWPORT_W, viewportH = VIEWPORT_H, padding = PADDING) {
  if (!points.length) return { points: [], transform: null }
  const transform = computeTransform(points, viewportW, viewportH, padding)
  return {
    points: points.map(p => ({ ...p, ...applyTransform(p.x, p.y, transform) })),
    transform,
  }
}

/**
 * Computes the raw GPS bounding box from an array of {x, y} points.
 * Uses a loop (not spread) to avoid stack overflow on large arrays.
 */
export function computeGpsBounds(points) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const p of points) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return { minX, maxX, minY, maxY }
}

/**
 * Returns every Nth point from an array.
 */
export function downsample(points, step = 10) {
  return points.filter((_, i) => i % step === 0)
}

/**
 * Extracts the first lap from raw location data by detecting when
 * the car returns within thresholdM metres of the starting position.
 *
 * minSkip prevents a false positive right at the start (shorter than
 * the shortest F1 lap at 3.7 Hz: 300 pts ≈ 81 s).
 */
export function extractFirstLap(points, minSkip = 300, thresholdM = 80) {
  if (points.length <= minSkip) return points

  const sx = points[0].x
  const sy = points[0].y

  for (let i = minSkip; i < points.length; i++) {
    const dx = points[i].x - sx
    const dy = points[i].y - sy
    if (dx * dx + dy * dy < thresholdM * thresholdM) {
      return points.slice(0, i + 1)
    }
  }

  // Fallback: cap at ~9 minutes of data
  return points.slice(0, Math.min(points.length, 2000))
}
