import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProducts } from '../context/ProductsProvider'
import ProductCard from '../Components/ProductCard'
import BrandLoader from '../Components/BrandLoader'
import categories from '../data/categories'

// All products, with a category list and a search box beside them
function Products() {
  const { products, loading, error } = useProducts()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const active = params.get('cat') || 'all'
  const current = categories.find((c) => c.id === active)

  // number of products in each category, for the counts beside the buttons
  const counts = useMemo(() => {
    const c = {}
    products.forEach((p) => {
      if (p.category) c[p.category] = (c[p.category] || 0) + 1
    })
    return c
  }, [products])

  const q = query.trim().toLowerCase()
  const shown = products.filter(
    (p) =>
      (active === 'all' || p.category === active) &&
      (q === '' || (p.title + ' ' + p.short).toLowerCase().includes(q))
  )

  const pick = (id) => setParams(id === 'all' ? {} : { cat: id })

  return (
    <>
      <div className="page-title-bar">
        <div className="container">
          <h1>{current ? current.name : 'Our Products'}</h1>
          <small>
            <Link to="/">Home</Link> / <Link to="/products">Products</Link>
            {current && <> / {current.name}</>}
          </small>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="row g-4">
            <aside className="col-lg-3">
              <input
                className="search-input"
                type="search"
                placeholder="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search products"
              />
              <p className="side-label">Categories</p>
              <div className="cat-filter">
                <button className={'cat-btn' + (active === 'all' ? ' is-active' : '')} onClick={() => pick('all')}>
                  All products <span>{products.length}</span>
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    className={'cat-btn' + (active === c.id ? ' is-active' : '')}
                    onClick={() => pick(c.id)}
                  >
                    {c.name} <span>{counts[c.id] || 0}</span>
                  </button>
                ))}
              </div>
            </aside>

            <div className="col-lg-9">
              {current && <p className="cat-blurb">{current.blurb}</p>}

              {loading ? (
                <BrandLoader label="Loading products" />
              ) : error ? (
                <p>Sorry, products could not be loaded. Please try again later.</p>
              ) : (
                <>
                  <p className="result-count">
                    {shown.length} product{shown.length === 1 ? '' : 's'}
                  </p>
                  {shown.length === 0 ? (
                    <p className="empty-line">
                      No products match here yet. Try another search, or <Link to="/enquiry">send us an enquiry</Link>.
                    </p>
                  ) : (
                    <div className="pgrid">
                      {shown.map((p) => (
                        <ProductCard key={p.id} product={p} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Products
