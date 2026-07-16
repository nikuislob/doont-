import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export function Cart() {
  const { items, setQty, removeItem, subtotal, totalItems } = useCart()

  if (items.length === 0) {
    return (
      <main className="page-narrow">
        <h1>Your cart is empty</h1>
        <p>Browse bestsellers and add something you love.</p>
        <Link className="btn btn--pink" to="/">
          Continue shopping
        </Link>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <header className="cart-page__header">
        <h1>Cart ({totalItems})</h1>
        <p>Review items, then pay with UPI at checkout.</p>
      </header>

      <div className="cart-layout">
        <ul className="cart-list">
          {items.map(({ product, qty }) => (
            <li key={product.id} className="cart-row">
              <img src={product.image} alt="" />
              <div>
                <Link to={`/product/${product.id}`}>{product.name}</Link>
                <p className="cart-row__price">₹{product.price}</p>
                <div className="qty">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty(product.id, qty - 1)}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty(product.id, qty + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="cart-row__side">
                <strong>₹{product.price * qty}</strong>
                <button
                  type="button"
                  className="linkish"
                  onClick={() => removeItem(product.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="cart-summary">
          <h2>Price details</h2>
          <div className="cart-summary__row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="cart-summary__row">
            <span>Delivery</span>
            <span className="free">FREE</span>
          </div>
          <div className="cart-summary__row cart-summary__total">
            <span>Total</span>
            <span>₹{subtotal}</span>
          </div>
          <Link className="btn btn--pink btn--block" to="/checkout">
            Proceed to UPI checkout
          </Link>
        </aside>
      </div>
    </main>
  )
}
