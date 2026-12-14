import { Link } from 'react-router-dom'
import Banner from '../Components/Banner'
import ProductGrid from '../Components/ProductGrid'
import company from '../data/company'

function Home() {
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
              <p className="lead-text">{company.welcomeText}</p>
              <ul className="about-chips">
                {company.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <Link to="/about" className="btn-brand" onClick={() => window.scrollTo(0, 0)}>View Our Range</Link>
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

      {/* Products: one vertical card per product in a responsive grid */}
      <section id="products" className="section section-soft">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">What We Make</p>
            <h2 className="section-title">Our Products</h2>
          </div>
          <ProductGrid />
        </div>
      </section>

      {/* Contact Us: navy details panel beside a tall map */}
      <section id="contact" className="section bg-white">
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
                  <span className="contact-value">{company.address}</span>
                </li>
                <li>
                  <span className="contact-label">Phone</span>
                  <span className="contact-value">{company.phone}</span>
                </li>
                <li>
                  <span className="contact-label">Contact Person</span>
                  <span className="contact-value">{company.contactPerson}</span>
                </li>
                <li>
                  <span className="contact-label">Email</span>
                  <span className="contact-value">{company.email}</span>
                </li>
              </ul>
              <Link to="/enquiry" className="btn-brand">Send Enquiry</Link>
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
