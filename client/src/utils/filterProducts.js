// Search + brand checkboxes + "in stock only" + sort. Pure function, easy to test.
export function filterProducts(products, { search = "", brands = [], inStockOnly = false, sort = "default" } = {}) {
    return products
        .filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
            const matchesBrand = brands.length === 0 || brands.includes(product.brand);
            const matchesStock = !inStockOnly || product.inStock !== false;
            return matchesSearch && matchesBrand && matchesStock;
        })
        .sort((a, b) => {
            if (sort === "low") return a.price - b.price;
            if (sort === "high") return b.price - a.price;
            return 0;
        });
}
