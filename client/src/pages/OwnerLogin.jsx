import { useState } from "react";
import axios from "axios";
import { API } from "../api";

const OwnerLogin = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/owner/login`, {
        email,
        password
      });

      localStorage.setItem("ownerToken", response.data.token);

      onLogin();
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <div className="page-title">
        <h1>Owner Login</h1>
        <p>Login to manage your BagBazaar products.</p>
      </div>

      <form
        className="checkout-form manage-form"
        onSubmit={handleLogin}
      >
        <h2>Welcome Owner</h2>

        {error && <p className="form-error">{error}</p>}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter owner email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
        />

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </main>
  );
};

export default OwnerLogin;
