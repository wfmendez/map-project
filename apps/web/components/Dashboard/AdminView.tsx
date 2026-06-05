'use client'

/**
 * Admin desktop view — sidebar with filters + stats on the left, interactive
 * map on the right. Clicking a pin opens a detail card that lets the admin
 * mark a status change (synced to localStorage).
 */

import { useMemo, useState, useEffect } from 'react'
import type { Restaurant } from '@routeops/types'
import { VisitStatus, STATUS_COLOR } from '@routeops/types'
import { getRestaurantsWithLiveStatus, addVisit } from '../../lib/data'
import { MapView } from '../Map/MapView'
import { Sidebar } from '../Layout/Sidebar'
import { StoreDetail } from '../Map/StoreDetail'

export function AdminView() {
  const [stores, setStores]       = useState<Restaurant[]>([])
  const [selected, setSelected]   = useState<Restaurant | null>(null)
  const [search, setSearch]       = useState('')
  const [cityFilter, setCity]     = useState<string>('All')
  const [cuisineFilter, setCuis]  = useState<string>('All')
  const [statusFilter, setStatus] = useState<string>('All')

  // Re-pull from localStorage on every visit save so the map updates instantly
  const reload = () => setStores(getRestaurantsWithLiveStatus())
  useEffect(() => { reload() }, [])

  const cities   = useMemo(() => Array.from(new Set(stores.map((s) => s.city))).sort(),   [stores])
  const cuisines = useMemo(() => Array.from(new Set(stores.map((s) => s.cuisine))).sort(), [stores])

  const filtered = useMemo(() => stores.filter((s) => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.address.toLowerCase().includes(search.toLowerCase())) return false
    if (cityFilter    !== 'All' && s.city    !== cityFilter)    return false
    if (cuisineFilter !== 'All' && s.cuisine !== cuisineFilter) return false
    if (statusFilter  !== 'All' && s.status  !== statusFilter)  return false
    return true
  }), [stores, search, cityFilter, cuisineFilter, statusFilter])

  const handleStatusChange = (storeId: string, newStatus: VisitStatus, notes: string) => {
    addVisit({ storeId, rep: 'Admin', status: newStatus, notes })
    reload()
    setSelected((s) => s ? { ...s, status: newStatus } : s)
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Sidebar
        stores={stores}
        filtered={filtered}
        search={search}
        cityFilter={cityFilter}
        cuisineFilter={cuisineFilter}
        statusFilter={statusFilter}
        cities={cities}
        cuisines={cuisines}
        onSearch={setSearch}
        onCity={setCity}
        onCuisine={setCuis}
        onStatus={setStatus}
        onResetFilters={() => { setSearch(''); setCity('All'); setCuis('All'); setStatus('All') }}
      />

      <main style={{ flex: 1, position: 'relative' }}>
        <MapView
          stores={filtered}
          selected={selected}
          onSelect={setSelected}
        />
        {selected && (
          <StoreDetail
            store={selected}
            onClose={() => setSelected(null)}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>
    </div>
  )
}
