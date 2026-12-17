import BrandLoader from '../Components/BrandLoader'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'
import ProductForm from './ProductForm'

function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await adminApi.get('/products/' + id)
        if (!cancelled) setProduct(res.data)
      } catch (err) {
        console.error('Could not load product:', err)
        if (!cancelled) setLoadError(errorText(err))
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const saveChanges = async (formData) => {
    await adminApi.put('/products/' + id, formData)
    navigate('/admin/products', { state: { notice: '"' + formData.get('title').trim() + '" saved.' } })
  }

  const header = (
    <div className="admin-page-head">
      <div>
        <Link to="/admin/products" className="admin-back">&larr; All products</Link>
        <h3 className="mt-2">Edit product</h3>
      </div>
    </div>
  )

  if (loadError) {
    return (
      <>
        {header}
        <div className="alert alert-danger">{loadError}</div>
      </>
    )
  }

  if (!product) {
    return (
      <>
        {header}
        <BrandLoader variant="gear" label="Loading product" />
      </>
    )
  }

  // Turn the saved product into the form's shape
  const initial = {
    title: product.title,
    short: product.short,
    category: product.category || '',
    imageUrl: product.image || '',
    isActive: product.is_active,
    points: product.description.length > 0 ? product.description : [''],
    tables: product.tables.map((t) => ({ title: t.title, note: t.note, headers: t.headers, rows: t.rows })),
  }

  return (
    <>
      {header}
      <ProductForm initial={initial} onSave={saveChanges} />
    </>
  )
}

export default EditProduct
