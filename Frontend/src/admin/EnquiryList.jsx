import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

function statusBadge(status) {
  if (status === 'contacted') return <span className="badge bg-success">Replied</span>
  if (status === 'closed') return <span className="badge bg-secondary">Closed</span>
  return <span className="badge bg-warning text-dark">New</span>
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
      <h3 className="mb-3">Enquiries</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p className="text-muted">Loading enquiries...</p>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Product</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((item) => (
                  <tr key={item.id}>
                    <td className="text-nowrap">{new Date(item.created_at).toLocaleString()}</td>
                    <td>
                      <div className="fw-semibold">{item.name}</div>
                      <div className="text-muted small">{item.phone}</div>
                    </td>
                    <td>{item.product_title}</td>
                    <td>{item.email}</td>
                    <td>{statusBadge(item.status)}</td>
                    <td className="text-end">
                      <Link to={'/admin/enquiries/' + item.id} className="btn btn-sm btn-outline-dark">
                        View / Reply
                      </Link>
                    </td>
                  </tr>
                ))}
                {enquiries.length === 0 && !error && (
                  <tr><td colSpan="6" className="text-center text-muted py-4">No enquiries yet.</td></tr>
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
