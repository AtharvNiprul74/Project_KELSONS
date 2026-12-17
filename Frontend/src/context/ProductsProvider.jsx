import { createContext, useContext, useState, useEffect } from "react"
import { collection, query, where, onSnapshot } from "firebase/firestore"
import { db } from "../firebase"

const productsContext = createContext({ products: [], loading: true, error: false })

export default function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    // Live list: when a product is added, hidden or edited, the site updates without a reload
    const q = query(collection(db, "products"), where("isActive", "==", true))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => {
            const p = d.data()
            return {
              id: d.id,
              title: p.title,
              short: p.short,
              image: p.image || null,
              category: p.category || null,
              sort_order: p.sortOrder || 0,
            }
          })
          .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id))
        setProducts(list)
        setError(false)
        setLoading(false)
      },
      (err) => {
        console.error("Could not load products:", err)
        setError(true)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  return (
    <productsContext.Provider value={{ products, loading, error }}>
      {children}
    </productsContext.Provider>
  )
}

export function useProducts() {
  return useContext(productsContext)
}
