// Shared domain types for RouteOps — a portfolio demo of a field-sales
// operations platform.

export enum VisitStatus {
  Visited        = 'Visited',
  Pending        = 'Pending to Visit',
  Scheduled      = 'Scheduled',
  FollowUp       = 'Follow up',
}

export const STATUS_COLOR: Record<VisitStatus, string> = {
  [VisitStatus.Visited]:   '#22C55E',  // green
  [VisitStatus.Pending]:   '#F59E0B',  // amber
  [VisitStatus.Scheduled]: '#3B82F6',  // blue
  [VisitStatus.FollowUp]:  '#8B5CF6',  // purple
}

export interface Restaurant {
  id:        string
  name:      string
  brand:     string
  cuisine:   string
  address:   string
  city:      string
  state:     string
  zipCode:   string
  latitude:  number | null
  longitude: number | null
  status:    VisitStatus | string
  rep:       string | null
  lastVisitedAt: string | null
  notes:     string
  active:    boolean
}

/** A visit logged by a rep (stored in localStorage in the demo). */
export interface VisitLog {
  id:         string             // local UUID
  storeId:    string             // Restaurant.id
  visitedAt:  string             // ISO datetime
  rep:        string             // rep name (from current role)
  status:     VisitStatus | string
  notes:      string
  position?:  { lat: number; lng: number } | null
}

export type Role = 'admin' | 'rep'
