import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Dashboard() {
  const [data, setData] = useState({ groups: [], events: [], assignments: [] });

  useEffect(() => {
    Promise.all([
      api.get("/groups"),
      api.get("/events"),
      api.get("/assignments"),
    ])
      .then(([g, e, a]) =>
        setData({ groups: g.data, events: e.data, assignments: a.data })
      )
      .catch(() => {});
  }, []);

  const pending = data.assignments.filter((a) => a.status !== "done").length;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="subtitle">Your academic overview at a glance.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Study Groups</div>
          <div className="value">{data.groups.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Events</div>
          <div className="value">{data.events.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Assignments</div>
          <div className="value">{data.assignments.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Pending</div>
          <div className="value">{pending}</div>
        </div>
      </div>

      <div className="card">
        <h3>Upcoming Deadlines</h3>
        {data.assignments.length === 0 ? (
          <div className="empty">
            <div className="icon">📭</div>
            <p>No assignments tracked yet.</p>
          </div>
        ) : (
          data.assignments.slice(0, 5).map((a) => (
            <div key={a._id} className="item mb-6">
              <div className="flex-between">
                <div>
                  <strong>{a.title}</strong>
                  <p className="muted">{a.module}</p>
                </div>
                <span className="badge badge-orange">{a.status}</span>
              </div>
              <p className="muted2">
                Due {new Date(a.dueDate).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </>
  );
}