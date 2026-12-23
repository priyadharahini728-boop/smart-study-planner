import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault(); setError("");
    try { await login({ email, password }); navigate("/"); }
    catch (err) { setError(err.message); }
  }

  return <main className="auth-wrap"><form className="panel auth-card" onSubmit={submit}>
    <p className="eyebrow">WELCOME BACK</p><h1>Log in</h1><p className="muted">Continue planning your learning.</p>
    <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    {error && <p className="error">{error}</p>}
    <button className="primary full" type="submit">Log in</button>
    <p className="muted center">New student? <Link to="/register">Create an account</Link></p>
  </form></main>;
}
