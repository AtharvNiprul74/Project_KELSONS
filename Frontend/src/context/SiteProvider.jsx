import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'
import company from '../data/company'
import clients from '../data/clients'
import regions from '../data/locations'

// Text the admin can change on the home page. Until the admin saves something,
// the values from the data files are used.
const defaults = {
  aboutText: company.welcomeText,
  contact: { address: company.address, phone: company.phone, email: company.email, contactPerson: company.contactPerson },
  clients,
  regions,
}

const siteContext = createContext({ site: defaults, loaded: false })

export function SiteProvider({ children }) {
  const [saved, setSaved] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get('/site')
      .then((res) => {
        if (!cancelled && res.data) setSaved(res.data)
      })
      .catch((err) => console.error('Could not load site content:', err))
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const site = {
    aboutText: saved && saved.aboutText ? saved.aboutText : defaults.aboutText,
    contact: saved && saved.contact ? saved.contact : defaults.contact,
    clients: saved && saved.clients ? saved.clients : defaults.clients,
    regions: saved && saved.regions ? saved.regions : defaults.regions,
  }

  return <siteContext.Provider value={{ site, loaded }}>{children}</siteContext.Provider>
}

export function useSite() {
  return useContext(siteContext)
}
