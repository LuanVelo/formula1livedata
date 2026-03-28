/**
 * Maps OpenF1 session/meeting data to the julesr0y/f1-circuits-svg layoutId.
 * Source: https://github.com/julesr0y/f1-circuits-svg
 */

// circuits.json season ranges → parse to find layout for a given year
function seasonIncludes(seasons, year) {
  for (const part of seasons.split(',')) {
    const t = part.trim()
    if (t.includes('-')) {
      const [from, to] = t.split('-').map(Number)
      if (year >= from && year <= to) return true
    } else {
      if (Number(t) === year) return true
    }
  }
  return false
}

// Minimal circuits.json data (only current-era circuits)
const CIRCUITS = [
  { id: 'bahrain',          layouts: [{ id: 'bahrain-1', seasons: '2004-2009,2011-2026' }, { id: 'bahrain-2', seasons: '2010' }, { id: 'bahrain-3', seasons: '2020' }] },
  { id: 'jeddah',           layouts: [{ id: 'jeddah-1', seasons: '2021-2026' }] },
  { id: 'melbourne',        layouts: [{ id: 'melbourne-1', seasons: '1996-2019' }, { id: 'melbourne-2', seasons: '2022-2026' }] },
  { id: 'suzuka',           layouts: [{ id: 'suzuka-1', seasons: '1987-2002' }, { id: 'suzuka-2', seasons: '2003-2006,2009-2019,2022-2026' }] },
  { id: 'shanghai',         layouts: [{ id: 'shanghai-1', seasons: '2004-2019,2024-2026' }] },
  { id: 'miami',            layouts: [{ id: 'miami-1', seasons: '2022-2026' }] },
  { id: 'imola',            layouts: [{ id: 'imola-1', seasons: '1980-1994' }, { id: 'imola-2', seasons: '1995-2006' }, { id: 'imola-3', seasons: '2020-2025' }] },
  { id: 'monaco',           layouts: [{ id: 'monaco-5', seasons: '1986-2002' }, { id: 'monaco-6', seasons: '2003-2026' }] },
  { id: 'montreal',         layouts: [{ id: 'montreal-5', seasons: '1996-2001' }, { id: 'montreal-6', seasons: '2002-2026' }] },
  { id: 'catalunya',        layouts: [{ id: 'catalunya-4', seasons: '2007-2020' }, { id: 'catalunya-5', seasons: '2021-2022' }, { id: 'catalunya-6', seasons: '2023-2026' }] },
  { id: 'spielberg',        layouts: [{ id: 'spielberg-3', seasons: '1997-2026' }] },
  { id: 'silverstone',      layouts: [{ id: 'silverstone-7', seasons: '1997-2009' }, { id: 'silverstone-8', seasons: '2010-2026' }] },
  { id: 'hungaroring',      layouts: [{ id: 'hungaroring-3', seasons: '2003-2026' }] },
  { id: 'spa-francorchamps', layouts: [{ id: 'spa-francorchamps-4', seasons: '2007-2026' }] },
  { id: 'zandvoort',        layouts: [{ id: 'zandvoort-5', seasons: '2021-2026' }] },
  { id: 'monza',            layouts: [{ id: 'monza-7', seasons: '2000-2026' }] },
  { id: 'baku',             layouts: [{ id: 'baku-1', seasons: '2016-2026' }] },
  { id: 'marina-bay',       layouts: [{ id: 'marina-bay-3', seasons: '2015-2019,2022' }, { id: 'marina-bay-4', seasons: '2023-2026' }] },
  { id: 'austin',           layouts: [{ id: 'austin-1', seasons: '2012-2026' }] },
  { id: 'mexico-city',      layouts: [{ id: 'mexico-city-3', seasons: '2015-2026' }] },
  { id: 'interlagos',       layouts: [{ id: 'interlagos-2', seasons: '1990-2026' }] },
  { id: 'las-vegas',        layouts: [{ id: 'las-vegas-1', seasons: '2023-2026' }] },
  { id: 'lusail',           layouts: [{ id: 'lusail-1', seasons: '2021,2023-2026' }] },
  { id: 'yas-marina',       layouts: [{ id: 'yas-marina-1', seasons: '2009-2020' }, { id: 'yas-marina-2', seasons: '2021-2026' }] },
  { id: 'portimao',         layouts: [{ id: 'portimao-1', seasons: '2020-2021' }] },
  { id: 'istanbul',         layouts: [{ id: 'istanbul-1', seasons: '2005-2011,2020-2021' }] },
  { id: 'mugello',          layouts: [{ id: 'mugello-1', seasons: '2020' }] },
  { id: 'nurburgring',      layouts: [{ id: 'nurburgring-4', seasons: '2002-2026' }] },
]

// OpenF1 circuit_short_name / country_name → circuits.json id
const ALIAS_MAP = {
  // circuit_short_name aliases
  'bahrain':            'bahrain',
  'jeddah':             'jeddah',
  'melbourne':          'melbourne',
  'albert park':        'melbourne',
  'suzuka':             'suzuka',
  'shanghai':           'shanghai',
  'miami':              'miami',
  'imola':              'imola',
  'monaco':             'monaco',
  'montreal':           'montreal',
  'gilles villeneuve':  'montreal',
  'barcelona':          'catalunya',
  'catalunya':          'catalunya',
  'spielberg':          'spielberg',
  'red bull ring':      'spielberg',
  'silverstone':        'silverstone',
  'hungaroring':        'hungaroring',
  'spa':                'spa-francorchamps',
  'spa-francorchamps':  'spa-francorchamps',
  'zandvoort':          'zandvoort',
  'monza':              'monza',
  'baku':               'baku',
  'marina bay':         'marina-bay',
  'marina-bay':         'marina-bay',
  'austin':             'austin',
  'cota':               'austin',
  'circuit of the americas': 'austin',
  'mexico city':        'mexico-city',
  'mexico':             'mexico-city',
  'interlagos':         'interlagos',
  'sao paulo':          'interlagos',
  'são paulo':          'interlagos',
  'las vegas':          'las-vegas',
  'lusail':             'lusail',
  'qatar':              'lusail',
  'yas marina':         'yas-marina',
  'abu dhabi':          'yas-marina',
  'portimao':           'portimao',
  'istanbul':           'istanbul',
  'mugello':            'mugello',
  'nurburgring':        'nurburgring',
  'nürburgring':        'nurburgring',
}

/**
 * Given an OpenF1 session object and year, returns the SVG layoutId or null.
 */
export function findLayoutId(session, year) {
  const candidates = [
    session.circuit_short_name,
    session.country_name,
  ].filter(Boolean).map(s => s.toLowerCase().trim())

  let circuitId = null
  for (const c of candidates) {
    if (ALIAS_MAP[c]) { circuitId = ALIAS_MAP[c]; break }
  }
  if (!circuitId) return null

  const circuit = CIRCUITS.find(c => c.id === circuitId)
  if (!circuit) return null

  // Find layout for the requested year (prefer latest matching)
  const matching = circuit.layouts.filter(l => seasonIncludes(l.seasons, year))
  if (!matching.length) {
    // Fallback: last layout
    return circuit.layouts[circuit.layouts.length - 1].id
  }
  return matching[matching.length - 1].id
}

export function getCircuitSvgUrl(layoutId) {
  return `https://raw.githubusercontent.com/julesr0y/f1-circuits-svg/main/circuits/white/${layoutId}.svg`
}
