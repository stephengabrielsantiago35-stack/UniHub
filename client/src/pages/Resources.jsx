import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Resources() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", url: "", subject: "" });
  const [q, setQ] = useState("");

  const load = () => api.get("/resources").then((r) => setItems(r.data));
  React.useEffect(() => { load(); }, []);

  const filtered = items.filter((r) =>
    (r.title + r.subject + r.description).toLowerCase().includes(q.toLowerCase())
  );

  const create = async (e) => {
    e.preventDefault();
    await api.post("/resources", form);
    setForm({ title: "", description: "", url: "", subject: "" });
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Resources</h1>
        <p className="subtitle">Share and discover academic materials.</p>
      </div>

      <div className="card">
        <h3>Share a resource</h3>
        <form onSubmit={create} className="row">
          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="input"
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <input
            className="input"
            placeholder="URL"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
          />
          <input
            className="input"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button className="btn">Share</button>
        </form>
      </div>

      <div className="card card-spacing">
        <input
          className="input"
          placeholder="Search resources by title or subject…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="grid">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="icon">📚</div>
            <p>No resources found.</p>
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r._id} className="item mb-6">
              <h3>{r.title}</h3>
              <p className="muted">{r.subject}</p>
              <p>{r.description}</p>
              <a href={r.url} target="_blank" rel="noreferrer">
                Open resource
              </a>
              <p className="muted2">by {r.uploadedBy?.name}</p>
            </div>
          ))
        )}
      </div>
    </>
  );
}