import ProductCard from './ProductCard'
import { useProducts } from '../context/ProductsProvider'

// Shows every active product as a vertical card, laid out in a horizontal row.
// The grid wraps onto new rows as more products are added.
function ProductGrid() {
  const { products, loading, error } = useProducts()

  if (loading) return <p>Loading products...</p>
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
