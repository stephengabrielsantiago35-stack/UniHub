import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = React.useContext(AuthContext);
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    university: "",
    course: "",
  });
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      nav("/");
    } catch (x) {
      setErr(x.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="center">
      <div className="auth-card">
        <h1>Create account</h1>
        <p className="subtitle">Join UniHub</p>
        {err && <p className="error-text">{err}</p>}
        <form onSubmit={submit}>
          <input
            className="input"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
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
          <input
            className="input"
            placeholder="University"
            value={form.university}
            onChange={(e) => setForm({ ...form, university: e.target.value })}
          />
          <input
            className="input"
            placeholder="Course"
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
          />
          <button className="btn btn-full">Create account</button>
        </form>
        <p className="muted2 mt-12">
          Have an account?{" "}
          <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}