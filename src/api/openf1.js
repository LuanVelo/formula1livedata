const BASE_URL = 'https://api.openf1.org/v1'

async function get(path) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(`OpenF1 API error: ${res.status} ${path}`)
  return res.json()
}

// Sessions & Context
export function getSessions(year, sessionName) {
  let url = `/sessions?year=${year}`
  if (sessionName) url += `&session_name=${encodeURIComponent(sessionName)}`
  return get(url)
}

export function getMeetings(year) {
  return get(`/meetings?year=${year}`)
}

export function getSession(sessionKey) {
  return get(`/sessions?session_key=${sessionKey}`)
}

// Drivers
export function getDrivers(sessionKey) {
  return get(`/drivers?session_key=${sessionKey}`)
}

// Location (circuit trace + car positions)
export function getLocation(sessionKey, driverNumber) {
  let url = `/location?session_key=${sessionKey}`
  if (driverNumber) url += `&driver_number=${driverNumber}`
  return get(url)
}

// Location for all drivers within a time window (for initial car positions)
export function getLocationWindow(sessionKey, dateFrom, dateTo) {
  const from = encodeURIComponent(dateFrom)
  const to = encodeURIComponent(dateTo)
  return get(`/location?session_key=${sessionKey}&date>=${from}&date<=${to}`)
}

// Telemetry
export function getCarData(sessionKey, driverNumber) {
  let url = `/car_data?session_key=${sessionKey}`
  if (driverNumber) url += `&driver_number=${driverNumber}`
  return get(url)
}

// Race data
export function getIntervals(sessionKey) {
  return get(`/intervals?session_key=${sessionKey}`)
}

export function getLaps(sessionKey) {
  return get(`/laps?session_key=${sessionKey}`)
}

export function getStints(sessionKey) {
  return get(`/stints?session_key=${sessionKey}`)
}

export function getPosition(sessionKey) {
  return get(`/position?session_key=${sessionKey}`)
}
