import { useState } from 'react'

// The photo fades in once it has loaded, instead of popping in
function ProductImage({ src, alt, className = '' }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <img
      src={src || '/placeholder.svg'}
      alt={alt}
      loading="lazy"
      className={(className + ' ' + (loaded ? 'img-loaded' : 'img-loading')).trim()}
      onLoad={() => setLoaded(true)}
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src = '/placeholder.svg'
      }}
    />
  )
}

export default ProductImage
