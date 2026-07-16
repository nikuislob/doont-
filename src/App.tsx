import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { PaymentSettingsProvider } from './context/PaymentSettingsContext'
import { Header } from './components/Header'
import { Home } from './pages/Home'
import { ProductDetail } from './pages/ProductDetail'
import { Cart } from './pages/Cart'
import { Checkout } from './pages/Checkout'
import { Admin } from './pages/Admin'

export default function App() {
  return (
    <PaymentSettingsProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="app-shell">
            <Header />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
            <footer className="site-footer">
              <p>Meesho clone demo · Bestsellers + admin UPI/QR panel</p>
            </footer>
          </div>
        </BrowserRouter>
      </CartProvider>
    </PaymentSettingsProvider>
  )
}
