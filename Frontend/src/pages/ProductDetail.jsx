import BrandLoader from '../Components/BrandLoader'
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'
import ProductImage from '../Components/ProductImage'
import { DetailSkeleton } from '../Components/Placeholders'

function ProductDetail() {
  const { id } = useParams()
  // result is tagged with the id it belongs to, so a stale result is never shown
  const [result, setResult] = useState({ id: null, product: null, error: false })

  useEffect(() => {
    let cancelled = false
    api
      .get('/products/' + id)
      .then((res) => {
        if (!cancelled) setResult({ id, product: res.data, error: false })
      })
      .catch((err) => {
        // 404 = product not found, anything else = server problem
        const notFound = err.response && err.response.status === 404
        if (!notFound) console.error('Could not load product:', err)
        if (!cancelled) setResult({ id, product: null, error: !notFound })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const loading = result.id !== id
  const product = loading ? null : result.product

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <BrandLoader label="Loading product" />
        </div>
        <DetailSkeleton />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>{result.error ? 'Could not load product' : 'Product not found'}</h3>
        <Link to="/" className="btn-brand mt-3">Back to Home</Link>
      </div>
    )
  }

  // description can be an array (bullets), a string, or empty
  const points = Array.isArray(product.description)
    ? product.description
    : product.description
    ? [product.description]
    : []

  return (
    <>
      <div className="page-title-bar">
        <div className="container">
          <h1>{product.title}</h1>
          <small><Link to="/">Home</Link> / Products / {product.title}</small>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 align-items-center">
          <div className="col-md-6">
            <div className="detail-media">
              <ProductImage src={product.image} alt={product.title} />
            </div>
          </div>
          <div className="col-md-6">
            <h2 className="section-title text-start">{product.title}</h2>
            {points.length > 0 && (
              <ul className="desc-list">
                {points.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            )}
            <Link to={'/enquiry?product=' + product.id} className="btn-brand" onClick={() => window.scrollTo(0, 0)}>Send Enquiry</Link>
          </div>
        </div>

        {(product.tables || []).map((t, i) => (
          <div className="mt-5" key={i}>
            <h4 className="table-title">{t.title}</h4>
            <div className="table-responsive">
              <table className="table spec-table">
                <thead>
                  <tr>{t.headers.map((h, j) => <th key={j}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {t.rows.map((r, j) => (
                    <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            {t.note && <p className="table-note">{t.note}</p>}
          </div>
        ))}

        <Link to="/" className="back-link">&larr; Back to Home</Link>
      </div>
    </>
  )
}

export default ProductDetail
