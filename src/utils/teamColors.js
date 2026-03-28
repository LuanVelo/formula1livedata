// Fallback colors by team name (for when API doesn't return team_colour)
const TEAM_COLORS = {
  'Red Bull Racing': '#3671C6',
  'Ferrari': '#E8002D',
  'Mercedes': '#27F4D2',
  'McLaren': '#FF8000',
  'Aston Martin': '#229971',
  'Alpine': '#FF87BC',
  'Williams': '#64C4FF',
  'AlphaTauri': '#6692FF',
  'RB': '#6692FF',
  'Visa Cash App RB': '#6692FF',
  'Alfa Romeo': '#C92D4B',
  'Kick Sauber': '#52E252',
  'Haas F1 Team': '#B6BABD',
}

/**
 * Returns a CSS hex color string for a driver.
 * Prefers the API-provided team_colour, falls back to TEAM_COLORS map.
 */
export function getTeamColor(driver) {
  if (driver.team_colour) {
    return `#${driver.team_colour}`
  }
  return TEAM_COLORS[driver.team_name] ?? '#FFFFFF'
}

export default TEAM_COLORS
