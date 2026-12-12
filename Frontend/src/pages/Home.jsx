import Banner from '../Components/Banner'
import ProductSlider from '../Components/ProductSlider'
import company from '../data/company'

function Home() {
  return (
    <>
      <Banner />

      <section id="about" className="section bg-white">
        <div className="container text-center">
          <p className="eyebrow">About Us</p>
          <h2 className="section-title">Welcome to {company.name}</h2>
          <p className="lead-text">{company.welcomeText}</p>
        </div>
      </section>

      <section id="products" className="section section-soft">
        <div className="container text-center">
          <p className="eyebrow">What We Make</p>
          <h2 className="section-title">Our Products</h2>
          <ProductSlider />
        </div>
      </section>

      <section id="contact" className="section bg-white">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Get In Touch</p>
            <h2 className="section-title">Contact Us</h2>
          </div>
          <div className="row g-4 mt-2 align-items-stretch">
            <div className="col-md-6">
              <div className="contact-box">
                <p><strong>Address</strong><br />{company.address}</p>
                <p><strong>Phone</strong><br />{company.phone}</p>
                <p><strong>Contact Person</strong><br />{company.contactPerson}</p>
                <p className="mb-0"><strong>Email</strong><br />{company.email}</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="map-box">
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
        </div>
      </section>
    </>
  )
}

export default Home
