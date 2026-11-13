import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
export default function Assignments() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", module: "", dueDate: "", notes: "", status: "todo" });
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const load = () => api.get("/assignments").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const filtered = items.filter((a) => {
    const matchQ = (a.title + a.module).toLowerCase().includes(q.toLowerCase());
    const matchS = statusFilter === "all" || a.status === statusFilter;
    return matchQ && matchS;
  });
  const create = async (e) => { e.preventDefault(); await api.post("/assignments", form); setForm({ title: "", module: "", dueDate: "", notes: "", status: "todo" }); load(); };
  const updateStatus = async (id, status) => { await api.put(`/assignments/${id}`, { status }); load(); };
  const remove = async (id) => { await api.delete(`/assignments/${id}`); load(); };
  return (
    <>
      <h1>Assignment Tracker</h1>
      <p className="subtitle">Track deadlines and progress.</p>
      <div className="card">
        <h3>Add assignment</h3>
        <form onSubmit={create} className="row">
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Module" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} />
          <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
          </select>
          <button className="btn">Add</button>
        </form>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row">
          <input className="input" placeholder="Search assignments..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ maxWidth: 180 }}>
            <option value="all">All statuses</option><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
          </select>
        </div>
      </div>
      <div className="grid">
        {filtered.map((a) => (
          <div className="item" key={a._id}>
            <h3>{a.title}</h3>
            <p className="muted2">{a.module} — due {new Date(a.dueDate).toLocaleDateString()}</p>
            <p>{a.notes}</p>
            <select value={a.status} onChange={(e) => updateStatus(a._id, e.target.value)} className="input">
              <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
            </select>
            <button className="btn" style={{ background: "#ff3b30" }} onClick={() => remove(a._id)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}