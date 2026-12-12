import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'

function ProductCard({ product, number, total }) {
  return (
    <article className="pcard">
      <div className="pcard-media">
        <ProductImage src={product.image} alt={product.title} />
      </div>
      <div className="pcard-body">
        <span className="pcard-count">
          {String(number).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <h3 className="pcard-title">{product.title}</h3>
        <p className="pcard-text">{product.short}</p>
        <Link
          to={'/product/' + product.id}
          className="btn-brand"
          onClick={() => window.scrollTo(0, 0)}
        >
          Read More &rarr;
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
