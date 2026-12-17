import { useState } from 'react'
import adminApi, { errorText } from '../api/adminClient'
import BrandLoader from '../Components/BrandLoader'
import { useSite } from '../context/SiteProvider'

// Edit the text on the home page, the client strip, the contact details and the export regions.
function HomeEditor() {
  const { site, loaded } = useSite()
  if (!loaded) return <BrandLoader variant="gear" label="Loading home page" />
  return <HomeForm site={site} />
}

function HomeForm({ site }) {
  const [form, setForm] = useState(() => ({
    aboutText: site.aboutText,
    contact: { ...site.contact },
    clients: site.clients.map((c) => ({ ...c })),
    regions: site.regions.map((r) => ({ name: r.name, countriesText: r.countries.join(', ') })),
  }))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')

  const setContact = (field, value) => setForm({ ...form, contact: { ...form.contact, [field]: value } })
  const setClient = (i, field, value) =>
    setForm({ ...form, clients: form.clients.map((c, j) => (j === i ? { ...c, [field]: value } : c)) })
  const removeClient = (i) => setForm({ ...form, clients: form.clients.filter((_, j) => j !== i) })
  const addClient = () => setForm({ ...form, clients: [...form.clients, { name: '', city: '' }] })
  const setRegion = (i, field, value) =>
    setForm({ ...form, regions: form.regions.map((r, j) => (j === i ? { ...r, [field]: value } : r)) })
  const removeRegion = (i) => setForm({ ...form, regions: form.regions.filter((_, j) => j !== i) })
  const addRegion = () => setForm({ ...form, regions: [...form.regions, { name: '', countriesText: '' }] })

  const save = async () => {
    setMessage('')
    setProblem('')
    setSaving(true)
    try {
      await adminApi.put('/site', {
        aboutText: form.aboutText,
        contact: form.contact,
        clients: form.clients,
        regions: form.regions.map((r) => ({
          name: r.name,
          countries: r.countriesText.split(',').map((c) => c.trim()).filter(Boolean),
        })),
      })
      setMessage('Home page saved. Refresh the website to see the changes.')
    } catch (err) {
      setProblem(errorText(err))
    }
    setSaving(false)
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h3>Home page</h3>
          <p className="admin-sub">Change the text, the client strip, the contact details and the export regions shown on the website.</p>
        </div>
        <button className="admin-btn" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {problem && <div className="alert alert-danger">{problem}</div>}

      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">About us text</p>
        <textarea
          className="admin-input"
          rows="4"
          maxLength={1000}
          value={form.aboutText}
          onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
        />
      </div>

      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Contact details</p>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="admin-label">Address *</label>
            <input className="admin-input" maxLength={200} value={form.contact.address} onChange={(e) => setContact('address', e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="admin-label">Phone *</label>
            <input className="admin-input" maxLength={60} value={form.contact.phone} onChange={(e) => setContact('phone', e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="admin-label">Contact person</label>
            <input className="admin-input" maxLength={100} value={form.contact.contactPerson} onChange={(e) => setContact('contactPerson', e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="admin-label">Email</label>
            <input className="admin-input" maxLength={120} value={form.contact.email} onChange={(e) => setContact('email', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Client strip (moving list)</p>
        <p className="admin-help mb-3">These names scroll on the home page and the Clients page. Add the city so the client shows on the map.</p>
        {form.clients.map((c, i) => (
          <div className="edit-row" key={i}>
            <input className="admin-input" placeholder="Client name" maxLength={120} value={c.name} onChange={(e) => setClient(i, 'name', e.target.value)} />
            <input className="admin-input" placeholder="City" maxLength={80} value={c.city} onChange={(e) => setClient(i, 'city', e.target.value)} />
            <button type="button" className="admin-danger" onClick={() => removeClient(i)}>Remove</button>
          </div>
        ))}
        <button type="button" className="admin-link-btn mt-2" onClick={addClient}>+ Add client</button>
      </div>

      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Locations we serve</p>
        <p className="admin-help mb-3">Separate countries with commas. Countries with a known position appear on the map.</p>
        {form.regions.map((r, i) => (
          <div className="edit-region" key={i}>
            <div className="edit-region-head">
              <input className="admin-input" placeholder="Region name" maxLength={60} value={r.name} onChange={(e) => setRegion(i, 'name', e.target.value)} />
              <button type="button" className="admin-danger" onClick={() => removeRegion(i)}>Remove region</button>
            </div>
            <textarea className="admin-input mt-2" rows="3" placeholder="Egypt, Nigeria, Kenya" value={r.countriesText} onChange={(e) => setRegion(i, 'countriesText', e.target.value)} />
          </div>
        ))}
        <button type="button" className="admin-link-btn mt-2" onClick={addRegion}>+ Add region</button>
      </div>

      <div className="text-end">
        <button className="admin-btn" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </>
  )
}

export default HomeEditor
