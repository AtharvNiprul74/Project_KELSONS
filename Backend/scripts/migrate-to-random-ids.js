// Run ONCE:  node scripts/migrate-to-random-ids.js
// For every product with an old id (product-1, product-2 ...):
//   1. creates it again under a random Firestore id,
//   2. moves its bullets and spec tables into table-style sub-collections,
//   3. points old enquiries at the new id,
//   4. deletes the old document.
// The old -> new id pairs are kept in meta/migration (backend only), so running the script again is safe.
import { db, FieldValue } from '../database/firestore.js'
import { replaceDetails } from '../database/productDetails.js'

const productsRef = () => db.collection('products')
const migrationRef = () => db.collection('meta').doc('migration')

async function run() {
  const state = await migrationRef().get()
  const moved = { ...((state.exists && state.data().moved) || {}) }

  const snap = await productsRef().get()
  let count = 0

  for (const old of snap.docs) {
    if (!/^product-\d+$/.test(old.id)) continue // already a random id

    const data = old.data()
    let newId = moved[old.id]

    if (!newId) {
      const newRef = productsRef().doc()
      await newRef.set({
        title: data.title,
        short: data.short,
        category: data.category || null,
        image: data.image || null,
        imagePublicId: data.imagePublicId || null,
        sortOrder: data.sortOrder || 0,
        isActive: data.isActive === true,
        createdAt: data.createdAt || FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      })
      await replaceDetails(newRef, {
        points: data.description || [],
        tables: (data.tables || []).map((t) => ({
          title: t.title,
          note: t.note || '',
          headers: t.headers || [],
          rows: JSON.parse(t.rowsJson || '[]'),
        })),
      })
      newId = newRef.id
      moved[old.id] = newId
      await migrationRef().set({ moved }, { merge: true })
    }

    // enquiries that pointed at the old id now point at the new one
    const enquiries = await db.collection('enquiries').where('productId', '==', old.id).get()
    if (!enquiries.empty) {
      const batch = db.batch()
      enquiries.docs.forEach((e) => batch.update(e.ref, { productId: newId }))
      await batch.commit()
    }

    await old.ref.delete()
    count++
    console.log(old.id, '->', newId, data.title)
  }

  console.log('done. products moved in this run:', count)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
