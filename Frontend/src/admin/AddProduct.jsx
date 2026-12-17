import { Link, useNavigate } from 'react-router-dom'
import adminApi from '../api/adminClient'
import ProductForm from './ProductForm'

const blankProduct = {
  title: '',
  short: '',
  category: '',
  imageUrl: '',
  isActive: true,
  points: [''],
  tables: [],
}

function AddProduct() {
  const navigate = useNavigate()

  const saveNew = async (formData) => {
    const res = await adminApi.post('/products', formData)
    const notice = '"' + formData.get('title').trim() + '" added (' + res.data.id + ').'
    navigate('/admin/products', { state: { notice: notice } })
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <Link to="/admin/products" className="admin-back">&larr; All products</Link>
          <h3 className="mt-2">Add product</h3>
        </div>
      </div>
      <ProductForm initial={blankProduct} onSave={saveNew} />
    </>
  )
}

export default AddProduct
