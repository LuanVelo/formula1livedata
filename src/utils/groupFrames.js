/**
 * Groups raw multi-driver location data into time-bucketed replay frames.
 * Stores raw GPS {x, y} — SVG normalization happens in the rendering layer.
 *
 * @param {Array}  locationData  [{date, driver_number, x, y, z}]
 * @param {number} bucketMs      Bucket size in ms (default 500 = 2 frames/s @ 1x)
 * @returns {Array} frames — [{timestamp, positions: {driverNumber: {x, y}}}]
 */
export function groupFrames(locationData, bucketMs = 500) {
  if (!locationData.length) return []

  const sorted = [...locationData].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  )

  const startTime = new Date(sorted[0].date).getTime()
  const endTime = new Date(sorted[sorted.length - 1].date).getTime()
  const numBuckets = Math.ceil((endTime - startTime) / bucketMs) + 1

  const frames = []
  let pointer = 0
  const lastPos = {} // driverNumber → {x, y}

  for (let i = 0; i < numBuckets; i++) {
    const bucketEnd = startTime + (i + 1) * bucketMs

    while (pointer < sorted.length) {
      const t = new Date(sorted[pointer].date).getTime()
      if (t >= bucketEnd) break
      const { driver_number, x, y } = sorted[pointer]
      lastPos[driver_number] = { x, y }
      pointer++
    }

    if (Object.keys(lastPos).length > 0) {
      frames.push({
        timestamp: startTime + i * bucketMs,
        positions: Object.fromEntries(
          Object.entries(lastPos).map(([k, v]) => [k, { x: v.x, y: v.y }])
        ),
      })
    }
  }

  return frames
}
