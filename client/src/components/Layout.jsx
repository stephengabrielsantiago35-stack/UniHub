import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
export default function Layout() {
  const { user, logout } = React.useContext(AuthContext);
  const nav = useNavigate();
  const link = (to, label) => (
    <NavLink to={to} className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>{label}</NavLink>
  );
  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>UniHub</h2>
        <p className="muted">{user?.name}</p>
        {link("/", "Dashboard")}
        {link("/groups", "Study Groups")}
        {link("/events", "Events")}
        {link("/assignments", "Assignments")}
        {link("/board", "Discussion Board")}
        {link("/resources", "Resources")}
        <button className="logout" onClick={() => { logout(); nav("/login"); }}>Logout</button>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}