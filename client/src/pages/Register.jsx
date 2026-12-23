import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  if (user) return <Navigate to="/" replace />;

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault(); setError("");
    if (form.password.length < 6) return setError("Password must have at least 6 characters.");
    try { await register(form); navigate("/"); }
    catch (err) { setError(err.message); }
  }

  return <main className="auth-wrap"><form className="panel auth-card" onSubmit={submit}>
    <p className="eyebrow">GET STARTED</p><h1>Create account</h1><p className="muted">Make a simple plan for your study day.</p>
    <label>Full name<input name="name" value={form.name} onChange={change} required minLength="2" /></label>
    <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
    <label>Password<input type="password" name="password" value={form.password} onChange={change} required minLength="6" /></label>
    {error && <p className="error">{error}</p>}
    <button className="primary full" type="submit">Register</button>
    <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
  </form></main>;
}
