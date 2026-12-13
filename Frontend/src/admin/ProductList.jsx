import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

function ProductList() {
  const location = useLocation()
  const [state, setState] = useState({ products: [], loading: true, error: '' })
  const [reloadKey, setReloadKey] = useState(0)
  const [message, setMessage] = useState((location.state && location.state.notice) || '')
  const [problem, setProblem] = useState('')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await adminApi.get('/products')
        if (!cancelled) setState({ products: res.data, loading: false, error: '' })
      } catch (err) {
        console.error('Could not load products:', err)
        if (!cancelled) setState({ products: [], loading: false, error: errorText(err) })
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const toggleActive = async (p) => {
    setProblem('')
    try {
      await adminApi.patch(`/products/${p.id}/active`, { is_active: !p.is_active })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setProblem(errorText(err))
    }
  }

  const removeProduct = async (p) => {
    const ok = window.confirm('Delete "' + p.title + '"?\n\nThis removes it from the website and cannot be undone.')
    if (!ok) return
    setProblem('')
    setMessage('')
    try {
      await adminApi.delete('/products/' + p.id)
      setMessage('"' + p.title + '" deleted.')
      setReloadKey((k) => k + 1)
    } catch (err) {
      setProblem(errorText(err))
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Products</h3>
        <Link to="/admin/products/new" className="btn btn-dark">+ Add product</Link>
      </div>

      {message && (
        <div className="alert alert-success alert-dismissible">
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')} aria-label="Close" />
        </div>
      )}
      {problem && <div className="alert alert-danger">{problem}</div>}
      {state.error && <div className="alert alert-danger">{state.error}</div>}

      {state.loading ? (
        <p className="text-muted">Loading products...</p>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 70 }}>Image</th>
                  <th>Title</th>
                  <th>ID</th>
                  <th className="text-center">Order</th>
                  <th className="text-center">Visible</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.products.map((p) => (
                  <tr key={p.id} className={p.is_active ? '' : 'table-secondary'}>
                    <td>
                      <img
                        src={p.image}
                        alt=""
                        style={{ width: 56, height: 42, objectFit: 'cover', borderRadius: 4, background: '#eee' }}
                        onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
                      />
                    </td>
                    <td>
                      <div className="fw-semibold">{p.title}</div>
                      <div className="text-muted small">{p.short}</div>
                    </td>
                    <td><code>{p.id}</code></td>
                    <td className="text-center">{p.sort_order}</td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={p.is_active}
                          onChange={() => toggleActive(p)}
                          aria-label={`Show ${p.title} on website`}
                        />
                      </div>
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => removeProduct(p)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {state.products.length === 0 && !state.error && (
                  <tr><td colSpan="6" className="text-center text-muted py-4">No products yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="text-muted small mt-3">
        Order: smaller numbers appear first on the website. Hidden products stay here but are not shown to visitors.
      </p>
    </>
  )
}

export default ProductList
