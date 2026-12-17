// Checks the home page content sent from the admin "Home page" editor.
// Returns { error } or { data }. Keeps only the fields the site uses.
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export function readSiteForm(body) {
  if (!body || typeof body !== 'object') return { error: 'Nothing to save.' }

  const aboutText = clean(body.aboutText, 1000)
  if (aboutText === '') return { error: 'The About text cannot be empty.' }

  const contactIn = body.contact || {}
  const contact = {
    address: clean(contactIn.address, 200),
    phone: clean(contactIn.phone, 60),
    email: clean(contactIn.email, 120),
    contactPerson: clean(contactIn.contactPerson, 100),
  }
  if (contact.address === '' || contact.phone === '') return { error: 'Address and phone are required.' }

  if (!Array.isArray(body.clients) || body.clients.length > 100) return { error: 'Clients: maximum 100 entries.' }
  const clients = body.clients
    .map((c) => ({ name: clean(c && c.name, 120), city: clean(c && c.city, 80) }))
    .filter((c) => c.name !== '')

  if (!Array.isArray(body.regions) || body.regions.length > 10) return { error: 'Regions: maximum 10 entries.' }
  const regions = body.regions
    .map((r) => ({
      name: clean(r && r.name, 60),
      countries: (Array.isArray(r && r.countries) ? r.countries : [])
        .map((c) => clean(c, 60))
        .filter((c) => c !== '')
        .slice(0, 120),
    }))
    .filter((r) => r.name !== '')

  return { data: { aboutText, contact, clients, regions } }
}
