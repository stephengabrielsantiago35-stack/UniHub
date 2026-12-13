import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import api from "../api/axios.js";

export default function Login() {
  const { login } = React.useContext(AuthContext);
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      nav("/");
    } catch (x) {
      setErr(x.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="center">
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p className="subtitle">Sign in to UniHub</p>
        {err && <p className="error-text">{err}</p>}
        <form onSubmit={submit}>
          <input
            className="input"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn btn-full">Login</button>
        </form>
        <p className="muted2 mt-12">
          No account?{" "}
          <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}