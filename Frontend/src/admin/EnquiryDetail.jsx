import BrandLoader from '../Components/BrandLoader'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

function initials(name) {
  return (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function statusPill(status) {
  if (status === 'contacted') return <span className="admin-pill pill-replied">Replied</span>
  if (status === 'closed') return <span className="admin-pill pill-closed">Closed</span>
  return <span className="admin-pill pill-new">New</span>
}

function EnquiryDetail() {
  const { id } = useParams()

  const [enquiry, setEnquiry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)
  const [sentMessage, setSentMessage] = useState('')
  const [problem, setProblem] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.get('/enquiries/' + id)
        setEnquiry(res.data)
      } catch (err) {
        console.error('Could not load enquiry:', err)
        setLoadError(errorText(err))
      }
      setLoading(false)
    }
    load()
  }, [id, reloadKey])

  const sendReply = async (e) => {
    e.preventDefault()
    setProblem('')
    setSentMessage('')

    if (replyText.trim() === '') {
      setProblem('Write your reply first.')
      return
    }

    setSending(true)
    try {
      await adminApi.post('/enquiries/' + id + '/reply', { message: replyText })
      setSentMessage('Reply sent to ' + enquiry.email)
      setReplyText('')
      setReloadKey(reloadKey + 1)
    } catch (err) {
      setProblem(errorText(err))
    }
    setSending(false)
  }

  if (loading) return <BrandLoader variant="checklist" label="Loading enquiry" />

  if (loadError) {
    return (
      <>
        <div className="alert alert-danger">{loadError}</div>
        <Link to="/admin/enquiries" className="admin-btn-outline">Back to enquiries</Link>
      </>
    )
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <Link to="/admin/enquiries" className="admin-back">&larr; All enquiries</Link>
          <h3 className="mt-2">Enquiry from {enquiry.name}</h3>
        </div>
        <div>{statusPill(enquiry.status)}</div>
      </div>

      <div className="row g-4">
        {/* Left: who sent it */}
        <div className="col-lg-4">
          <div className="admin-card p-4">
            <div className="admin-avatar big">{initials(enquiry.name)}</div>
            <h5 className="fw-bold mb-1">{enquiry.name}</h5>
            <p className="admin-meta mb-4">{new Date(enquiry.created_at).toLocaleString()}</p>

            <ul className="admin-info">
              <li>
                <span className="admin-info-label">Product</span>
                <span className="admin-info-value">{enquiry.product_title || 'General enquiry'}</span>
              </li>
              <li>
                <span className="admin-info-label">Email</span>
                <span className="admin-info-value">
                  <a href={'mailto:' + enquiry.email}>{enquiry.email}</a>
                </span>
              </li>
              <li>
                <span className="admin-info-label">Phone</span>
                <span className="admin-info-value">
                  <a href={'tel:' + String(enquiry.phone).replace(/\s+/g, '')}>{enquiry.phone}</a>
                </span>
              </li>
              <li>
                <span className="admin-info-label">Company</span>
                <span className="admin-info-value">{enquiry.company || '-'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: message, replies, reply form */}
        <div className="col-lg-8">
          <div className="admin-card p-4 mb-4">
            <p className="admin-card-title">Message</p>
            <p className="admin-message">{enquiry.message}</p>
          </div>

          <div className="admin-card p-4 mb-4">
            <p className="admin-card-title">Replies sent</p>
            {enquiry.replies.length === 0 ? (
              <p className="admin-empty">No replies yet.</p>
            ) : (
              <ul className="admin-thread">
                {enquiry.replies.map((item) => (
                  <li key={item.id}>
                    <div className="admin-bubble">{item.message}</div>
                    <div className="admin-bubble-time">{new Date(item.created_at).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={sendReply} className="admin-card p-4">
            <p className="admin-card-title">Reply to {enquiry.email}</p>
            {sentMessage && <div className="alert alert-success">{sentMessage}</div>}
            {problem && <div className="alert alert-danger">{problem}</div>}

            <textarea
              className="admin-reply-box mb-3"
              rows="6"
              placeholder="Type your reply here. It is sent by email to the customer."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div className="d-flex justify-content-end">
              <button type="submit" className="admin-btn" disabled={sending}>
                {sending ? 'Sending...' : 'Send reply'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default EnquiryDetail
