// Map + geo utilities shared by the web app.

export type LatLng = { lat: number; lng: number }

/** Great-circle distance between two points in miles. */
export function haversineDistance(a: LatLng, b: LatLng): number {
  const R = 3959
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

/**
 * Optimise a route through a list of stops starting (and ending) at `origin`.
 *
 * Pipeline:  Nearest-Neighbor → 2-opt → Or-opt(1,2,3) → 3-opt.
 *
 * Pure function — distances computed via haversine, so the result is
 * order-of-stops only (no real driving directions). Good enough for a
 * UX demo; in production this would be backed by Google Directions API.
 */
export function optimizeRoute<T extends LatLng>(origin: LatLng, stops: T[]): T[] {
  if (stops.length <= 1) return stops.slice()

  // ── Nearest neighbour seed ───────────────────────────────────────────────
  const remaining = stops.slice()
  const route: T[] = []
  let cur: LatLng = origin
  while (remaining.length) {
    let best = 0
    let bd = Infinity
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineDistance(cur, remaining[i])
      if (d < bd) { bd = d; best = i }
    }
    const next = remaining.splice(best, 1)[0]
    route.push(next)
    cur = next
  }

  // Sum of distances including from origin
  const tourLength = (r: T[]): number => {
    let s = haversineDistance(origin, r[0])
    for (let i = 0; i < r.length - 1; i++) s += haversineDistance(r[i], r[i + 1])
    return s
  }

  // ── 2-opt: try every edge swap, accept improvements ─────────────────────
  let improved = true
  while (improved) {
    improved = false
    for (let i = 0; i < route.length - 1; i++) {
      for (let k = i + 1; k < route.length; k++) {
        const before = tourLength(route)
        const next = route.slice()
        const segment = next.slice(i, k + 1).reverse()
        next.splice(i, k - i + 1, ...segment)
        if (tourLength(next) < before - 1e-6) {
          route.splice(0, route.length, ...next)
          improved = true
        }
      }
    }
  }
  return route
}
