import { db } from './firestore.js'

// Collections used by the site
export const productsRef = () => db.collection('products')
export const enquiriesRef = () => db.collection('enquiries')

// Firestore dates -> ISO text, so the frontend gets the same format as before
export function toIso(ts) {
  return ts && ts.toDate ? ts.toDate().toISOString() : null
}

// Short product data (used in lists). Field names match the old API, so the frontend does not change.
export function productSummary(id, data) {
  return {
    id,
    title: data.title,
    short: data.short,
    image: data.image || null,
    sort_order: data.sortOrder || 0,
    is_active: data.isActive === true,
  }
}

// Full product data (bullets and spec tables)
export function productDetail(id, data) {
  return {
    ...productSummary(id, data),
    description: data.description || [],
    tables: (data.tables || []).map((t) => ({
      title: t.title,
      note: t.note || '',
      headers: t.headers || [],
      rows: JSON.parse(t.rowsJson || '[]'), // rows are stored as text, see admin routes
    })),
  }
}

// Enquiry data for the admin list
export function enquirySummary(id, data) {
  return {
    id,
    name: data.name,
    phone: data.phone,
    email: data.email,
    company: data.company || null,
    product_title: data.productTitle,
    status: data.status,
    created_at: toIso(data.createdAt),
    reply_count: data.replyCount || 0,
  }
}
