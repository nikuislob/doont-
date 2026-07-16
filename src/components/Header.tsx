import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export function Header() {
  const { totalItems } = useCart()

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label="Meesho home">
          <span className="brand__mark">M</span>
          <span className="brand__name">Meesho</span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <NavLink to="/" end>
            Shop
          </NavLink>
          <NavLink to="/cart">Cart</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>

        <Link to="/cart" className="cart-chip" aria-label={`Cart with ${totalItems} items`}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              fill="currentColor"
              d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM7.2 14h9.5c.8 0 1.5-.5 1.8-1.2l2.4-6.1A1 1 0 0 0 20 5H6.2L5.3 2.6A1 1 0 0 0 4.4 2H2v2h1.6l3.6 9.1-.9 1.7A2 2 0 0 0 8 17h12v-2H8.1l.9-1.7z"
            />
          </svg>
          <span>{totalItems}</span>
        </Link>
      </div>
    </header>
  )
}
