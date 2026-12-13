import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import adminApi, { errorText } from '../api/adminClient'

function AddProduct() {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [shortText, setShortText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [points, setPoints] = useState([''])
  const [isActive, setIsActive] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const changePoint = (index, value) => {
    const newPoints = [...points]
    newPoints[index] = value
    setPoints(newPoints)
  }

  const addPoint = () => {
    setPoints([...points, ''])
  }

  const removePoint = (index) => {
    const newPoints = points.filter((point, i) => i !== index)
    if (newPoints.length === 0) {
      setPoints([''])
    } else {
      setPoints(newPoints)
    }
  }

  const chooseImage = (e) => {
    const file = e.target.files[0]
    if (!file) {
      setImageFile(null)
      setPreview('')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.')
      e.target.value = ''
      return
    }
    setError('')
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (title.trim() === '') {
      setError('Title is required.')
      return
    }
    if (shortText.trim() === '') {
      setError('Short text is required.')
      return
    }

    setSaving(true)
    try {
      // the image file is sent together with the text, so we use a form
      const formData = new FormData()
      formData.append('title', title)
      formData.append('short', shortText)
      formData.append('description', JSON.stringify(points))
      formData.append('is_active', isActive ? 'true' : 'false')
      if (imageFile) {
        formData.append('image', imageFile)
      }

      const res = await adminApi.post('/products', formData)
      const notice = '"' + title.trim() + '" added (' + res.data.id + ').'
      navigate('/admin', { state: { notice: notice } })
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Add product</h3>
        <Link to="/admin" className="btn btn-outline-dark">Back</Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label">Title *</label>
            <input
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Short text *</label>
            <textarea
              className="form-control"
              rows="2"
              value={shortText}
              onChange={(e) => setShortText(e.target.value)}
              maxLength={300}
            />
            <div className="form-text">Shown on the home page card and slider.</div>
          </div>

          <div className="mb-3">
            <label className="form-label">Image</label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={chooseImage}
            />
            <div className="form-text">JPG, PNG or WEBP, up to 5 MB. It is uploaded and linked automatically.</div>
            {preview && (
              <img src={preview} alt="Preview" className="mt-2 rounded border" style={{ maxWidth: 220, maxHeight: 160 }} />
            )}
          </div>

          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              id="isActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="isActive">Show on website</label>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-header fw-semibold">Description points</div>
        <div className="card-body">
          {points.map((point, index) => (
            <div className="input-group mb-2" key={index}>
              <span className="input-group-text">{index + 1}</span>
              <input
                className="form-control"
                value={point}
                maxLength={500}
                onChange={(e) => changePoint(index, e.target.value)}
              />
              <button type="button" className="btn btn-outline-danger" onClick={() => removePoint(index)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={addPoint}>
            + Add point
          </button>
        </div>
      </div>

      <button type="submit" className="btn btn-dark px-4" disabled={saving}>
        {saving ? 'Saving...' : 'Save product'}
      </button>
    </form>
  )
}

export default AddProduct
