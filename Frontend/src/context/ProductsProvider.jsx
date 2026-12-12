import { createContext, useContext, useState, useEffect } from "react"
import api from "../api/client"

const productsContext = createContext({ products: [], loading: true, error: false })

export default function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const getProducts = async () => {
      try {
        const res = await api.get('/products')
        setProducts(res.data)
      } catch (err) {
        console.error('Could not load products:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    getProducts()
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