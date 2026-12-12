import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import { useProducts } from '../context/ProductsProvider'
import company from '../data/company'
import './Enquiry.css'

function Enquiry() {
  const { products } = useProducts()
  const [searchParams] = useSearchParams()
  const productFromUrl = searchParams.get('product') || ''

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    product: productFromUrl,
    message: '',
    website: '',
  })
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errorMessage, setErrorMessage] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setErrorMessage('')

    try {
      await api.post('/enquiries', form)
      setStatus('success')
      setForm({ name: '', phone: '', email: '', company: '', product: '', message: '', website: '' })
    } catch (error) {
      console.error('Enquiry error:', error)
      // 400 (bad input) and 429 (too many tries) carry a readable message from the server
      const serverMessage = error.response && error.response.data && error.response.data.message
      setErrorMessage(
        serverMessage && error.response.status < 500
          ? serverMessage
          : 'Sorry, the message could not be sent. Please try again, or call us on ' + company.phone + '.'
      )
      setStatus('error')
    }
  }

  return (
    <>
      <div className="page-title-bar">
        <div className="container">
          <h1>Enquiry</h1>
          <small><Link to="/">Home</Link> / Enquiry</small>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          {/* Form */}
          <div className="col-lg-8">
            <div className="enquiry-card">
              {status === 'success' ? (
                <div className="enquiry-success">
                  <div className="tick">✔</div>
                  <h3>Thank you!</h3>
                  <p>Your enquiry has been sent. We will contact you soon.</p>
                  <button className="btn-brand" onClick={() => setStatus('idle')}>
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h4 className="mb-4">Send us your requirement</h4>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Your Name *</label>
                      <input
                        type="text" name="name" className="form-control"
                        value={form.name} onChange={handleChange} required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone *</label>
                      <input
                        type="tel" name="phone" className="form-control"
                        value={form.phone} onChange={handleChange} required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email" name="email" className="form-control"
                        value={form.email} onChange={handleChange} required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Company</label>
                      <input
                        type="text" name="company" className="form-control"
                        value={form.company} onChange={handleChange}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Product</label>
                      <select
                        name="product" className="form-select"
                        value={form.product} onChange={handleChange}
                      >
                        <option value="">General Enquiry</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Message *</label>
                      <textarea
                        name="message" rows="5" className="form-control"
                        value={form.message} onChange={handleChange} required
                        placeholder="Tell us capacity, quantity or any other requirement..."
                      ></textarea>
                    </div>

                    {/* honeypot – hidden from people */}
                    <input
                      type="text" name="website" value={form.website} onChange={handleChange}
                      className="hp-field" tabIndex="-1" autoComplete="off"
                    />

                    <div className="col-12">
                      {status === 'error' && (
                        <div className="alert alert-danger">{errorMessage}</div>
                      )}
                      <button type="submit" className="btn-brand" disabled={status === 'sending'}>
                        {status === 'sending' ? 'Sending...' : 'Send Enquiry'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Contact side box */}
          <div className="col-lg-4">
            <div className="contact-box">
              <h5 className="mb-3">Contact Details</h5>
              <p><strong>Address</strong><br />{company.address}</p>
              <p><strong>Phone</strong><br />{company.phone}</p>
              <p><strong>Contact Person</strong><br />{company.contactPerson}</p>
              <p className="mb-0"><strong>Email</strong><br />{company.email}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Enquiry
