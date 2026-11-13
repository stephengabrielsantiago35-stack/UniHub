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
      <div className="grid">
        <div className="card"><h3>Study Groups</h3><p>{data.groups.length} groups</p></div>
        <div className="card"><h3>Events</h3><p>{data.events.length} upcoming</p></div>
        <div className="card"><h3>Assignments</h3><p>{data.assignments.length} tracked</p></div>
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