'use client'

/**
 * RouteOps · main page
 *
 * Single SPA-style screen with two modes selected via a role switch in
 * the top-right:
 *   • Admin   → desktop map dashboard + stats panel + filters sidebar
 *   • Rep     → mobile-first map with quick check-in + route planning
 *
 * The whole demo runs against bundled JSON + localStorage — no auth,
 * no backend, no Airtable. The UI mirrors the production product the
 * codebase ships with internally.
 */

import { useEffect, useState } from 'react'
import { RoleProvider, useRole } from '../hooks/useRole'
import { AdminView } from '../components/Dashboard/AdminView'
import { RepView }   from '../components/Rep/RepView'
import { RoleSwitch } from '../components/Layout/RoleSwitch'

export default function Page() {
  return (
    <RoleProvider>
      <Body />
    </RoleProvider>
  )
}

function Body() {
  const { role, ready } = useRole()
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  if (!ready || !mounted) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #1f1f1f', borderTopColor: '#CBFF47', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  return (
    <>
      <RoleSwitch />
      {role === 'admin' ? <AdminView /> : <RepView />}
    </>
  )
}
