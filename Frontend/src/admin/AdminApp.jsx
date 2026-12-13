import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '../context/AuthProvider'
import adminApi from '../api/adminClient'
import Login from './Login'
import ProductList from './ProductList'
import AddProduct from './AddProduct'
import EnquiryList from './EnquiryList'
import EnquiryDetail from './EnquiryDetail'

function Centered({ children }) {
  return (
    <div className="d-flex align-items-center justify-content-center bg-light" style={{ minHeight: '100vh' }}>
      {children}
    </div>
  )
}

function Dashboard() {
  const { user, logout } = useAuth()
  return (
    <div className="bg-light" style={{ minHeight: '100vh' }}>
      <nav className="navbar navbar-dark bg-dark px-3">
        <div className="d-flex align-items-center gap-3">
          <Link className="navbar-brand" to="/admin">Kelsons Admin</Link>
          <Link className="text-white text-decoration-none" to="/admin">Products</Link>
          <Link className="text-white text-decoration-none" to="/admin/enquiries">Enquiries</Link>
        </div>
        <div className="d-flex align-items-center gap-3">
          <Link to="/" target="_blank" className="btn btn-sm btn-outline-light">View site</Link>
          <span className="text-white-50 small d-none d-md-inline">{user.email}</span>
          <button className="btn btn-sm btn-light" onClick={logout}>Logout</button>
        </div>
      </nav>
      <div className="container py-4">
        <Routes>
          <Route index element={<ProductList />} />
          <Route path="products/new" element={<AddProduct />} />
          <Route path="enquiries" element={<EnquiryList />} />
          <Route path="enquiries/:id" element={<EnquiryDetail />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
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
    return <Centered><p className="text-muted">Loading...</p></Centered>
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
