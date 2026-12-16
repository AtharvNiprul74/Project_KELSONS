import BrandLoader from '../Components/BrandLoader'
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
      <div className="admin-page-head">
        <div>
          <h3>Products</h3>
          <p className="admin-sub">Products shown on the website. Turn a product off to hide it without deleting it.</p>
        </div>
        <Link to="/admin/products/new" className="admin-btn">+ Add product</Link>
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
        <BrandLoader variant="gear" label="Loading products" />
      ) : (
        <div className="admin-card">
          <div className="table-responsive">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>Image</th>
                  <th>Product</th>
                  <th className="text-center">Show on site</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.products.map((p) => (
                  <tr key={p.id} className={p.is_active ? '' : 'is-hidden'}>
                    <td>
                      <img
                        src={p.image}
                        alt=""
                        className="admin-thumb"
                        onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
                      />
                    </td>
                    <td>
                      <div className="admin-title">{p.title}</div>
                      <div className="admin-meta">{p.short}</div>
                      <div className="admin-meta mt-1">
                        ID <code>{p.id}</code> &nbsp;•&nbsp; Order {p.sort_order}
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={p.is_active}
                          onChange={() => toggleActive(p)}
                          aria-label={`Show ${p.title} on website`}
                        />
                      </div>
                    </td>
                    <td className="text-end text-nowrap">
                      <Link to={'/admin/products/' + p.id + '/edit'} className="admin-btn-outline me-2">
                        Edit
                      </Link>
                      <button className="admin-btn-outline" onClick={() => removeProduct(p)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {state.products.length === 0 && !state.error && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-5">No products yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="admin-meta mt-3">
        Lower order numbers appear first on the website.
      </p>
    </>
  )
}

export default ProductList
