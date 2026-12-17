import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'
import BrandLoader from '../Components/BrandLoader'
import categories from '../data/categories'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function statusPill(status) {
  if (status === 'contacted') return <span className="admin-pill pill-replied">Replied</span>
  if (status === 'closed') return <span className="admin-pill pill-closed">Closed</span>
  return <span className="admin-pill pill-new">New</span>
}

// Start page of the admin panel: totals, products per category and the latest enquiries
function Overview() {
  const [data, setData] = useState({ products: null, enquiries: null, error: '' })
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const [p, e] = await Promise.all([adminApi.get('/products'), adminApi.get('/enquiries')])
        if (!cancelled) setData({ products: p.data, enquiries: e.data, error: '' })
      } catch (err) {
        console.error('Could not load overview:', err)
        if (!cancelled) setData({ products: [], enquiries: [], error: errorText(err) })
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (data.products === null) {
    return <BrandLoader variant="gear" label="Loading overview" />
  }

  const products = data.products
  const enquiries = [...data.enquiries].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
  const live = products.filter((p) => p.is_active).length
  const newCount = enquiries.filter((e) => e.status !== 'contacted' && e.status !== 'closed').length
  const weekCount = enquiries.filter((e) => e.created_at && now - new Date(e.created_at).getTime() < WEEK_MS).length

  const byCategory = categories.map((c) => ({ ...c, count: products.filter((p) => p.category === c.id).length }))
  const biggest = Math.max(1, ...byCategory.map((c) => c.count))

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h3>Overview</h3>
          <p className="admin-sub">What is happening on your website.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/products/new" className="admin-btn">+ Add product</Link>
          <Link to="/admin/enquiries" className="admin-btn-outline">View enquiries</Link>
        </div>
      </div>

      {data.error && <div className="alert alert-danger">{data.error}</div>}

      <div className="admin-stats">
        <div className="admin-stat">
          <span className="admin-stat-value">{products.length}</span>
          <span className="admin-stat-label">Total products</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{live}</span>
          <span className="admin-stat-label">Showing on website</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{newCount}</span>
          <span className="admin-stat-label">Enquiries waiting for reply</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{weekCount}</span>
          <span className="admin-stat-label">Enquiries this week</span>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-card p-4">
          <p className="admin-card-title">Products by category</p>
          {byCategory.map((c) => (
            <div className="bar-row" key={c.id}>
              <span>{c.name}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: (c.count / biggest) * 100 + '%' }} />
              </div>
              <strong>{c.count}</strong>
            </div>
          ))}
        </div>

        <div className="admin-card p-4">
          <p className="admin-card-title">Recent enquiries</p>
          {enquiries.length === 0 && <p className="admin-help">No enquiries yet.</p>}
          {enquiries.slice(0, 6).map((e) => (
            <Link to={'/admin/enquiries/' + e.id} className="recent-item" key={e.id}>
              <div>
                <div className="admin-title">{e.name}</div>
                <div className="admin-meta">{e.product_title || 'General enquiry'}</div>
              </div>
              {statusPill(e.status)}
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

export default Overview
