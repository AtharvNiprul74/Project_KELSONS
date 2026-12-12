import { Link } from 'react-router-dom'
import company from '../data/company'
import { useProducts } from '../context/ProductsProvider'
import { logo } from '../data/images'

function Footer() {
  const { products } = useProducts()
  return (
    <footer className="site-footer">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-md-4">
            <img src={logo} alt={company.name} className="footer-logo mb-3" />
            <p className="small">{company.tagline}</p>
            <div className="d-flex gap-3 small">
              <a href={company.facebook}>Facebook</a>
              <a href={company.linkedin}>LinkedIn</a>
              <a href={company.instagram}>Instagram</a>
            </div>
          </div>

          <div className="col-6 col-md-4">
            <h6 className="footer-title">Quick Links</h6>
            <ul className="list-unstyled small">
              <li><Link to="/">Home</Link></li>
              <li><a href="/#about">About</a></li>
              <li><a href="/#products">Products</a></li>
              <li><a href="/#contact">Contact</a></li>
              <li><Link to="/enquiry">Enquiry</Link></li>
            </ul>
            <h6 className="footer-title mt-3">Products</h6>
            <ul className="list-unstyled small">
              {products.map((p) => (
                <li key={p.id}><Link to={'/product/' + p.id}>{p.title}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-6 col-md-4">
            <h6 className="footer-title">Contact</h6>
            <p className="small mb-1">{company.address}</p>
            <p className="small mb-1">{company.phone}</p>
            <p className="small mb-1">{company.contactPerson}</p>
            <p className="small mb-1">{company.email}</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom text-center py-3 small">
        © {new Date().getFullYear()} {company.name}. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
