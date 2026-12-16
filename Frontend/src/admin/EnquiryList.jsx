import BrandLoader from '../Components/BrandLoader'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

function statusPill(status) {
  if (status === 'contacted') return <span className="admin-pill pill-replied">Replied</span>
  if (status === 'closed') return <span className="admin-pill pill-closed">Closed</span>
  return <span className="admin-pill pill-new">New</span>
}

function initials(name) {
  return (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function EnquiryList() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.get('/enquiries')
        setEnquiries(res.data)
      } catch (err) {
        console.error('Could not load enquiries:', err)
        setError(errorText(err))
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h3>Enquiries</h3>
          <p className="admin-sub">Customer messages from the website. Open one to read and reply.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <BrandLoader variant="checklist" label="Loading enquiries" />
      ) : (
        <div className="admin-card">
          <div className="table-responsive">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Received</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-person">
                        <span className="admin-avatar">{initials(item.name)}</span>
                        <div>
                          <div className="admin-title">{item.name}</div>
                          <div className="admin-meta">{item.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td>{item.product_title || <span className="admin-meta">General enquiry</span>}</td>
                    <td className="text-nowrap admin-meta">{new Date(item.created_at).toLocaleString()}</td>
                    <td>{statusPill(item.status)}</td>
                    <td className="text-end">
                      <Link to={'/admin/enquiries/' + item.id} className="admin-btn-outline">Open</Link>
                    </td>
                  </tr>
                ))}
                {enquiries.length === 0 && !error && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-5">No enquiries yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

export default EnquiryList
