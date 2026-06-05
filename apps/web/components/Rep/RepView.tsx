'use client'

/**
 * Field Rep mobile-first view — full-screen map, status filter chips,
 * tap-to-check-in bottom sheet, and a peek carousel of the closest stores
 * so the rep always sees what's next without scrolling.
 */

import { useEffect, useMemo, useState } from 'react'
import type { Restaurant } from '@routeops/types'
import { VisitStatus, STATUS_COLOR } from '@routeops/types'
import { getRestaurantsWithLiveStatus, addVisit } from '../../lib/data'
import { haversineDistance } from '@routeops/map-utils'
import { MapView } from '../Map/MapView'

const STATUSES = ['All', VisitStatus.Pending, VisitStatus.Visited, VisitStatus.Scheduled, VisitStatus.FollowUp] as const
type StatusF = (typeof STATUSES)[number]

// Fake GPS — Tampa-ish coordinates so the demo always shows "nearby" stores
const DEMO_LOCATION = { lat: 27.95, lng: -82.46 }

export function RepView() {
  const [stores, setStores]     = useState<Restaurant[]>([])
  const [filter, setFilter]     = useState<StatusF>('All')
  const [selected, setSelected] = useState<Restaurant | null>(null)
  const reload = () => setStores(getRestaurantsWithLiveStatus())
  useEffect(() => { reload() }, [])

  const visible = useMemo(() => stores.filter((s) =>
    filter === 'All' ? true : s.status === filter
  ), [stores, filter])

  const ranked = useMemo(() => {
    return visible
      .filter((s) => s.latitude != null && s.longitude != null)
      .map((s) => ({ s, d: haversineDistance(DEMO_LOCATION, { lat: s.latitude!, lng: s.longitude! }) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 10)
  }, [visible])

  const counts: Record<string, number> = {}
  for (const s of stores) counts[s.status] = (counts[s.status] ?? 0) + 1

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#0A0A0A' }}>
      <MapView stores={visible} selected={selected} onSelect={setSelected} />

      {/* Status filter chips */}
      <div className="cm-chips" style={{
        position: 'absolute', top: 12, left: 12, right: 80, zIndex: 15,
        display: 'flex', gap: 6, overflowX: 'auto', padding: '4px 0',
      }}>
        {STATUSES.map((s) => {
          const active = filter === s
          const dot = s === 'All' ? null : STATUS_COLOR[s]
          const count = s === 'All' ? stores.length : (counts[s] ?? 0)
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 12px', borderRadius: 999,
                background: active ? '#CBFF47' : 'rgba(20,20,20,0.92)',
                color: active ? '#0A0A0A' : '#E5E7EB',
                border: `1px solid ${active ? '#CBFF47' : '#1f1f1f'}`,
                backdropFilter: 'blur(8px)',
                fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0, cursor: 'pointer',
              }}
            >
              {dot && <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot }} />}
              {s === 'All' ? 'All' : s.split(' ')[0]}
              <span style={{ opacity: 0.6, fontWeight: 600 }}>· {count}</span>
            </button>
          )
        })}
      </div>

      {/* Nearby carousel — visible when no store is selected */}
      {!selected && ranked.length > 0 && (
        <div className="cm-chips" style={{
          position: 'absolute', bottom: 16, left: 0, right: 0,
          display: 'flex', gap: 10, overflowX: 'auto',
          padding: '8px 12px', zIndex: 12,
        }}>
          <div style={{
            flexShrink: 0, padding: '8px 12px',
            background: 'rgba(15,20,25,0.78)', backdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: 999,
            color: '#9CA3AF', fontSize: 10, fontWeight: 700,
            letterSpacing: '0.06em', textTransform: 'uppercase',
            alignSelf: 'center',
          }}>📍 Nearby</div>
          {ranked.map(({ s, d }) => {
            const color = STATUS_COLOR[s.status as VisitStatus] ?? '#9CA3AF'
            return (
              <button key={s.id} onClick={() => setSelected(s)} style={{
                flexShrink: 0, width: 220, padding: '10px 12px',
                background: 'rgba(15,20,25,0.85)', backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12,
                boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
                color: '#FAFAF8', textAlign: 'left', cursor: 'pointer',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#CBFF47', flexShrink: 0 }}>{d < 1 ? d.toFixed(1) : Math.round(d)} mi</span>
                </div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.address}</div>
              </button>
            )
          })}
        </div>
      )}

      {/* Check-in sheet */}
      {selected && <CheckInSheet store={selected} onClose={() => setSelected(null)} onSaved={() => { reload(); setSelected(null) }} />}
    </div>
  )
}

function CheckInSheet({ store, onClose, onSaved }: { store: Restaurant; onClose: () => void; onSaved: () => void }) {
  const [notes, setNotes]   = useState('')
  const [status, setStatus] = useState<VisitStatus>(VisitStatus.Visited)

  const submit = () => {
    addVisit({ storeId: store.id, rep: 'Field Rep', status, notes, position: DEMO_LOCATION })
    onSaved()
  }

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 60, animation: 'fadeIn 0.15s' }} />
      <div style={{
        position: 'fixed', left: 0, right: 0, bottom: 0,
        background: '#0F1419', borderTop: '1px solid #1f1f1f',
        borderTopLeftRadius: 16, borderTopRightRadius: 16,
        padding: '14px 18px 24px', zIndex: 61,
        animation: 'slideUp 0.2s',
        paddingBottom: 'calc(24px + env(safe-area-inset-bottom))',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: '#2a2a2a', margin: '0 auto 14px' }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: STATUS_COLOR[store.status as VisitStatus] ?? '#9CA3AF', marginTop: 4, flexShrink: 0, border: '2px solid rgba(255,255,255,0.15)' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{store.name}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{store.address}</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>{store.cuisine} · {store.city}</div>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: 'transparent', border: 'none', color: '#6B7280', fontSize: 22, cursor: 'pointer', padding: 0, lineHeight: 1 }}>×</button>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 10, color: '#9CA3AF', letterSpacing: '.06em', fontWeight: 700, marginBottom: 8 }}>NEW STATUS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {Object.values(VisitStatus).map((s) => (
              <button key={s} onClick={() => setStatus(s)} style={{
                background: status === s ? 'rgba(203,255,71,0.10)' : '#1a1a1a',
                border: `1px solid ${status === s ? '#CBFF47' : '#2a2a2a'}`,
                borderRadius: 8, padding: '10px', color: '#FAFAF8',
                fontSize: 12, fontWeight: 700, textAlign: 'left',
                display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[s] }} />
                {s}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
          placeholder="Notes (optional)…"
          style={{ marginTop: 12, width: '100%', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, padding: '10px 12px', color: '#E5E7EB', fontSize: 13, resize: 'none' }}
        />

        <button onClick={submit} style={{
          marginTop: 12, width: '100%', height: 48, borderRadius: 10,
          background: '#CBFF47', color: '#0A0A0A', border: 'none',
          fontSize: 14, fontWeight: 800, cursor: 'pointer',
        }}>
          ✓ Log visit
        </button>
      </div>
    </>
  )
}
