import { Link } from 'react-router-dom'
import company from '../data/company'
import { aboutBanner } from '../data/images'

// Areas of the foundry process that the company builds equipment for
const areas = [
  {
    title: 'Sand Preparation',
    text: 'Sand mullers, green sand mixers, sand sievers, intensive mixers, sand coolers and automatic sand and chemical addition systems.',
  },
  {
    title: 'Moulding',
    text: 'Moulding machines, shell moulding machines, cast iron moulding boxes, pallet cars, transfer trolleys and mould pushers.',
  },
  {
    title: 'Core Making',
    text: 'Core sand mixers, cold box and shell core shooters and core ovens.',
  },
  {
    title: 'Melting & Metal Handling',
    text: 'Cupolas, chargers, ladles, ladle handlers, conveyors, bucket elevators, screw feeders and storage hoppers.',
  },
  {
    title: 'Fettling',
    text: 'Knockout machines, shot blasting and blasting booth systems, and grinders.',
  },
  {
    title: 'Testing Laboratory',
    text: 'Equipment for testing foundry sand and metal.',
  },
]

function About() {
  return (
    <>
      <section className="about-hero">
        <img src={aboutBanner} alt="" className="about-hero-img" />
        <div className="about-hero-overlay">
          <div className="container">
            <p className="banner-kicker">{company.since}</p>
            <h1 className="about-hero-title">About {company.name}</h1>
            <p className="about-hero-crumb">
              <Link to="/">Home</Link> / About Us
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7 about-intro">
              <p className="eyebrow">Who We Are</p>
              <h2 className="section-title">Foundry Equipment from Kolhapur</h2>
              <p>
                {company.name} is a foundry equipment manufacturer and supplier based in Shiroli MIDC, Kolhapur,
                Maharashtra. The company was established in 1994 and brings more than three decades of experience
                to foundry and engineering customers in India and overseas.
              </p>
              <p>
                The business is known for quality products and for looking after its customers. Its work covers
                foundry equipment, foundry sand testing equipment and metal testing equipment, so a single supplier
                can serve most stages of a foundry.
              </p>
              <p>
                The proprietor is Mr. Ravikumar Kelginmath. A related company, Kelsons Enterprises, has operated
                since 2002.
              </p>
            </div>
            <div className="col-lg-5">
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

      <section className="section section-soft">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">What We Cover</p>
            <h2 className="section-title">Equipment for Every Stage of the Foundry</h2>
          </div>
          <div className="about-area-grid">
            {areas.map((a) => (
              <div className="about-area" key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <div className="about-cta">
            <div>
              <h3>Turnkey Foundry Sand Plants</h3>
              <p>
                We also offer turnkey solutions for foundry sand plant projects. Send us your requirements and our
                team will get back to you.
              </p>
            </div>
            <div className="about-cta-actions">
              <Link to="/enquiry" className="btn-brand">Send Enquiry</Link>
              <Link to="/#products" className="about-cta-link">View Products &rarr;</Link>
            </div>
          </div>
          <p className="about-address">
            {company.address} &nbsp;•&nbsp; {company.phone} &nbsp;•&nbsp; {company.email}
          </p>
        </div>
      </section>
    </>
  )
}

export default About
