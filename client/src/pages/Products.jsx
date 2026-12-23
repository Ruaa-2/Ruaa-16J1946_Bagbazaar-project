import ProductCard from "../components/ProductCard";

const Products = ({
  filteredProducts,
  isLoading,
  isError,
  message,
  addToCart,
  sort,
  setSort,
  brands,
  selectedBrands,
  toggleBrand,
  inStockOnly,
  setInStockOnly
}) => (
  <main className="container">
    <div className="page-title">
      <h1>Our Products</h1>
      <p>Discover our latest bag collection.</p>
    </div>

    <div className="listing-layout">
      <aside className="filters">
        <h3>Filters</h3>

        <label htmlFor="sort">Sort By</label>
        <select id="sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="default">Recommended</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>

        <h4>Brand</h4>
        {brands.map(b => (
          <label className="filter-option" key={b}>
            <input
              type="checkbox"
              checked={selectedBrands.includes(b)}
              onChange={() => toggleBrand(b)}
            />
            {b}
          </label>
        ))}

        <h4>Availability</h4>
        <label className="filter-option">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={e => setInStockOnly(e.target.checked)}
          />
          In stock only
        </label>
      </aside>

      <section className="results">
        <h2>All Products</h2>
        {isLoading && <p>Loading products...</p>}
        {isError && <p className="form-error">{message}</p>}
        {!isLoading && !isError && (
          <>
            <p>{filteredProducts.length} Products Available</p>
            <div className="products-grid">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product._id}
                  product={{ ...product, id: product._id }}
                  addToCart={addToCart}
                />
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <p className="empty-message">No products found.</p>
            )}
          </>
        )}
      </section>
    </div>
  </main>
);
export default Products;
