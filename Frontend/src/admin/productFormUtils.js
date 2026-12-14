// export const emptyForm = () => ({
//   id: '',
//   title: '',
//   short: '',
//   image: '',
//   sort_order: 0,
//   is_active: true,
//   points: [''],
//   tables: [],
// })

// export const newTable = () => ({ title: '', note: '', headers: ['', ''], rows: [['', '']] })

// // API product -> form state. Tables become a rectangular grid of strings.
// export function toForm(p) {
//   return {
//     id: p.id,
//     title: p.title,
//     short: p.short,
//     image: p.image || '',
//     sort_order: p.sort_order ?? 0,
//     is_active: Boolean(p.is_active),
//     points: p.description && p.description.length > 0 ? [...p.description] : [''],
//     tables: (p.tables || []).map((t) => {
//       const cols = Math.max(t.headers.length, ...t.rows.map((r) => r.length))
//       const fit = (arr) => Array.from({ length: cols }, (_, i) => (arr[i] == null ? '' : String(arr[i])))
//       return { title: t.title, note: t.note || '', headers: fit(t.headers), rows: t.rows.map(fit) }
//     }),
//   }
// }

// // Form state -> body sent to the API
// export function toPayload(form) {
//   return {
//     id: form.id.trim(),
//     title: form.title.trim(),
//     short: form.short.trim(),
//     image: form.image.trim(),
//     sort_order: Number(form.sort_order) || 0,
//     is_active: form.is_active,
//     description: form.points.map((p) => p.trim()).filter(Boolean),
//     tables: form.tables.map((t) => ({
//       title: t.title.trim(),
//       note: t.note.trim(),
//       headers: t.headers.map((h) => h.trim()),
//       // rows where every cell is empty are dropped
//       rows: t.rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some(Boolean)),
//     })),
//   }
// }

// // Quick checks before calling the server. Returns a list of messages.
// export function validateForm(form) {
//   const issues = []
//   if (!form.title.trim()) issues.push('Title is required.')
//   if (!form.short.trim()) issues.push('Short text is required.')
//   form.tables.forEach((t, i) => {
//     if (!t.title.trim()) issues.push(`Table ${i + 1} needs a title.`)
//   })
//   return issues
// }

// // ---- list helpers (bullet points)
// export const setAt = (arr, i, value) => arr.map((x, j) => (j === i ? value : x))
// export const removeAt = (arr, i) => arr.filter((_, j) => j !== i)

// // ---- table helpers (all return a new table)
// export const setHeader = (t, c, v) => ({ ...t, headers: setAt(t.headers, c, v) })
// export const setCell = (t, r, c, v) => ({ ...t, rows: t.rows.map((row, i) => (i === r ? setAt(row, c, v) : row)) })
// export const addRow = (t) => ({ ...t, rows: [...t.rows, t.headers.map(() => '')] })
// export const removeRow = (t, r) => ({ ...t, rows: removeAt(t.rows, r) })
// export const addColumn = (t) => ({ ...t, headers: [...t.headers, ''], rows: t.rows.map((row) => [...row, '']) })
// export const removeColumn = (t, c) =>
//   t.headers.length <= 1 ? t : { ...t, headers: removeAt(t.headers, c), rows: t.rows.map((row) => removeAt(row, c)) }
