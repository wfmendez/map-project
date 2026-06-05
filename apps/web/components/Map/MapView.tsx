'use client'

/**
 * MapView — Google Maps wrapper with status-colored DOM markers.
 *
 * Uses `AdvancedMarkerElement` so each pin can be a small DOM element
 * (colored dot + cuisine emoji) instead of a static image. Matches the
 * production app's marker style.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { APIProvider, Map as GMap, useMap } from '@vis.gl/react-google-maps'
import type { Restaurant } from '@routeops/types'
import { STATUS_COLOR } from '@routeops/types'

const FL_CENTER = { lat: 27.95, lng: -81.76 }   // central Florida

interface Props {
  stores:   Restaurant[]
  selected: Restaurant | null
  onSelect: (s: Restaurant | null) => void
}

export function MapView({ stores, selected, onSelect }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ''
  if (!apiKey) return <MissingKey />

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <APIProvider apiKey={apiKey} libraries={['marker']}>
        <GMap
          defaultCenter={FL_CENTER}
          defaultZoom={7}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          mapId="routeops-map"
          colorScheme="DARK"
          style={{ width: '100%', height: '100%' }}
        >
          <StoresLayer stores={stores} selected={selected} onSelect={onSelect} />
        </GMap>
      </APIProvider>
    </div>
  )
}

function StoresLayer({ stores, selected, onSelect }: Props) {
  const map = useMap()
  useEffect(() => {
    if (!map) return
    let cancelled = false
    const markers: google.maps.marker.AdvancedMarkerElement[] = []

    ;(async () => {
      const lib = await google.maps.importLibrary('marker') as google.maps.MarkerLibrary
      if (cancelled) return
      const { AdvancedMarkerElement } = lib

      for (const st of stores) {
        if (st.latitude == null || st.longitude == null) continue
        const isSel = selected?.id === st.id
        const color = STATUS_COLOR[st.status as keyof typeof STATUS_COLOR] ?? '#9CA3AF'

        const wrap = document.createElement('div')
        wrap.style.cssText = 'cursor:pointer;display:flex;align-items:center;justify-content:center;'
        const dot = document.createElement('div')
        dot.style.cssText = [
          `width:${isSel ? 22 : 14}px; height:${isSel ? 22 : 14}px;`,
          'border-radius:50%;', `background:${color};`,
          `border:${isSel ? '3px' : '2px'} solid ${isSel ? '#CBFF47' : '#0A0A0A'};`,
          isSel ? 'box-shadow:0 0 0 4px rgba(203,255,71,0.25),0 4px 12px rgba(0,0,0,0.5);'
                : 'box-shadow:0 2px 6px rgba(0,0,0,0.5);',
        ].join('')
        wrap.appendChild(dot)

        const marker = new AdvancedMarkerElement({
          position: { lat: st.latitude, lng: st.longitude },
          content:  wrap,
          title:    st.name,
          gmpClickable: true,
          zIndex:   isSel ? 100 : 10,
        } as google.maps.marker.AdvancedMarkerElementOptions)
        marker.map = map
        marker.addListener('gmp-click', () => onSelect(st))
        markers.push(marker)
      }

      // Auto-fit bounds on first load
      if (stores.length > 0) {
        const bounds = new google.maps.LatLngBounds()
        for (const s of stores) {
          if (s.latitude != null && s.longitude != null) bounds.extend({ lat: s.latitude, lng: s.longitude })
        }
        if (!bounds.isEmpty()) map.fitBounds(bounds, 60)
      }
    })()

    return () => { cancelled = true; for (const m of markers) m.map = null }
  }, [map, stores, selected, onSelect])

  return null
}

function MissingKey() {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', padding: 32, textAlign: 'center' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Missing Google Maps API key</div>
        <div style={{ fontSize: 12, color: '#6B7280' }}>Add <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to <code>.env.local</code> and reload.</div>
      </div>
    </div>
  )
}
