import { Link, useParams } from 'react-router-dom'
import { discountPercent, getProduct } from '../data/products'
import { useCart } from '../context/CartContext'

export function ProductDetail() {
  const { id } = useParams()
  const product = getProduct(Number(id))
  const { addItem } = useCart()

  if (!product) {
    return (
      <main className="page-narrow">
        <h1>Product not found</h1>
        <Link to="/">Back to shop</Link>
      </main>
    )
  }

  const off = discountPercent(product.price, product.mrp)

  return (
    <main className="product-detail">
      <div className="product-detail__media">
        <img src={product.image} alt={product.name} />
      </div>
      <div className="product-detail__info">
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <div className="product-card__meta">
          <span className="rating">{product.rating.toFixed(1)} ★</span>
          <span className="reviews">
            {product.reviews.toLocaleString('en-IN')} ratings · {product.sold} sold
          </span>
        </div>
        <div className="product-card__price-row product-detail__price">
          <strong>₹{product.price}</strong>
          <span className="mrp">₹{product.mrp}</span>
          <span className="off">{off}% off</span>
        </div>
        <p className="product-detail__desc">{product.description}</p>
        <div className="product-detail__actions">
          <button
            type="button"
            className="btn btn--pink"
            onClick={() => addItem(product)}
          >
            Add to cart
          </button>
          <Link
            to="/cart"
            className="btn btn--outline"
            onClick={() => addItem(product)}
          >
            Buy now
          </Link>
        </div>
      </div>
    </main>
  )
}
