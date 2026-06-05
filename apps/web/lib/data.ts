// Demo data layer. Reads from the bundled restaurants.json and merges in any
// visit logs the user has created in localStorage. In a real product this
// would be a remote API → DB call; for the portfolio demo a local file +
// localStorage is enough to drive the entire UI.

import type { Restaurant, VisitLog } from '@routeops/types'
import restaurantsRaw from '../data/restaurants.json'

const VISITS_KEY = 'routeops:visits'

export function getAllRestaurants(): Restaurant[] {
  return restaurantsRaw as Restaurant[]
}

/** All visit logs stored in this browser. */
export function getVisits(): VisitLog[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(VISITS_KEY)
    return raw ? (JSON.parse(raw) as VisitLog[]) : []
  } catch { return [] }
}

export function saveVisits(visits: VisitLog[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(VISITS_KEY, JSON.stringify(visits))
}

export function addVisit(v: Omit<VisitLog, 'id' | 'visitedAt'> & { visitedAt?: string }) {
  const all = getVisits()
  const id  = 'v_' + Math.random().toString(36).slice(2, 10)
  const entry: VisitLog = {
    id,
    visitedAt: v.visitedAt ?? new Date().toISOString(),
    storeId:   v.storeId,
    rep:       v.rep,
    status:    v.status,
    notes:     v.notes ?? '',
    position:  v.position ?? null,
  }
  saveVisits([entry, ...all])
  return entry
}

/**
 * Returns restaurants with their status overridden by the latest visit log
 * stored in this browser (so "Check in" actions immediately reflect on the map).
 */
export function getRestaurantsWithLiveStatus(): Restaurant[] {
  const base   = getAllRestaurants()
  const visits = getVisits()
  if (visits.length === 0) return base
  const latestByStore = new Map<string, VisitLog>()
  for (const v of visits) {
    const prev = latestByStore.get(v.storeId)
    if (!prev || prev.visitedAt < v.visitedAt) latestByStore.set(v.storeId, v)
  }
  return base.map((r) => {
    const v = latestByStore.get(r.id)
    return v ? { ...r, status: v.status, lastVisitedAt: v.visitedAt.split('T')[0] } : r
  })
}
