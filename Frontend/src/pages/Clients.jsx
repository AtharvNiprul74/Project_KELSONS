import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MapView from '../Components/MapView'
import ClientMarquee from '../Components/ClientMarquee'
import { initials } from '../Components/clientUtils'
import { useSite } from '../context/SiteProvider'
import { cityCoords, headOffice } from '../data/coords'
import { clientNotes } from '../data/clients'

// Clients and completed projects: moving strip, map of cities, searchable list
function Clients() {
  const { site } = useSite()
  const clients = site.clients
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = clients.filter((c) => q === '' || (c.name + ' ' + c.city).toLowerCase().includes(q))

  // one pin per city, labelled with how many clients are there
  const markers = useMemo(() => {
    const byCity = {}
    clients.forEach((c) => {
      byCity[c.city] = (byCity[c.city] || 0) + 1
    })
    const pins = Object.entries(byCity)
      .filter(([city]) => cityCoords[city])
      .map(([city, n]) => ({
        lat: cityCoords[city][0],
        lng: cityCoords[city][1],
        label: city + ' (' + n + (n === 1 ? ' client)' : ' clients)'),
      }))
    return [{ lat: headOffice.lat, lng: headOffice.lng, label: headOffice.label }, ...pins]
  }, [clients])

  return (
    <>
      <div className="page-title-bar">
        <div className="container">
          <h1>Our Clients</h1>
          <small><Link to="/">Home</Link> / Clients</small>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="clients-top">
            <div>
              <p className="eyebrow">Successfully completed</p>
              <h2 className="section-title text-start">Kelsons sand plant projects</h2>
              <p className="lead-text mb-0">{clients.length} projects for foundries and manufacturers across India.</p>
            </div>
            <input
              className="search-input"
              type="search"
              placeholder="Search by client or city"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search clients"
            />
          </div>
        </div>

        <div className="mt-4">
          <ClientMarquee clients={clients} />
        </div>

        <div className="container">
          <div className="map-wrap mt-5">
            <MapView markers={markers} height={400} zoom={5} center={[17.0, 74.0]} />
          </div>

          <div className="client-grid mt-5">
            {shown.map((c) => (
              <div className="client-card client-card-row" key={c.name + c.city}>
                <span className="client-avatar">{initials(c.name)}</span>
                <span className="client-text">
                  <span className="client-name">{c.name}</span>
                  <span className="client-city">{c.city}</span>
                </span>
              </div>
            ))}
          </div>
          {shown.length === 0 && <p className="empty-line mt-3">No clients match your search.</p>}

          <div className="client-notes mt-5">
            {clientNotes.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default Clients
