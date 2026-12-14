import { Routes, Route, Outlet, Link } from 'react-router-dom'
import Header from './Components/Header'
import Footer from './Components/Footer'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Enquiry from './pages/Enquiry'
import About from './pages/About'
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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
