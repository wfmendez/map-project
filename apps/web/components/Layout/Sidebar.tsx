'use client'

/**
 * Admin sidebar — search box, single-select dropdowns for city/cuisine/status,
 * live stat counters per status. Designed to mirror the production app's
 * filter bar but with the simpler single-brand dataset of the demo.
 */

import type { Restaurant } from '@routeops/types'
import { VisitStatus, STATUS_COLOR } from '@routeops/types'

interface Props {
  stores:        Restaurant[]
  filtered:      Restaurant[]
  search:        string
  cityFilter:    string
  cuisineFilter: string
  statusFilter:  string
  cities:        string[]
  cuisines:      string[]
  onSearch:      (s: string) => void
  onCity:        (s: string) => void
  onCuisine:     (s: string) => void
  onStatus:      (s: string) => void
  onResetFilters: () => void
}

export function Sidebar(p: Props) {
  const counts = countByStatus(p.stores)
  return (
    <aside style={{
      width: 300, background: '#0A0A0A', borderRight: '1px solid #1f1f1f',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
    }}>
      {/* Brand */}
      <div style={{ padding: '18px 18px 14px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            width: 30, height: 30, borderRadius: 7, background: '#CBFF47',
            color: '#0A0A0A', display: 'inline-flex', alignItems: 'center',
            justifyContent: 'center', fontWeight: 900, fontSize: 14,
          }}>R</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, letterSpacing: '-0.01em' }}>RouteOps</div>
            <div style={{ fontSize: 10, color: '#6B7280', letterSpacing: '.1em', textTransform: 'uppercase', marginTop: 2 }}>Admin · Florida Demo</div>
          </div>
        </div>
      </div>

      {/* Counters */}
      <div style={{ padding: '14px 18px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ fontSize: 10, color: '#6B7280', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>Showing</div>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
          {p.filtered.length}
          <span style={{ color: '#6B7280', fontSize: 16, fontWeight: 500, marginLeft: 6 }}>/ {p.stores.length}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 14 }}>
          {([VisitStatus.Visited, VisitStatus.Pending, VisitStatus.Scheduled, VisitStatus.FollowUp] as const).map((s) => (
            <button
              key={s}
              onClick={() => p.onStatus(p.statusFilter === s ? 'All' : s)}
              style={{
                background: p.statusFilter === s ? 'rgba(203,255,71,0.08)' : '#111',
                border: `1px solid ${p.statusFilter === s ? '#CBFF47' : '#1f1f1f'}`,
                borderRadius: 8, padding: '8px 10px', cursor: 'pointer',
                color: '#FAFAF8', textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[s] }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', letterSpacing: '.04em' }}>{s.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{counts[s] ?? 0}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: '14px 18px', borderBottom: '1px solid #1f1f1f' }}>
        <input
          value={p.search}
          onChange={(e) => p.onSearch(e.target.value)}
          placeholder="Search name or address…"
          style={inputStyle}
        />
        <Select label="City"     value={p.cityFilter}    options={['All', ...p.cities]}    onChange={p.onCity} />
        <Select label="Cuisine"  value={p.cuisineFilter} options={['All', ...p.cuisines]}  onChange={p.onCuisine} />

        {(p.search || p.cityFilter !== 'All' || p.cuisineFilter !== 'All' || p.statusFilter !== 'All') && (
          <button onClick={p.onResetFilters} style={{
            marginTop: 10, width: '100%', background: 'transparent',
            border: '1px dashed #4B5563', color: '#9CA3AF',
            borderRadius: 8, padding: '8px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
          }}>Clear all filters</button>
        )}
      </div>

      <div style={{ padding: '14px 18px', marginTop: 'auto', color: '#6B7280', fontSize: 11, lineHeight: 1.5 }}>
        Demo project · 100 real chain restaurants across FL. All data is mock; no auth, no backend.
        Built as a portfolio piece showcasing a field-sales operations platform.
      </div>
    </aside>
  )
}

function Select({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void
}) {
  return (
    <label style={{ display: 'block', marginTop: 10 }}>
      <div style={{ fontSize: 10, color: '#6B7280', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', background: '#111', border: '1px solid #1f1f1f',
  borderRadius: 8, color: '#FAFAF8', padding: '9px 12px', fontSize: 13,
}

function countByStatus(stores: Restaurant[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const s of stores) out[s.status] = (out[s.status] ?? 0) + 1
  return out
}
