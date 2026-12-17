import BrandLoader from '../Components/BrandLoader'
import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from '../context/AuthProvider'
import adminApi from '../api/adminClient'
import Login from './Login'
import ProductList from './ProductList'
import AddProduct from './AddProduct'
import EditProduct from './EditProduct'
import EnquiryList from './EnquiryList'
import EnquiryDetail from './EnquiryDetail'
import Overview from './Overview'
import HomeEditor from './HomeEditor'
import './admin.css'

function Centered({ children }) {
  return (
    <div className="d-flex align-items-center justify-content-center bg-light" style={{ minHeight: '100vh' }}>
      {children}
    </div>
  )
}

function Dashboard() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const onOverview = pathname === '/admin' || pathname === '/admin/'
  const onProducts = pathname.startsWith('/admin/products') && !pathname.endsWith('/new')
  const onNew = pathname.endsWith('/products/new')
  const onEnquiries = pathname.startsWith('/admin/enquiries')

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          KELSONS <span>Admin</span>
        </Link>

        <nav className="side-nav">
          <Link to="/admin" className={onOverview ? 'active' : ''}>Overview</Link>
          <Link to="/admin/products" className={onProducts ? 'active' : ''}>Products</Link>
          <Link to="/admin/products/new" className={onNew ? 'active' : ''}>Add product</Link>
          <Link to="/admin/enquiries" className={onEnquiries ? 'active' : ''}>Enquiries</Link>
          <Link to="/admin/home" className={pathname.startsWith('/admin/home') ? 'active' : ''}>Home page</Link>
        </nav>

        <div className="side-foot">
          <Link to="/" target="_blank" className="side-link">View website ↗</Link>
          <div className="side-user">{user.email}</div>
          <button className="side-logout" onClick={logout}>Logout</button>
        </div>
      </aside>

      <main className="admin-content">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<AddProduct />} />
          <Route path="products/:id/edit" element={<EditProduct />} />
          <Route path="enquiries" element={<EnquiryList />} />
          <Route path="enquiries/:id" element={<EnquiryDetail />} />
          <Route path="home" element={<HomeEditor />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  )
}

// Decides what to show: spinner, login form, "not allowed", or the dashboard
function Gate() {
  const { user, loading, logout } = useAuth()
  // result of the "am I the admin?" check, tagged with the user it belongs to
  const [access, setAccess] = useState({ uid: null, status: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    const check = async () => {
      let status = 'ok'
      try {
        await adminApi.get('/me')
      } catch (err) {
        const code = err.response && err.response.status
        status = code === 403 ? 'denied' : code === 401 ? 'unverified' : 'error'
      }
      if (!cancelled) setAccess({ uid: user.uid, status })
    }
    check()
    return () => {
      cancelled = true
    }
  }, [user, attempt])

  // keep it out of search engines
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  if (loading) {
    return <Centered><BrandLoader variant="gear" label="Checking login" /></Centered>
  }
  if (!user) return <Login />

  const status = access.uid === user.uid ? access.status : 'checking'
  if (status === 'checking') {
    return <Centered><p className="text-muted">Checking access...</p></Centered>
  }
  if (status !== 'ok') {
    const text = {
      denied: 'This account is not allowed to use the admin dashboard.',
      unverified: 'The server could not verify your login. Please sign in again.',
      error: 'Could not reach the server. Is the backend running?',
    }[status]
    return (
      <Centered>
        <div className="card shadow-sm" style={{ maxWidth: 420 }}>
          <div className="card-body text-center p-4">
            <p>{text}</p>
            {status === 'error' && (
              <button
                className="btn btn-dark me-2"
                onClick={() => {
                  setAccess({ uid: null, status: 'checking' })
                  setAttempt((n) => n + 1)
                }}
              >
                Try again
              </button>
            )}
            <button className="btn btn-outline-dark" onClick={logout}>Logout</button>
          </div>
        </div>
      </Centered>
    )
  }

  return <Dashboard />
}

function AdminApp() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}

export default AdminApp
