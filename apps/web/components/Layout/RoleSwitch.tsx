'use client'

// Floating top-right pill: "Admin · Field Rep" toggle. Persists via useRole.

import { useRole } from '../../hooks/useRole'

export function RoleSwitch() {
  const { role, setRole } = useRole()
  const btn = (active: boolean): React.CSSProperties => ({
    background: active ? '#CBFF47' : 'transparent',
    color:      active ? '#0A0A0A' : '#9CA3AF',
    border: 'none', borderRadius: 8, padding: '7px 14px',
    fontSize: 12, fontWeight: 700, cursor: 'pointer',
    letterSpacing: '-0.01em',
  })
  return (
    <div style={{
      position: 'fixed', top: 16, right: 16, zIndex: 1000,
      background: '#0A0A0A', border: '1px solid #1f1f1f', borderRadius: 10,
      padding: 4, display: 'flex', gap: 2, boxShadow: '0 4px 16px rgba(0,0,0,0.55)',
    }}>
      <button onClick={() => setRole('admin')} style={btn(role === 'admin')}>Admin</button>
      <button onClick={() => setRole('rep')}   style={btn(role === 'rep')}>Field Rep</button>
    </div>
  )
}
