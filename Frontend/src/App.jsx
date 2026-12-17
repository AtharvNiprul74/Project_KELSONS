import { Routes, Route, Outlet, Link } from 'react-router-dom'
import Header from './Components/Header'
import Footer from './Components/Footer'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Enquiry from './pages/Enquiry'
import About from './pages/About'
import Products from './pages/Products'
import Clients from './pages/Clients'
import Locations from './pages/Locations'
import AdminApp from "./admin/AdminApp"

function PublicLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

function NotFound() {
  return (
    <div className="container py-5 text-center">
      <h3>Page not found</h3>
      <Link to="/">Back to Home</Link>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={<AdminApp />}
      />
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/enquiry" element={<Enquiry />} />
        <Route path="/about" element={<About />} />
        <Route path="/products" element={<Products />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/locations" element={<Locations />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
