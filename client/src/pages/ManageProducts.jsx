import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addProduct,
  updateProduct,
  deleteProduct,
  resetProductStatus
} from "../features/ProductSlice";

const CATEGORIES = ["Backpacks", "Luggage", "Handbags", "Accessories", "Other"];
const emptyForm = { name: "", brand: "", category: "Backpacks", price: "", stock: "", image: "" };

// Seller screen: Create / Read / Update / Delete products.
// The server validates every request again before saving.
const ManageProducts = () => {
  const dispatch = useDispatch();
  const { products, isSaving, isError, message } = useSelector(state => state.products);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setNotice("");
    dispatch(resetProductStatus());

    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    const result = await dispatch(
      editingId ? updateProduct({ ...payload, _id: editingId }) : addProduct(payload)
    );

    if (result.meta.requestStatus === "fulfilled") {
      setNotice(editingId ? "Product updated." : "Product added.");
      setForm(emptyForm);
      setEditingId(null);
    }
  }

  function startEdit(product) {
    dispatch(resetProductStatus());
    setNotice("");
    setEditingId(product._id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category || "Other",
      price: String(product.price),
      stock: String(product.stock ?? 0),
      image: product.image
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    dispatch(resetProductStatus());
    const result = await dispatch(deleteProduct(product._id));
    if (deleteProduct.fulfilled.match(result)) setNotice("Product deleted.");
  }

  return (
    <main className="container">
      <div className="page-title">
        <h1>Seller Dashboard</h1>

        <p>Add, edit and delete your products.</p>

        <button
          className="primary-button"
          onClick={() => {
            localStorage.removeItem("ownerToken");
            window.location.reload();
          }}
        >
          Logout
        </button>
      </div>

      <form className="checkout-form manage-form" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? "Edit product" : "Add a new product"}</h2>

        {isError && <p className="form-error">{message}</p>}
        {notice && <p className="form-success">{notice}</p>}

        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" value={form.name} onChange={handleChange} />

        <label htmlFor="brand">Brand</label>
        <input id="brand" name="brand" type="text" value={form.brand} onChange={handleChange} />

        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <label htmlFor="price">Price (OMR)</label>
        <input id="price" name="price" type="number" step="0.001" min="0" value={form.price} onChange={handleChange} />

        <label htmlFor="stock">Stock</label>
        <input id="stock" name="stock" type="number" step="1" min="0" value={form.stock} onChange={handleChange} />

        <label htmlFor="image">Image link</label>
        <input id="image" name="image" type="text" placeholder="https://..." value={form.image} onChange={handleChange} />

        <div className="manage-actions">
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? "Saving..." : editingId ? "Save changes" : "Add product"}
          </button>
          {editingId && <button type="button" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table className="manage-table">
          <thead>
            <tr>
              <th>Name</th><th>Brand</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Added</th><th></th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.brand}</td>
                <td>{p.category || "-"}</td>
                <td>OMR {p.price.toFixed(3)}</td>
                <td>{p.stock ?? "-"}</td>
                <td>{p.inStock === false ? "Out of stock" : "In stock"}</td>
                <td>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}</td>
                <td className="row-actions">
                  <button onClick={() => startEdit(p)}>Edit</button>
                  <button onClick={() => handleDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="empty-message">No products yet.</p>}
      </div>
    </main>
  );
};
export default ManageProducts;
