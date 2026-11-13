import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
export default function Events() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "" });
  const [q, setQ] = useState("");
  const load = () => api.get("/events").then((r) => setEvents(r.data));
  useEffect(() => { load(); }, []);
  const filtered = events.filter((e) => (e.title + e.location + e.description).toLowerCase().includes(q.toLowerCase()));
  const create = async (e) => { e.preventDefault(); await api.post("/events", form); setForm({ title: "", description: "", date: "", location: "" }); load(); };
  const rsvp = async (id) => { await api.post(`/events/${id}/rsvp`); load(); };
  return (
    <>
      <h1>Events Calendar</h1>
      <p className="subtitle">University events and activities.</p>
      <div className="card">
        <h3>Add event</h3>
        <form onSubmit={create} className="row">
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <input className="input" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <input className="input" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn">Add</button>
        </form>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <input className="input" placeholder="Search events..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grid">
        {filtered.map((ev) => (
          <div className="item" key={ev._id}>
            <h3>{ev.title}</h3>
            <p className="muted2">{new Date(ev.date).toLocaleString()} — {ev.location}</p>
            <p>{ev.description}</p>
            <p className="muted2">{ev.attendees?.length || 0} attending</p>
            <button className="btn" onClick={() => rsvp(ev._id)}>RSVP</button>
          </div>
        ))}
      </div>
    </>
  );
}