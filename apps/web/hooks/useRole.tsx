'use client'

// Demo "auth" — there is no real login. The user picks Admin or Field Rep
// from a switch in the top-right of the screen and the choice is persisted
// to localStorage so reloads keep the selected view.

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import type { Role } from '@routeops/types'

const KEY = 'routeops:role'

interface Ctx { role: Role; setRole: (r: Role) => void; ready: boolean }
const RoleCtx = createContext<Ctx>({ role: 'admin', setRole: () => {}, ready: false })

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>('admin')
  const [ready, setReady]    = useState(false)

  useEffect(() => {
    const saved = (typeof window !== 'undefined' && window.localStorage.getItem(KEY)) as Role | null
    if (saved === 'admin' || saved === 'rep') setRoleState(saved)
    setReady(true)
  }, [])

  const setRole = (r: Role) => {
    setRoleState(r)
    if (typeof window !== 'undefined') window.localStorage.setItem(KEY, r)
  }
  return <RoleCtx.Provider value={{ role, setRole, ready }}>{children}</RoleCtx.Provider>
}

export function useRole() { return useContext(RoleCtx) }
