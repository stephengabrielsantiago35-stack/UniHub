import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
export default function Board() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", tags: "" });
  const [reply, setReply] = useState({});
  const [q, setQ] = useState("");
  const load = () => api.get("/posts").then((r) => setPosts(r.data));
  useEffect(() => { load(); }, []);
  const filtered = posts.filter((p) => (p.title + p.body + (p.tags||[]).join(" ")).toLowerCase().includes(q.toLowerCase()));
  const create = async (e) => { e.preventDefault(); await api.post("/posts", { title: form.title, body: form.body, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) }); setForm({ title: "", body: "", tags: "" }); load(); };
  const replyTo = async (id) => { await api.post(`/posts/${id}/reply`, { body: reply[id] }); setReply({ ...reply, [id]: "" }); load(); };
  return (
    <>
      <h1>Discussion Board</h1>
      <p className="subtitle">Ask questions and share knowledge.</p>
      <div className="card">
        <h3>New post</h3>
        <form onSubmit={create}>
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="input" placeholder="Body" rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <input className="input" placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <button className="btn">Post</button>
        </form>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <input className="input" placeholder="Search posts..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {filtered.map((p) => (
        <div className="card" key={p._id}>
          <h3>{p.title}</h3>
          <p className="muted2">by {p.author?.name} — {new Date(p.createdAt).toLocaleString()}</p>
          <p>{p.body}</p>
          <div style={{ marginTop: 12 }}>
            {p.replies?.map((r, i) => (
              <div key={i} className="item" style={{ marginBottom: 6 }}>
                <strong>{r.author?.name || "User"}:</strong> {r.body}
              </div>
            ))}
            <div className="row">
              <input className="input" placeholder="Reply..." value={reply[p._id] || ""} onChange={(e) => setReply({ ...reply, [p._id]: e.target.value })} />
              <button className="btn" onClick={() => replyTo(p._id)}>Reply</button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}