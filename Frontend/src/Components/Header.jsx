import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import company from '../data/company'
import categories from '../data/categories'
import { logo } from '../data/images'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  // close the Products menu when the user clicks anywhere outside it
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const closeAll = () => {
    setMenuOpen(false)
    setDropdownOpen(false)
  }

  return (
    <header className="site-header">
      <div className="top-bar">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>{company.address}</span>
          <span>
            {company.phone} &nbsp;•&nbsp; {company.email}
          </span>
        </div>
      </div>

      <nav className="navbar navbar-expand-lg main-nav">
        <div className="container">
          <Link to="/" className="navbar-brand" onClick={closeAll}>
            <img src={logo} alt={company.name} className="header-logo" />
          </Link>

          <button className="navbar-toggler" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={'collapse navbar-collapse' + (menuOpen ? ' show' : '')}>
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <Link className="nav-link" to="/" onClick={closeAll}>Home</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/#about" onClick={closeAll}>About</a>
              </li>
              <li ref={dropdownRef} className={'nav-item dropdown' + (dropdownOpen ? ' is-open' : '')}>
                <button className="nav-link dropdown-toggle nav-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                  Products
                </button>
                <ul className={'dropdown-menu' + (dropdownOpen ? ' show' : '')}>
                  <li>
                    <Link className="dropdown-item fw-semibold" to="/products" onClick={closeAll}>All products</Link>
                  </li>
                  {categories.map((c) => (
                    <li key={c.id}>
                      <Link className="dropdown-item" to={'/products?cat=' + c.id} onClick={closeAll}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/clients" onClick={closeAll}>Clients</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/locations" onClick={closeAll}>Locations</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/#contact" onClick={closeAll}>Contact</a>
              </li>
              <li className="nav-item ms-lg-3 mt-2 mt-lg-0">
                <Link className="btn-brand btn-sm-brand" to="/enquiry" onClick={closeAll}>Enquiry</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Header
