import { Link } from 'react-router-dom'
import Banner from '../Components/Banner'
import ProductGrid from '../Components/ProductGrid'
import company from '../data/company'
import categories from '../data/categories'
import ClientMarquee from '../Components/ClientMarquee'
import { useSite } from '../context/SiteProvider'
import { regionImages } from '../data/locations'

function Home() {
  const { site } = useSite()
  const goTop = () => window.scrollTo(0, 0)

  return (
    <>
      <Banner />

      {/* About Us: text + highlights on the left, stat boxes on the right */}
      <section id="about" className="section bg-white">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6 about-text">
              <p className="eyebrow">About Us</p>
              <h2 className="section-title">Welcome to {company.name}</h2>
              <p className="lead-text">{site.aboutText}</p>
              <ul className="about-chips">
                {company.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <Link to="/about" className="btn-brand" onClick={goTop}>View Our Range</Link>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                {company.stats.map((s) => (
                  <div className="col-6" key={s.label}>
                    <div className="stat-card">
                      <span className="stat-value">{s.value}</span>
                      <span className="stat-label">{s.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product categories, each linking to its products */}
      <section id="range" className="section section-soft">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Our Range</p>
            <h2 className="section-title">Browse by Category</h2>
          </div>
          <div className="row g-4 mt-1">
            {categories.map((c) => (
              <div className="col-md-6 col-lg-4" key={c.id}>
                <Link to={'/products?cat=' + c.id} className="range-card" onClick={goTop}>
                  <span className="range-name">{c.name}</span>
                  <span className="range-blurb">{c.blurb}</span>
                  <span className="range-link">View products &rarr;</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products: the first six, then a link to the full list */}
      <section id="products" className="section bg-white">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">What We Make</p>
            <h2 className="section-title">Featured Products</h2>
          </div>
          <ProductGrid limit={6} />
          <div className="section-cta">
            <Link to="/products" className="btn-brand" onClick={goTop}>View all products</Link>
          </div>
        </div>
      </section>

      {/* Clients: a short list, then the full page */}
      <section id="clients" className="section section-soft">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Trusted By</p>
            <h2 className="section-title">Our Clients</h2>
            <p className="lead-text">{site.clients.length} completed sand plant projects across India.</p>
          </div>
          <div className="mt-4">
            <ClientMarquee clients={site.clients} />
          </div>
          <div className="section-cta">
            <Link to="/clients" className="btn-brand" onClick={goTop}>See all clients</Link>
          </div>
        </div>
      </section>

      {/* Locations: export regions summary */}
      <section id="locations" className="section bg-white">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Export Reach</p>
            <h2 className="section-title">Locations We Serve</h2>
            <p className="lead-text">Machines shipped from Kolhapur to customers in these regions.</p>
          </div>
          <div className="row g-4 mt-1">
            {site.regions.map((r) => (
              <div className="col-6 col-lg-3" key={r.name}>
                <div className="region-tile">
                  <img
                    src={regionImages[r.name]}
                    alt=""
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                  <div className="region-tile-text">
                    <span className="region-tile-name">{r.name}</span>
                    <span className="region-tile-count">{r.countries.length} countries</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="section-cta">
            <Link to="/locations" className="btn-brand" onClick={goTop}>See all locations</Link>
          </div>
        </div>
      </section>

      {/* Contact Us: navy details panel beside a tall map */}
      <section id="contact" className="section section-soft">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Get In Touch</p>
            <h2 className="section-title">Contact Us</h2>
          </div>

          <div className="contact-wrap mt-5">
            <div className="contact-panel">
              <h3 className="contact-heading">Contact Details</h3>
              <ul className="contact-list">
                <li>
                  <span className="contact-label">Address</span>
                  <span className="contact-value">{site.contact.address}</span>
                </li>
                <li>
                  <span className="contact-label">Phone</span>
                  <span className="contact-value">{site.contact.phone}</span>
                </li>
                <li>
                  <span className="contact-label">Contact Person</span>
                  <span className="contact-value">{site.contact.contactPerson}</span>
                </li>
                <li>
                  <span className="contact-label">Email</span>
                  <span className="contact-value">{site.contact.email}</span>
                </li>
              </ul>
              <Link to="/enquiry" className="btn-brand" onClick={goTop}>Send Enquiry</Link>
            </div>

            <div className="contact-map">
              <iframe
                title="Kelsons location"
                src="https://www.google.com/maps?q=16.7568066,74.2666974&z=15&output=embed"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
