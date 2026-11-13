import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState({ name: "", subject: "", description: "" });
  const [q, setQ] = useState("");
  const load = () => api.get("/groups").then((r) => setGroups(r.data));
  useEffect(() => { load(); }, []);
  const filtered = groups.filter((g) => (g.name + g.subject + g.description).toLowerCase().includes(q.toLowerCase()));
  const create = async (e) => { e.preventDefault(); await api.post("/groups", form); setForm({ name: "", subject: "", description: "" }); load(); };
  const join = async (id) => { await api.post(`/groups/${id}/join`); load(); };
  return (
    <>
      <h1>Study Groups</h1>
      <p className="subtitle">Find or create a study group for your modules.</p>
      <div className="card">
        <h3>Create a group</h3>
        <form onSubmit={create} className="row">
          <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <input className="input" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn">Create</button>
        </form>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <input className="input" placeholder="Search groups by name, subject..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grid">
        {filtered.map((g) => (
          <div className="item" key={g._id}>
            <h3>{g.name}</h3>
            <p className="muted2">{g.subject}</p>
            <p>{g.description}</p>
            <p className="muted2">{g.members?.length || 0} members</p>
            <button className="btn" onClick={() => join(g._id)}>Join</button>
          </div>
        ))}
      </div>
    </>
  );
}