import { useEffect, useState } from "react";

const emptyForm = { subject: "", topic: "", studyDate: "", duration: "30", reminderTime: "09:00" };

export default function SessionForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        subject: initialData.subject,
        topic: initialData.topic,
        studyDate: initialData.studyDate,
        duration: String(initialData.duration),
        reminderTime: initialData.reminderTime
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialData]);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.subject.trim() || !form.topic.trim() || !form.studyDate || !form.reminderTime || Number(form.duration) <= 0) {
      setError("Please fill in every field. Duration must be more than zero.");
      return;
    }
    try { await onSave({ ...form, duration: Number(form.duration) }); }
    catch (err) { setError(err.message); }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <label>Subject<input name="subject" value={form.subject} onChange={change} placeholder="Example: Computer Science" required /></label>
      <label>Topic<input name="topic" value={form.topic} onChange={change} placeholder="Example: Database Management" required /></label>
      <label>Study date<input type="date" name="studyDate" value={form.studyDate} onChange={change} required /></label>
      <label>Duration (minutes)<input type="number" min="1" name="duration" value={form.duration} onChange={change} required /></label>
      <label>Reminder time<input type="time" name="reminderTime" value={form.reminderTime} onChange={change} required /></label>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="primary" type="submit">Save session</button>
        <button className="secondary" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
