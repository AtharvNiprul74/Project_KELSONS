import { Link } from 'react-router-dom'
import company from '../data/company'
import { useProducts } from '../context/ProductsProvider'

// The footer lists only the first few products, so the footer keeps a fixed height as products are added
const FOOTER_PRODUCT_LIMIT = 6
import { logo } from '../data/images'

function Footer() {
  const { products } = useProducts()
  return (
    <footer className="site-footer">
      <div className="container py-5">
        {/* All four columns sit side by side on one row */}
        <div className="footer-row">
          <div className="footer-col footer-brand-col">
            <img src={logo} alt={company.name} className="footer-logo" />
            <p className="footer-tagline">{company.tagline}</p>
            <div className="footer-social">
              <a href={company.facebook}>Facebook</a>
              <a href={company.linkedin}>LinkedIn</a>
              <a href={company.instagram}>Instagram</a>
            </div>
          </div>

          <div className="footer-col">
            <h6 className="footer-title">Quick Links</h6>
            <ul className="footer-list">
              <li><Link to="/">Home</Link></li>
              <li><a href="/#about">About</a></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/clients">Clients</Link></li>
              <li><Link to="/locations">Locations</Link></li>
              <li><a href="/#contact">Contact</a></li>
              <li><Link to="/enquiry">Enquiry</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h6 className="footer-title">Products</h6>
            <ul className="footer-list">
              {products.slice(0, FOOTER_PRODUCT_LIMIT).map((p) => (
                <li key={p.id}><Link to={'/product/' + p.id}>{p.title}</Link></li>
              ))}
              {products.length > FOOTER_PRODUCT_LIMIT && (
                <li><a href="/#products">View all products →</a></li>
              )}
            </ul>
          </div>

          <div className="footer-col">
            <h6 className="footer-title">Contact</h6>
            <ul className="footer-list footer-info">
              <li>{company.address}</li>
              <li>{company.phone}</li>
              <li>{company.contactPerson}</li>
              <li>{company.email}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-bottom py-3">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} {company.name}. All rights reserved.</span>
          <ul className="footer-bottom-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><a href="/#products">Products</a></li>
            <li><Link to="/enquiry">Enquiry</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export default Footer
