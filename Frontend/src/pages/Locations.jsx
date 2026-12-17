import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MapView from '../Components/MapView'
import { useSite } from '../context/SiteProvider'
import { countryCoords, headOffice } from '../data/coords'
import { baseLocation, agentNote } from '../data/locations'

// Export regions with the countries in each, a map of them, and a search box
function Locations() {
  const { site } = useSite()
  const regions = site.regions
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const groups = regions
    .map((r) => ({ ...r, shown: r.countries.filter((c) => q === '' || c.toLowerCase().includes(q)) }))
    .filter((r) => r.shown.length > 0)
  const countryCount = new Set(regions.flatMap((r) => r.countries)).size

  // one pin per country that has a known position
  const markers = useMemo(() => {
    const names = new Set(regions.flatMap((r) => r.countries))
    const pins = [...names]
      .filter((n) => countryCoords[n])
      .map((n) => ({ lat: countryCoords[n][0], lng: countryCoords[n][1], label: n }))
    return [{ lat: headOffice.lat, lng: headOffice.lng, label: headOffice.label }, ...pins]
  }, [regions])

  return (
    <>
      <div className="page-title-bar">
        <div className="container">
          <h1>Locations We Serve</h1>
          <small><Link to="/">Home</Link> / Locations</small>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5">
              <div className="base-card h-100">
                <p className="eyebrow eyebrow-light">Our base</p>
                <h3 className="base-title">Shiroli MIDC, Kolhapur</h3>
                <p className="mb-0">{baseLocation}</p>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="row g-3 h-100">
                <div className="col-6">
                  <div className="stat-card h-100">
                    <span className="stat-value">{countryCount}</span>
                    <span className="stat-label">Countries served</span>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-card h-100">
                    <span className="stat-value">{regions.length}</span>
                    <span className="stat-label">Regions</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="map-wrap mt-5">
            <MapView markers={markers} height={460} zoom={2} center={[15, 30]} />
          </div>

          <div className="clients-top mt-5">
            <h2 className="section-title text-start mb-0">Export regions</h2>
            <input
              className="search-input"
              type="search"
              placeholder="Search a country"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search countries"
            />
          </div>

          <div className="row g-4 mt-1">
            {groups.map((r) => (
              <div className="col-md-6" key={r.name}>
                <div className="region-card">
                  <div className="region-head">
                    <span className="region-name">{r.name}</span>
                    <span className="region-count">{r.shown.length}</span>
                  </div>
                  <div className="chip-list">
                    {r.shown.map((c) => (
                      <span className="chip" key={c}>{c}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {groups.length === 0 && <p className="empty-line mt-3">No country matches your search.</p>}

          <p className="agent-note mt-4">{agentNote}</p>
        </div>
      </section>
    </>
  )
}

export default Locations
