function ProductImage({ src, alt, className }) {
  return (
    <img
      src={src || '/placeholder.svg'}
      alt={alt}
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src = '/placeholder.svg'
      }}
    />
  )
}

export default ProductImage
