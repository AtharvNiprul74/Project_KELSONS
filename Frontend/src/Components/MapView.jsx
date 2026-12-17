import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Interactive map with orange pins. markers: [{ lat, lng, label }]
function MapView({ markers, height = 420, zoom = 2, center = [20, 20] }) {
  const boxRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)

  // create the map once
  useEffect(() => {
    const map = L.map(boxRef.current, { scrollWheelZoom: false }).setView(center, zoom)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    // the map may be drawn before its box has its final size; measure again once it is placed
    const timer = setTimeout(() => map.invalidateSize(), 250)
    return () => {
      clearTimeout(timer)
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // redraw the pins when the list changes
  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    layer.clearLayers()
    const points = []
    markers.forEach((m) => {
      const icon = L.divIcon({ className: 'map-pin', iconSize: [16, 16], iconAnchor: [8, 8] })
      L.marker([m.lat, m.lng], { icon }).bindTooltip(m.label).addTo(layer)
      points.push([m.lat, m.lng])
    })
    if (points.length > 1 && mapRef.current) {
      mapRef.current.fitBounds(points, { padding: [40, 40], maxZoom: 6 })
    }
  }, [markers])

  return <div ref={boxRef} className="map-box" style={{ height }} role="region" aria-label="Map" />
}

export default MapView
