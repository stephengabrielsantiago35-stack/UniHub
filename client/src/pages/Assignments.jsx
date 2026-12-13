import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Assignments() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", module: "", dueDate: "", notes: "", status: "todo" });
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = () => api.get("/assignments").then((r) => setItems(r.data));
  React.useEffect(() => { load(); }, []);

  const filtered = items.filter((a) => {
    const matchQ = (a.title + a.module).toLowerCase().includes(q.toLowerCase());
    const matchS = statusFilter === "all" || a.status === statusFilter;
    return matchQ && matchS;
  });

  const create = async (e) => {
    e.preventDefault();
    await api.post("/assignments", form);
    setForm({ title: "", module: "", dueDate: "", notes: "", status: "todo" });
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/assignments/${id}`, { status });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/assignments/${id}`);
    load();
  };

  const statusBadge = (status) => {
    const map = {
      todo: "badge badge-blue",
      "in-progress": "badge badge-orange",
      done: "badge badge-green",
    };
    return map[status] || "badge";
  };

  return (
    <>
      <div className="page-header">
        <h1>Assignments</h1>
        <p className="subtitle">Track deadlines and progress.</p>
      </div>

      <div className="card">
        <h3>Add assignment</h3>
        <form onSubmit={create} className="row">
          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="input"
            placeholder="Module"
            value={form.module}
            onChange={(e) => setForm({ ...form, module: e.target.value })}
          />
          <input
            className="input"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <select
            className="input input-compact"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <button className="btn">Add</button>
        </form>
      </div>

      <div className="card card-spacing">
        <div className="row">
          <input
            className="input"
            placeholder="Search assignments…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="input input-compact"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      <div className="grid">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="icon">📝</div>
            <p>No assignments found.</p>
          </div>
        ) : (
          filtered.map((a) => (
            <div key={a._id} className="item mb-6">
              <div className="flex-between">
                <div>
                  <h3>{a.title}</h3>
                  <p className="muted">{a.module} · due {new Date(a.dueDate).toLocaleDateString()}</p>
                  <p>{a.notes}</p>
                </div>
                <div className="flex-gap-xs">
                  <span className={statusBadge(a.status)}>{a.status}</span>
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className="input input-compact"
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(a._id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}