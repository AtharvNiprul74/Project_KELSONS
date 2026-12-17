import ProductCard from './ProductCard'
import { useProducts } from '../context/ProductsProvider'

// A grey placeholder card, shown while the products load
function SkeletonCard() {
  return (
    <div className="pcard pcard-skeleton" aria-hidden="true">
      <div className="pcard-media skel" />
      <div className="pcard-body">
        <div className="skel skel-line w70" />
        <div className="skel skel-line" />
        <div className="skel skel-line w40" />
        <div className="skel skel-btn" />
      </div>
    </div>
  )
}

// Shows every active product as a vertical card, laid out in a horizontal row.
// The grid wraps onto new rows as more products are added.
function ProductGrid({ limit }) {
  const { products: all, loading, error } = useProducts()
  const products = limit ? all.slice(0, limit) : all

  if (loading) {
    return (
      <div className="pgrid" role="status" aria-label="Loading products">
        {[0, 1, 2, 3, 4].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }
  if (error) return <p>Sorry, products could not be loaded. Please try again later.</p>
  if (products.length === 0) return <p>No products available.</p>

  return (
    <div className="pgrid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}

export default ProductGrid
