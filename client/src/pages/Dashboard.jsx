import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
export default function Dashboard() {
  const [data, setData] = useState({ groups: [], events: [], assignments: [] });
  useEffect(() => {
    Promise.all([api.get("/groups"), api.get("/events"), api.get("/assignments")])
      .then(([g, e, a]) => setData({ groups: g.data, events: e.data, assignments: a.data }))
      .catch(() => {});
  }, []);
  return (
    <>
      <h1>Dashboard</h1>
      <p className="subtitle">Welcome back — here's your academic overview.</p>
      <div className="stats-grid">
        <div className="stat-card"><div className="label">Study Groups</div><div className="value">{data.groups.length}</div></div>
        <div className="stat-card"><div className="label">Events</div><div className="value">{data.events.length}</div></div>
        <div className="stat-card"><div className="label">Assignments</div><div className="value">{data.assignments.length}</div></div>
        <div className="stat-card"><div className="label">Pending</div><div className="value">{data.assignments.filter(a=>a.status!=="done").length}</div></div>
      </div>
      <div className="card">
        <h3>Upcoming Deadlines</h3>
        {data.assignments.length === 0 ? <p className="muted2">No assignments yet.</p> :
          data.assignments.slice(0, 5).map((a) => (
            <div key={a._id} className="item" style={{ marginBottom: 8 }}>
              <strong>{a.title}</strong> <span className="muted2">({a.module})</span>
              <div className="muted2">Due: {new Date(a.dueDate).toLocaleDateString()} — {a.status}</div>
            </div>
          ))}
      </div>
    </>
  );
}