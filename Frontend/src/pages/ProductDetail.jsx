import { useParams, Link } from 'react-router-dom'
import products from '../data/products'
import ProductImage from '../Components/ProductImage'

function ProductDetail() {
  const { id } = useParams()
  const product = products.find((p) => p.id === id)

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>Product not found</h3>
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
