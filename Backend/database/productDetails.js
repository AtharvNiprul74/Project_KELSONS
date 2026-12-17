// Product details are stored as table-style documents in sub-collections:
//   products/{id}/points/{point}            { text, order }            one bullet per document
//   products/{id}/tables/{table}            { title, note, headers, order }
//   products/{id}/tables/{table}/rows/{row} { cells, order }           one row per document, one text per cell
// Browsers cannot read these sub-collections (see firestore.rules), so details only reach
// visitors through the backend.
import { db } from './firestore.js'

const CHUNK = 400 // Firestore allows up to 500 writes in one batch

// ops: [{ ref, data }]. An op without data is a delete.
async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = db.batch()
    for (const op of ops.slice(i, i + CHUNK)) {
      if (op.data === undefined) batch.delete(op.ref)
      else batch.set(op.ref, op.data)
    }
    await batch.commit()
  }
}

// Removes every bullet, table and row of one product
export async function deleteDetails(productRef) {
  const ops = []
  const points = await productRef.collection('points').get()
  points.docs.forEach((d) => ops.push({ ref: d.ref }))

  const tables = await productRef.collection('tables').get()
  for (const t of tables.docs) {
    const rows = await t.ref.collection('rows').get()
    rows.docs.forEach((r) => ops.push({ ref: r.ref }))
    ops.push({ ref: t.ref })
  }
  await commitInChunks(ops)
}

// Replaces the bullets and tables of one product with the new ones.
// form = { points: [string], tables: [{ title, note, headers: [string], rows: [[string]] }] }
export async function replaceDetails(productRef, form) {
  await deleteDetails(productRef)

  const ops = []
  form.points.forEach((text, i) => {
    ops.push({ ref: productRef.collection('points').doc(), data: { text, order: i } })
  })
  form.tables.forEach((t, i) => {
    const tableRef = productRef.collection('tables').doc()
    ops.push({ ref: tableRef, data: { title: t.title, note: t.note || '', headers: t.headers, order: i } })
    t.rows.forEach((cells, r) => {
      ops.push({ ref: tableRef.collection('rows').doc(), data: { cells, order: r } })
    })
  })
  await commitInChunks(ops)
}

// Reads the bullets and tables of one product, in their saved order
export async function readDetails(productRef) {
  const [points, tables] = await Promise.all([
    productRef.collection('points').orderBy('order').get(),
    productRef.collection('tables').orderBy('order').get(),
  ])

  const tableList = []
  for (const t of tables.docs) {
    const rows = await t.ref.collection('rows').orderBy('order').get()
    const d = t.data()
    tableList.push({
      title: d.title,
      note: d.note || '',
      headers: d.headers || [],
      rows: rows.docs.map((r) => r.data().cells || []),
    })
  }

  return { description: points.docs.map((p) => p.data().text), tables: tableList }
}
