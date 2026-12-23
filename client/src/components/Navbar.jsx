const Navbar = ({ page, setPage, search, setSearch, cartCount }) => {
  const link = (key, label) => (
    <button className={page === key ? "active" : ""} onClick={() => setPage(key)}>{label}</button>
  );
  return (
    <header className="navbar">
      <div className="logo" onClick={() => setPage("home")}>
        <img src="/bagbazaar.png" alt="BagBazaar Logo" />
      </div>
      <input
        className="search-bar"
        type="text"
        placeholder="Search bags, backpacks, luggage..."
        value={search}
        onChange={e => {
          setSearch(e.target.value);
          setPage("listing");
        }}
      />
      <nav>
        {link("home", "Home")}
        {link("listing", "Products")}
        {link("ownerLogin", "Sell")}
        {link("stores", "Stores")}
        {link("about", "About")}
        {link("checkout", `Cart (${cartCount})`)}
      </nav>
    </header>
  );
};
export default Navbar;
