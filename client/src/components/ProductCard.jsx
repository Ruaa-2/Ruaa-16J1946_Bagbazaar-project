const ProductCard = ({ product, addToCart }) => {
  const outOfStock = product.inStock === false;
  return (
    <div className="product-card">
      <img src={product.image} alt={product.name} />
      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.brand}</p>
        {outOfStock && <p className="stock-badge">Out of stock</p>}
        <div className="product-bottom">
          <strong>OMR {product.price.toFixed(3)}</strong>
          <button disabled={outOfStock} onClick={() => addToCart(product)}>
            {outOfStock ? "Sold out" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
};
export default ProductCard;
