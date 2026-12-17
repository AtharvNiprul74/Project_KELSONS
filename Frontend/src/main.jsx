import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'
import ProductsProvider from './context/ProductsProvider'
import { SiteProvider } from './context/SiteProvider'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ProductsProvider>
      <SiteProvider>
        <App />
      </SiteProvider>
    </ProductsProvider>
  </BrowserRouter>
)
