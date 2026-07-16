import { Link } from 'react-router-dom'
import { discountPercent, type Product } from '../data/products'
import { useCart } from '../context/CartContext'

type Props = {
  product: Product
}

export function ProductCard({ product }: Props) {
  const { addItem } = useCart()
  const off = discountPercent(product.price, product.mrp)

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card__media">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-card__sold">{product.sold} sold</span>
      </Link>

      <div className="product-card__body">
        <p className="product-card__category">{product.category}</p>
        <Link to={`/product/${product.id}`} className="product-card__title">
          {product.name}
        </Link>
        <div className="product-card__price-row">
          <strong>₹{product.price}</strong>
          <span className="mrp">₹{product.mrp}</span>
          <span className="off">{off}% off</span>
        </div>
        <div className="product-card__meta">
          <span className="rating">{product.rating.toFixed(1)} ★</span>
          <span className="reviews">
            {product.reviews.toLocaleString('en-IN')} ratings
          </span>
        </div>
        <button
          type="button"
          className="btn btn--pink"
          onClick={() => addItem(product)}
        >
          Add to cart
        </button>
      </div>
    </article>
  )
}
