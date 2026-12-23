import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api";
import SessionForm from "../components/SessionForm";

export default function SessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiRequest("/sessions")
      .then(items => {
        const found = items.find(item => item._id === id);
        if (!found) throw new Error("Study session not found.");
        setInitialData(found);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function save(form) {
    if (id) await apiRequest(`/sessions/${id}`, { method: "PUT", body: JSON.stringify(form) });
    else await apiRequest("/sessions", { method: "POST", body: JSON.stringify(form) });
    navigate("/");
  }

  if (loading) return <main className="content"><p>Loading session...</p></main>;
  return <main className="content narrow">
    <Link to="/" className="text-link">← Back to dashboard</Link>
    <p className="eyebrow">{id ? "UPDATE YOUR PLAN" : "PLAN YOUR LEARNING"}</p>
    <h1>{id ? "Edit study session" : "Add study session"}</h1>
    {error && <p className="error">{error}</p>}
    <SessionForm initialData={initialData} onSave={save} onCancel={() => navigate("/")} />
  </main>;
}
