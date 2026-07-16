import { products } from '../data/products'
import { ProductCard } from '../components/ProductCard'

export function Home() {
  return (
    <main>
      <section className="hero" aria-label="Hero">
        <div className="hero__backdrop" />
        <div className="hero__content">
          <p className="hero__brand">Meesho</p>
          <h1>Bestsellers people actually buy</h1>
          <p className="hero__sub">
            Twenty top-selling fashion, home, and beauty picks — pay with UPI.
          </p>
          <a className="btn btn--light" href="#bestsellers">
            Shop bestsellers
          </a>
        </div>
      </section>

      <section id="bestsellers" className="catalog">
        <header className="catalog__header">
          <h2>Top 20 selling items</h2>
          <p>Curated Meesho-style bestsellers with factory-direct prices.</p>
        </header>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  )
}
