import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorText } from '../api/adminClient'
import { EmptyState } from '../Components/Placeholders'
import categories from '../data/categories'

// A new spec table with two columns and one row
function emptyTable() {
  return { title: '', note: '', headers: ['', ''], rows: [['', '']] }
}

// Used by both "Add product" and "Edit product".
// initial = { title, short, imageUrl, isActive, points, tables }
// onSave(formData) sends the data and returns a promise.
function ProductForm({ initial, onSave }) {
  const [form, setForm] = useState(initial)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(initial.imageUrl)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // ---- details
  const setField = (field, value) => setForm({ ...form, [field]: value })

  const chooseImage = (e) => {
    const file = e.target.files[0]
    if (!file) {
      setImageFile(null)
      setPreview(initial.imageUrl)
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

  // ---- bullet points
  const setPoint = (i, value) => setField('points', form.points.map((p, j) => (j === i ? value : p)))
  const addPoint = () => setField('points', [...form.points, ''])
  const removePoint = (i) => setField('points', form.points.filter((_, j) => j !== i))

  // ---- spec tables
  const setTable = (t, changes) =>
    setField('tables', form.tables.map((table, j) => (j === t ? { ...table, ...changes } : table)))
  const addTable = () => setField('tables', [...form.tables, emptyTable()])
  const removeTable = (t) => setField('tables', form.tables.filter((_, j) => j !== t))

  const setHeader = (t, c, value) =>
    setTable(t, { headers: form.tables[t].headers.map((h, j) => (j === c ? value : h)) })

  const setCell = (t, r, c, value) =>
    setTable(t, {
      rows: form.tables[t].rows.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? value : cell)) : row)),
    })

  const addColumn = (t) => {
    const table = form.tables[t]
    setTable(t, { headers: [...table.headers, ''], rows: table.rows.map((row) => [...row, '']) })
  }

  const removeColumn = (t, c) => {
    const table = form.tables[t]
    if (table.headers.length <= 1) return
    setTable(t, {
      headers: table.headers.filter((_, j) => j !== c),
      rows: table.rows.map((row) => row.filter((_, j) => j !== c)),
    })
  }

  const addRow = (t) => {
    const table = form.tables[t]
    setTable(t, { rows: [...table.rows, table.headers.map(() => '')] })
  }

  const removeRow = (t, r) => setTable(t, { rows: form.tables[t].rows.filter((_, i) => i !== r) })

  // ---- save
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.title.trim() === '') {
      setError('Title is required.')
      return
    }
    if (form.short.trim() === '') {
      setError('Short text is required.')
      return
    }

    if (!form.category) {
      setError('Please choose a category.')
      return
    }

    // the image file and the lists are sent together, so the data goes as a form
    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('short', form.short)
    formData.append('category', form.category)
    formData.append('description', JSON.stringify(form.points))
    formData.append('tables', JSON.stringify(form.tables))
    formData.append('is_active', form.isActive ? 'true' : 'false')
    if (imageFile) formData.append('image', imageFile)

    setSaving(true)
    try {
      await onSave(formData)
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Details */}
      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Details</p>

        <div className="admin-field">
          <label className="admin-label">Title *</label>
          <input
            className="admin-input"
            value={form.title}
            maxLength={200}
            onChange={(e) => setField('title', e.target.value)}
          />
        </div>

        <div className="admin-field">
          <label className="admin-label">Category *</label>
          <select
            className="admin-input"
            value={form.category}
            onChange={(e) => setField('category', e.target.value)}
          >
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="admin-help">Decides where the product appears on the Products page.</div>
        </div>

        <div className="admin-field">
          <label className="admin-label">Short text *</label>
          <textarea
            className="admin-input"
            rows="2"
            value={form.short}
            maxLength={300}
            onChange={(e) => setField('short', e.target.value)}
          />
          <div className="admin-help">Shown on the product card.</div>
        </div>

        <div className="admin-field">
          <label className="admin-label">Image</label>
          <input
            type="file"
            className="admin-input"
            accept="image/jpeg,image/png,image/webp"
            onChange={chooseImage}
          />
          <div className="admin-help">JPG, PNG or WEBP, up to 5 MB. Leave empty to keep the current image.</div>
          {preview && <img src={preview} alt="Preview" className="admin-preview mt-3" />}
        </div>

        <div className="form-check form-switch mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="isActive"
            checked={form.isActive}
            onChange={(e) => setField('isActive', e.target.checked)}
          />
          <label className="form-check-label" htmlFor="isActive">Show on website</label>
        </div>
      </div>

      {/* Bullet points */}
      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Bullet points</p>
        {form.points.map((point, i) => (
          <div className="admin-list-row" key={i}>
            <span className="admin-list-num">{i + 1}</span>
            <input className="admin-input" value={point} maxLength={500} onChange={(e) => setPoint(i, e.target.value)} />
            <button type="button" className="admin-danger" onClick={() => removePoint(i)}>Remove</button>
          </div>
        ))}
        <button type="button" className="admin-link-btn mt-2" onClick={addPoint}>+ Add point</button>
      </div>

      {/* Spec tables */}
      <div className="admin-card p-4 mb-4">
        <p className="admin-card-title">Spec tables</p>

        {form.tables.length === 0 && (
          <EmptyState kind="table" title="No spec tables yet" text="Add a table to show specs such as sizes, capacities or models." />
        )}

        {form.tables.map((table, t) => (
          <div className="admin-table-block" key={t}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <strong>Table {t + 1}</strong>
              <button type="button" className="admin-danger" onClick={() => removeTable(t)}>Remove table</button>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-7">
                <label className="admin-label">Table title *</label>
                <input className="admin-input" value={table.title} maxLength={200} onChange={(e) => setTable(t, { title: e.target.value })} />
              </div>
              <div className="col-md-5">
                <label className="admin-label">Note (optional)</label>
                <input className="admin-input" value={table.note} maxLength={500} onChange={(e) => setTable(t, { note: e.target.value })} />
              </div>
            </div>

            <div className="table-responsive">
              <table className="admin-grid">
                <thead>
                  <tr>
                    {table.headers.map((header, c) => (
                      <th key={c}>
                        <div className="d-flex align-items-center gap-1">
                          <input
                            className="admin-input"
                            value={header}
                            placeholder="Column"
                            maxLength={100}
                            onChange={(e) => setHeader(t, c, e.target.value)}
                          />
                          {table.headers.length > 1 && (
                            <button type="button" className="admin-x" title="Remove column" onClick={() => removeColumn(t, c)}>&times;</button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th>
                      <button type="button" className="admin-link-btn" onClick={() => addColumn(t)}>+ Column</button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c}>
                          <input className="admin-input" value={cell} maxLength={300} onChange={(e) => setCell(t, r, c, e.target.value)} />
                        </td>
                      ))}
                      <td>
                        <button type="button" className="admin-x" title="Remove row" onClick={() => removeRow(t, r)}>&times;</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="admin-link-btn mt-3" onClick={() => addRow(t)}>+ Add row</button>
          </div>
        ))}

        <button type="button" className="admin-btn-outline" onClick={addTable}>+ Add spec table</button>
      </div>

      {/* Save */}
      <div className="admin-form-actions">
        <Link to="/admin/products" className="admin-back">Cancel</Link>
        <button type="submit" className="admin-btn" disabled={saving}>
          {saving ? 'Saving...' : 'Save product'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm
