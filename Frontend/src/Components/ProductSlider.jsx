import { useState } from 'react'
import ProductCard from './ProductCard'
import products from '../data/products'

// One product per slide, centered. Arrows + dots, only useState.
function ProductSlider() {
  const [index, setIndex] = useState(0)
  const last = products.length - 1

  const prev = () => setIndex(index === 0 ? last : index - 1)
  const next = () => setIndex(index === last ? 0 : index + 1)

  return (
    <div className="pslider">
      <button className="pslider-arrow" onClick={prev} aria-label="Previous product">&#8249;</button>

      <div className="pslider-stage">
        <ProductCard product={products[index]} number={index + 1} total={products.length} />
      </div>

      <button className="pslider-arrow" onClick={next} aria-label="Next product">&#8250;</button>

      <div className="pslider-dots">
        {products.map((p, i) => (
          <button
            key={p.id}
            className={'pdot' + (i === index ? ' active' : '')}
            onClick={() => setIndex(i)}
            aria-label={'Go to ' + p.title}
          ></button>
        ))}
      </div>
    </div>
  )
}

export default ProductSlider
