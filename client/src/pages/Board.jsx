import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Board() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", tags: "" });
  const [reply, setReply] = useState({});
  const [q, setQ] = useState("");

  const load = () => api.get("/posts").then((r) => setPosts(r.data));
  React.useEffect(() => { load(); }, []);

  const filtered = posts.filter((p) =>
    (p.title + p.body + (p.tags || []).join(" ")).toLowerCase().includes(q.toLowerCase())
  );

  const create = async (e) => {
    e.preventDefault();
    await api.post("/posts", {
      title: form.title,
      body: form.body,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    });
    setForm({ title: "", body: "", tags: "" });
    load();
  };

  const replyTo = async (id) => {
    await api.post(`/posts/${id}/reply`, { body: reply[id] });
    setReply({ ...reply, [id]: "" });
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Discussion Board</h1>
        <p className="subtitle">Ask questions and share knowledge.</p>
      </div>

      <div className="card">
        <h3>New post</h3>
        <form onSubmit={create}>
          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className="input"
            placeholder="Body"
            rows={4}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
          <input
            className="input"
            placeholder="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <button className="btn">Post</button>
        </form>
      </div>

      <div className="card card-spacing">
        <input
          className="input"
          placeholder="Search posts…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <div className="icon">💬</div>
          <p>No posts found.</p>
        </div>
      ) : (
        filtered.map((p) => (
          <div key={p._id} className="card card-spacing">
            <h3>{p.title}</h3>
            <p className="muted">
              by {p.author?.name} &mdash; {new Date(p.createdAt).toLocaleString()}
            </p>
            <p>{p.body}</p>
            <div className="mt-12">
              {p.replies?.map((r, i) => (
                <div key={i} className="item mb-6">
                  <strong>{r.author?.name || "User"}:</strong> {r.body}
                </div>
              ))}
              <div className="row">
                <input
                  className="input"
                  placeholder="Reply…"
                  value={reply[p._id] || ""}
                  onChange={(e) => setReply({ ...reply, [p._id]: e.target.value })}
                />
                <button className="btn btn-sm" onClick={() => replyTo(p._id)}>
                  Reply
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </>
  );
}