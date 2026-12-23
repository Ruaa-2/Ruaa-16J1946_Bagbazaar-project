import ProductCard from "../components/ProductCard";

const Home = ({
  products,
  isLoading,
  isError,
  message,
  addToCart,
  setPage
}) => (

  <main className="container">

    <section className="hero">

      <div className="hero-content">

        <p className="hero-small">WELCOME TO BAGBAZAAR</p>

        <h1>
          Carry it <span>your way.</span>
        </h1>

        <p className="hero-description">
          Discover backpacks, luggage and accessories
          from your favorite brands.
        </p>

        <button
          className="primary-button"
          onClick={() => setPage("listing")}
        >
          Shop Now →
        </button>

      </div>

      <div className="hero-image">

        <img
          src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700"
          alt="Bag collection"
        />

      </div>

    </section>

    <section className="categories">

      <h2>Shop by Category</h2>

      <div className="category-grid">

        <div
          className="category-card"
          onClick={() => setPage("listing")}
        >
          <h3>Backpacks</h3>
          <p>Explore Collection →</p>
        </div>

        <div
          className="category-card"
          onClick={() => setPage("listing")}
        >
          <h3>Luggage</h3>
          <p>Explore Collection →</p>
        </div>

        <div
          className="category-card"
          onClick={() => setPage("listing")}
        >
          <h3>Handbags</h3>
          <p>Explore Collection →</p>
        </div>

      </div>

    </section>

    <section className="featured">

      <div className="section-heading">

        <h2>Featured Products</h2>

        <button onClick={() => setPage("listing")}>
          View All →
        </button>

      </div>

      {isLoading && <p>Loading products...</p>}

      {isError && <p>{message}</p>}

      <div className="products-grid">

        {!isLoading && !isError && products.slice(0, 4).map(product => (

          <ProductCard
            key={product._id}
            product={{
              ...product,
              id: product._id
            }}
            addToCart={addToCart}
          />

        ))}

      </div>

    </section>

    <section className="home-banner">

      <h2>Find Your Perfect Bag Today!</h2>

      <p>Style, quality and convenience in one place.</p>

      <button onClick={() => setPage("listing")}>
        Explore Products
      </button>

    </section>

  </main>

);

export default Home;