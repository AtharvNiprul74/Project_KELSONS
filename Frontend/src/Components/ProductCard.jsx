import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'

// Vertical card: big image on top, small title and text below
function ProductCard({ product }) {
  return (
    <article className="pcard">
      <div className="pcard-media">
        <ProductImage src={product.image} alt={product.title} />
      </div>
      <div className="pcard-body">
        <h3 className="pcard-title">{product.title}</h3>
        <p className="pcard-text">{product.short}</p>
        <Link to={'/product/' + product.id} className="btn-brand" onClick={() => window.scrollTo(0, 0)}>
          Read More &rarr;
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
