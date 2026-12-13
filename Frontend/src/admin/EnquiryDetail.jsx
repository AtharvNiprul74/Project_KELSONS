import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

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

  if (loading) return <p className="text-muted">Loading...</p>

  if (loadError) {
    return (
      <>
        <div className="alert alert-danger">{loadError}</div>
        <Link to="/admin/enquiries" className="btn btn-outline-dark">Back to enquiries</Link>
      </>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Enquiry from {enquiry.name}</h3>
        <Link to="/admin/enquiries" className="btn btn-outline-dark">Back</Link>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <p className="mb-1"><b>Date:</b> {new Date(enquiry.created_at).toLocaleString()}</p>
          <p className="mb-1"><b>Product:</b> {enquiry.product_title}</p>
          <p className="mb-1"><b>Email:</b> {enquiry.email}</p>
          <p className="mb-1"><b>Phone:</b> {enquiry.phone}</p>
          <p className="mb-3"><b>Company:</b> {enquiry.company || '-'}</p>
          <p className="mb-1"><b>Message:</b></p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{enquiry.message}</p>
        </div>
      </div>

      {enquiry.replies.length > 0 && (
        <div className="card shadow-sm mb-4">
          <div className="card-header fw-semibold">Replies already sent</div>
          <ul className="list-group list-group-flush">
            {enquiry.replies.map((item) => (
              <li className="list-group-item" key={item.id}>
                <div className="text-muted small mb-1">{new Date(item.created_at).toLocaleString()}</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{item.message}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={sendReply} className="card shadow-sm mb-5">
        <div className="card-header fw-semibold">Reply to {enquiry.email}</div>
        <div className="card-body">
          {sentMessage && <div className="alert alert-success">{sentMessage}</div>}
          {problem && <div className="alert alert-danger">{problem}</div>}

          <textarea
            className="form-control mb-3"
            rows="6"
            placeholder="Type your reply here. It is sent by email to the customer."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button type="submit" className="btn btn-dark" disabled={sending}>
            {sending ? 'Sending...' : 'Send reply'}
          </button>
        </div>
      </form>
    </>
  )
}

export default EnquiryDetail
