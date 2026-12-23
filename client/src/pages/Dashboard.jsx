import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function reminderLabel(session, now) {
  if (session.status === "Completed") return "Completed";
  const today = localDateString(now);
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (session.studyDate < today) return "Overdue";
  if (session.studyDate === today && session.reminderTime <= currentTime) return "Due Now";
  return "Upcoming";
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());

  const loadSessions = useCallback(async () => {
    try { setSessions(await apiRequest("/sessions")); setError(""); }
    catch (err) { setError(err.message); }
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const todaysSessions = useMemo(
    () => sessions.filter(s => s.studyDate === localDateString(now)).sort((a,b) => a.reminderTime.localeCompare(b.reminderTime)),
    [sessions, now]
  );
  const overdueSessions = sessions.filter(s => s.status === "Pending" && s.studyDate < localDateString(now));
  const completed = todaysSessions.filter(s => s.status === "Completed");
  const minutes = completed.reduce((sum, s) => sum + Number(s.duration), 0);

  async function changeStatus(session) {
    try {
      await apiRequest(`/sessions/${session._id}`, {
        method: "PUT",
        body: JSON.stringify({ status: session.status === "Completed" ? "Pending" : "Completed" })
      });
      await loadSessions();
    } catch (err) { setError(err.message); }
  }

  async function removeSession(id) {
    if (!window.confirm("Delete this study session?")) return;
    try { await apiRequest(`/sessions/${id}`, { method: "DELETE" }); await loadSessions(); }
    catch (err) { setError(err.message); }
  }

  return <div className="app-shell">
    <header className="topbar"><Link className="brand" to="/">📚 Smart Study Planner</Link>
      <div className="user-area"><span>Hi, {user?.name}</span><button className="secondary small" onClick={logout}>Logout</button></div>
    </header>
    <main className="content">
      <div className="heading-row"><div><p className="eyebrow">YOUR DAILY PLAN</p><h1>Today's study sessions</h1><p className="muted">{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div><Link className="button primary" to="/sessions/new">+ Add session</Link></div>
      <section className="stats">
        <article className="stat panel"><span>Completed sessions</span><strong>{completed.length} / {todaysSessions.length}</strong></article>
        <article className="stat panel"><span>Study minutes completed</span><strong>{minutes} min</strong></article>
        <article className="stat panel"><span>Pending sessions</span><strong>{todaysSessions.length - completed.length}</strong></article>
      </section>
      {error && <p className="error">{error}</p>}
      <section className="session-list">
        {todaysSessions.length === 0 ? <div className="panel empty"><h2>No sessions planned for today</h2><p className="muted">Add your first study session to get started.</p><Link to="/sessions/new">Add a study session</Link></div> :
          todaysSessions.map(session => {
            const label = reminderLabel(session, now);
            return <article className="panel session-card" key={session._id}>
              <div className="session-main"><div><h2>{session.subject}</h2><p className="muted">{session.topic}</p><p className="session-meta">⏰ {session.reminderTime} &nbsp; · &nbsp; {session.duration} minutes</p></div><span className={`status ${label.toLowerCase().replace(" ", "-")}`}>{label}</span></div>
              <div className="actions">
                <button className="secondary small" onClick={() => changeStatus(session)}>{session.status === "Completed" ? "Mark Pending" : "Mark Completed"}</button>
                <Link className="text-link" to={`/sessions/${session._id}/edit`}>Edit</Link>
                <button className="danger-link" onClick={() => removeSession(session._id)}>Delete</button>
              </div>
            </article>;
          })}
      </section>
      {overdueSessions.length > 0 && <section className="session-list overdue-list"><h2>Overdue sessions</h2>
        {overdueSessions.map(session => <article className="panel session-card" key={session._id}>
          <div className="session-main"><div><h2>{session.subject}</h2><p className="muted">{session.topic}</p><p className="session-meta">{session.studyDate} · {session.reminderTime} · {session.duration} minutes</p></div><span className="status overdue">Overdue</span></div>
          <div className="actions"><button className="secondary small" onClick={() => changeStatus(session)}>Mark Completed</button><Link className="text-link" to={`/sessions/${session._id}/edit`}>Edit</Link><button className="danger-link" onClick={() => removeSession(session._id)}>Delete</button></div>
        </article>)}
      </section>}
      <section className="panel all-sessions"><h2>All your study sessions</h2>
        {sessions.length === 0 ? <p className="muted">Your saved sessions will appear here.</p> : sessions.filter(s => s.studyDate !== localDateString(now)).map(s => <div className="other-session" key={s._id}><span><strong>{s.subject}</strong> — {s.topic}</span><span className="muted">{s.studyDate} · {s.status}</span></div>)}
      </section>
    </main>
  </div>;
}
