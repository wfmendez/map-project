'use client'

/**
 * Floating store detail card — opens when a pin is clicked on the admin map.
 * Lets the admin update the status (which writes to localStorage and
 * re-renders the marker color via the parent's reload()).
 */

import { useState } from 'react'
import type { Restaurant } from '@routeops/types'
import { VisitStatus, STATUS_COLOR } from '@routeops/types'

interface Props {
  store: Restaurant
  onClose: () => void
  onStatusChange: (storeId: string, status: VisitStatus, notes: string) => void
}

export function StoreDetail({ store, onClose, onStatusChange }: Props) {
  const [status, setStatus] = useState<VisitStatus>(store.status as VisitStatus)
  const [notes, setNotes]   = useState('')
  const [saved, setSaved]   = useState(false)
  const color = STATUS_COLOR[store.status as VisitStatus] ?? '#9CA3AF'

  const save = () => {
    onStatusChange(store.id, status, notes)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div style={{
      position: 'absolute', top: 16, right: 16, bottom: 16, width: 380,
      background: 'rgba(15,20,25,0.92)', backdropFilter: 'blur(18px) saturate(140%)',
      border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14,
      boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
      display: 'flex', flexDirection: 'column', zIndex: 100, overflow: 'hidden',
      animation: 'fadeIn 0.15s',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: color, marginTop: 5, flexShrink: 0, border: '2px solid rgba(255,255,255,0.15)' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.01em' }}>{store.name}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{store.address}</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>
              {store.cuisine} · {store.brand} · {store.zipCode}
              {store.rep && <span> · 👤 {store.rep}</span>}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#6B7280', fontSize: 20, cursor: 'pointer', padding: 0, lineHeight: 1 }} aria-label="Close">×</button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px 18px', flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: 10, color: '#6B7280', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8 }}>Current status</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {Object.values(VisitStatus).map((s) => (
            <button key={s} onClick={() => setStatus(s)} style={{
              background: status === s ? 'rgba(203,255,71,0.10)' : '#111',
              border: `1px solid ${status === s ? '#CBFF47' : '#1f1f1f'}`,
              borderRadius: 8, padding: '10px', cursor: 'pointer',
              color: '#FAFAF8', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[s] }} />
              <span style={{ fontSize: 12, fontWeight: 700 }}>{s}</span>
            </button>
          ))}
        </div>

        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 10, color: '#6B7280', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8 }}>Notes</div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Optional notes about this visit…"
            style={{
              width: '100%', background: '#111', border: '1px solid #1f1f1f',
              borderRadius: 8, padding: '10px 12px', color: '#FAFAF8', fontSize: 13,
              resize: 'vertical',
            }}
          />
        </div>

        {store.lastVisitedAt && (
          <div style={{ marginTop: 14, fontSize: 11, color: '#6B7280' }}>
            Last visited: <span style={{ color: '#E5E7EB', fontWeight: 600 }}>{store.lastVisitedAt}</span>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div style={{ padding: '14px 18px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8 }}>
        <button onClick={save} style={{
          flex: 1, background: '#CBFF47', color: '#0A0A0A', border: 'none',
          borderRadius: 8, padding: '12px', fontSize: 13, fontWeight: 800, cursor: 'pointer',
        }}>
          {saved ? '✓ Saved' : 'Save status'}
        </button>
        <a
          href={store.latitude != null && store.longitude != null
            ? `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}&travelmode=driving`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`}
          target="_blank" rel="noreferrer"
          style={{
            background: 'transparent', color: '#9CA3AF',
            border: '1px solid #2a2a2a', borderRadius: 8, padding: '12px 14px',
            fontSize: 13, fontWeight: 700, textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          🧭 Navigate
        </a>
      </div>
    </div>
  )
}
