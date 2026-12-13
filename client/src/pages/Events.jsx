import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "" });
  const [q, setQ] = useState("");

  const load = () => api.get("/events").then((r) => setEvents(r.data));
  React.useEffect(() => { load(); }, []);

  const filtered = events.filter((e) =>
    (e.title + e.location + e.description).toLowerCase().includes(q.toLowerCase())
  );

  const create = async (e) => {
    e.preventDefault();
    await api.post("/events", form);
    setForm({ title: "", description: "", date: "", location: "" });
    load();
  };

  const rsvp = async (id) => {
    await api.post(`/events/${id}/rsvp`);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Events</h1>
        <p className="subtitle">University events and activities.</p>
      </div>

      <div className="card">
        <h3>Add event</h3>
        <form onSubmit={create} className="row">
          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="input"
            type="datetime-local"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
          <input
            className="input"
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            className="input"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button className="btn">Add</button>
        </form>
      </div>

      <div className="card card-spacing">
        <input
          className="input"
          placeholder="Search events…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="grid">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="icon">📅</div>
            <p>No events found.</p>
          </div>
        ) : (
          filtered.map((ev) => (
            <div key={ev._id} className="item mb-6">
              <h3>{ev.title}</h3>
              <p className="muted">
                {new Date(ev.date).toLocaleString()} — {ev.location}
              </p>
              <p>{ev.description}</p>
              <p className="muted2">{ev.attendees?.length || 0} attending</p>
              <button className="btn btn-sm btn-ghost" onClick={() => rsvp(ev._id)}>
                RSVP
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}