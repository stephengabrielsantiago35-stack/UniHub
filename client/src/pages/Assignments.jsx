import React, { useEffect, useRef, useState } from "react";
import api from "../api/axios.js";

// Formats a due date in UK style, e.g. "18/12/2026" (day/month/year).
// - "en-GB" forces day-month-year order on every computer, whatever the browser's language.
// - "2-digit" pads day and month with a leading zero, e.g. "05/01/2027".
// - timeZone "UTC" matches how MongoDB stores the date (midnight UTC), so the day
//   never shifts back by one for users in a different time zone.
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });

// The three statuses an assignment can have.
// - value: what is stored in MongoDB (must match the enum in models/Assignment.js)
// - label: the friendly name shown to students on the page
// Every dropdown and badge on this page reads from this one list, so a label
// only ever needs changing here.
const STATUSES = [
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Completed" },
];

// Looks up the friendly label for a stored value, e.g. "done" -> "Completed"
const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label || value;

// How many days ahead count as "upcoming" in the Upcoming deadlines section
const UPCOMING_DAYS = 7;

// Returns how many whole days until a due date: 0 = today, 1 = tomorrow,
// negative = already overdue. Both dates are compared as midnight UTC (the same
// way MongoDB stores dueDate), so the time of day doesn't affect the result.
const daysUntil = (date) => {
  const now = new Date();
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueUTC = new Date(date).getTime();
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((dueUTC - todayUTC) / msPerDay);
};

// Turns a number of days into friendly text, e.g. "Due today", "Due in 3 days"
const dueLabel = (days) => {
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
};

// Assignments due within this many days get an orange "due soon" warning
const SOON_DAYS = 3;

// Decides whether an assignment needs a deadline warning, and what it looks like.
// Returns { text, className } for a badge, or null for no warning.
//   - Completed           -> no warning (it's finished)
//   - Past its due date   -> red "Overdue by N days"
//   - Due within SOON_DAYS-> orange "Due today" / "Due tomorrow" / "Due in N days"
//   - Anything later      -> no warning
const deadlineWarning = (a) => {
  if (a.status === "done") return null;
  const days = daysUntil(a.dueDate);
  if (days < 0) {
    const late = -days; // turn e.g. -4 into 4
    return { text: `Overdue by ${late} ${late === 1 ? "day" : "days"}`, className: "badge badge-red" };
  }
  if (days <= SOON_DAYS) {
    return { text: dueLabel(days), className: "badge badge-orange" };
  }
  return null;
};

// A small component that shows the deadline warning badge for one assignment,
// or nothing at all if it doesn't need one. Used like: <DeadlineBadge assignment={a} />
const DeadlineBadge = ({ assignment }) => {
  const warning = deadlineWarning(assignment);
  if (!warning) return null; // returning null in React means "render nothing"
  return <span className={warning.className}>{warning.text}</span>;
};

// The choices in the due-date filter dropdown.
// Labels are kept short so they fit inside the compact (180px) dropdown.
const DATE_FILTERS = [
  { value: "all", label: "All dates" },
  { value: "overdue", label: "Overdue" },
  { value: "week", label: "Next 7 days" },
  { value: "month", label: "Next 30 days" },
  { value: "later", label: "30+ days away" },
];

// Checks whether one assignment fits the chosen due-date filter
const matchesDateFilter = (a, filter) => {
  const days = daysUntil(a.dueDate);
  switch (filter) {
    case "overdue":
      // Same rule as the red badge: past its date AND not completed
      return days < 0 && a.status !== "done";
    case "week":
      return days >= 0 && days <= 7;
    case "month":
      return days >= 0 && days <= 30;
    case "later":
      return days > 30;
    default:
      return true; // "all": no date filtering
  }
};

// A blank form, used when the page loads and to clear the form after saving or cancelling
const emptyForm = { title: "", module: "", dueDate: "", notes: "", status: "todo" };

export default function Assignments() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  // Module filter: "all" or one module name, e.g. "CS230 Web Dev"
  const [moduleFilter, setModuleFilter] = useState("all");
  // Due-date filter: one of the values in DATE_FILTERS (top of file)
  const [dateFilter, setDateFilter] = useState("all");
  const [error, setError] = useState("");
  // Error message for actions on the list (e.g. a failed delete), shown above the cards
  const [listError, setListError] = useState("");
  // Which assignment is being edited: null = the form is adding a new one,
  // an id = the form is editing that assignment
  const [editingId, setEditingId] = useState(null);
  // A reference to the Add/Edit form's card on the page, used to scroll to it
  const formRef = useRef(null);

  const load = () => api.get("/assignments").then((r) => setItems(r.data));
  React.useEffect(() => { load(); }, []);

  // The module dropdown's choices: every module name the student has used, once each,
  // in A-Z order. new Set(...) removes duplicates; .filter(Boolean) drops empty modules.
  const modules = [...new Set(items.map((a) => a.module).filter(Boolean))].sort();

  // True when any filter or the search box is in use (shows the "Clear filters" button)
  const filtersActive =
    q !== "" || statusFilter !== "all" || moduleFilter !== "all" || dateFilter !== "all";

  // Puts every filter and the search box back to their defaults
  const clearFilters = () => {
    setQ("");
    setStatusFilter("all");
    setModuleFilter("all");
    setDateFilter("all");
  };

  // An assignment is shown only if it passes ALL four checks
  const filtered = items.filter((a) => {
    const matchQ = (a.title + a.module).toLowerCase().includes(q.toLowerCase());
    const matchS = statusFilter === "all" || a.status === statusFilter;
    const matchM = moduleFilter === "all" || a.module === moduleFilter;
    const matchD = matchesDateFilter(a, dateFilter);
    return matchQ && matchS && matchM && matchD;
  });

  // Order the main list by due date, with finished work moved to the bottom:
  //   1. Unfinished assignments (To do / In progress), earliest due date first
  //   2. Done assignments, earliest due date first
  // [...filtered] makes a copy, because .sort() changes the array it's called on.
  const sorted = [...filtered].sort((x, y) => {
    const xDone = x.status === "done";
    const yDone = y.status === "done";
    // If one is done and the other isn't, the unfinished one goes first
    if (xDone !== yDone) return xDone ? 1 : -1;
    // Otherwise, earlier due date goes first
    return new Date(x.dueDate) - new Date(y.dueDate);
  });

  // Upcoming deadlines: assignments that are not done and are due between today
  // and UPCOMING_DAYS from now. Built from all assignments (not the filtered list),
  // so searching or filtering below doesn't hide them. Overdue ones are left out here.
  const upcoming = items
    .filter((a) => a.status !== "done")
    .filter((a) => {
      const days = daysUntil(a.dueDate);
      return days >= 0 && days <= UPCOMING_DAYS;
    })
    // Soonest first
    .sort((x, y) => new Date(x.dueDate) - new Date(y.dueDate));

  // Runs when the form is submitted: adds a new assignment, or saves changes to
  // the one being edited (the same form and checks are used for both)
  const save = async (e) => {
    e.preventDefault();
    setError("");

    // Check required fields before sending anything to the server
    if (!form.title.trim()) return setError("Please enter a title.");
    if (!form.dueDate) return setError("Please choose a due date.");

    try {
      if (editingId) {
        // Editing: PUT sends the changes for this assignment's id
        await api.put(`/assignments/${editingId}`, form);
      } else {
        // Adding: POST creates a new assignment
        await api.post("/assignments", form);
      }
      // Success: clear the form, leave edit mode and reload the list
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      // Show the server's message if it sent one, otherwise a generic one
      setError(err.response?.data?.message || "Could not save the assignment. Please try again.");
    }
  };

  // Runs when "Edit" is clicked on a card: copies that assignment into the form
  const startEdit = (a) => {
    setForm({
      title: a.title,
      module: a.module,
      // The date box needs "YYYY-MM-DD"; the server sends "YYYY-MM-DDT00:00:00.000Z",
      // so keep only the first 10 characters
      dueDate: a.dueDate.slice(0, 10),
      notes: a.notes,
      status: a.status,
    });
    setEditingId(a._id);
    setError("");
    // Scroll to the form so the student can see what they are now editing.
    // (Not the top of the page: Upcoming deadlines sits above the form.)
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Runs when "Cancel" is clicked: leaves edit mode without saving anything
  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  // Runs when the status dropdown on a card is changed: saves only the new status
  const updateStatus = async (id, status) => {
    setListError("");
    try {
      await api.put(`/assignments/${id}`, { status });
      load();
    } catch (err) {
      // Show the error above the list, then reload so the dropdown goes back
      // to the status that is actually saved
      setListError(err.response?.data?.message || "Could not update the status. Please try again.");
      load();
    }
  };

  // Runs when "Delete" is clicked on a card
  const remove = async (a) => {
    // Ask first: window.confirm shows the browser's OK/Cancel pop-up and
    // returns false if the student clicks Cancel, so nothing is deleted
    if (!window.confirm(`Delete "${a.title}"? This can't be undone.`)) return;

    setListError("");
    try {
      await api.delete(`/assignments/${a._id}`);
      // If the deleted assignment was open in the form, clear the form too
      if (editingId === a._id) cancelEdit();
      load();
    } catch (err) {
      setListError(err.response?.data?.message || "Could not delete the assignment. Please try again.");
    }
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

      {/* Upcoming deadlines: a short list of what's due in the next UPCOMING_DAYS days.
          Placed at the very top of the page so it's the first thing a student sees. */}
      <div className="card card-spacing">
        <h3>Upcoming deadlines</h3>
        <p className="muted">Due in the next {UPCOMING_DAYS} days</p>
        {upcoming.length === 0 ? (
          // Shown when nothing is due soon
          <p className="muted2">Nothing due in the next {UPCOMING_DAYS} days.</p>
        ) : (
          upcoming.map((a) => (
            <div key={a._id} className="item mb-6">
              <div className="flex-between">
                <div>
                  <strong>{a.title}</strong>
                  {/* Same optional-module pattern as the main cards */}
                  <p className="muted">
                    {a.module && `${a.module} · `}{formatDate(a.dueDate)}
                  </p>
                </div>
                {/* e.g. "Due today", "Due tomorrow", "Due in 4 days".
                    Due within SOON_DAYS -> orange badge; otherwise plain grey text. */}
                <span className={deadlineWarning(a)?.className || "muted"}>
                  {dueLabel(daysUntil(a.dueDate))}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ref={formRef} lets startEdit() scroll straight to this form */}
      <div className="card" ref={formRef}>
        {/* The heading changes depending on whether we're adding or editing */}
        <h3>{editingId ? "Edit assignment" : "Add assignment"}</h3>
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={save} className="row">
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
          <textarea
            className="input"
            placeholder="Notes / description (optional)"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <select
            className="input input-compact"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {/* One <option> per status, built from the STATUSES list */}
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {/* Submit button: "Add" for a new assignment, "Save changes" when editing */}
          <button className="btn">{editingId ? "Save changes" : "Add"}</button>
          {/* Cancel only appears in edit mode. type="button" stops it submitting the form */}
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
              Cancel
            </button>
          )}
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
            {/* Same STATUSES list, after the extra "All statuses" choice */}
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {/* Module filter: options are built from the student's own module names */}
          <select
            className="input input-compact"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          >
            <option value="all">All modules</option>
            {modules.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          {/* Due-date filter: options come from DATE_FILTERS at the top of the file */}
          <select
            className="input input-compact"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            {DATE_FILTERS.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
          {/* Only shown while a filter or search is in use */}
          {filtersActive && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        {/* Tells the student how many assignments match, e.g. "Showing 3 of 12" */}
        {filtersActive && (
          <p className="muted">Showing {filtered.length} of {items.length} assignments</p>
        )}
      </div>

      {/* Shows if deleting an assignment or changing its status fails */}
      {listError && <p className="error-text">{listError}</p>}

      {/* The main list is a single column (no "grid" class), so the due-date order
          reads straight down the page instead of zig-zagging across two columns */}
      <div>
        {sorted.length === 0 ? (
          <div className="empty">
            <div className="icon">📝</div>
            <p>No assignments found.</p>
          </div>
        ) : (
          // Show the sorted list (due date order, done at the bottom)
          sorted.map((a) => (
            <div key={a._id} className="item mb-6">
              <div className="flex-between">
                <div>
                  <h3>{a.title}</h3>
                  {/* Module is optional: only show it (and the "·" separator) when it has a value */}
                  <p className="muted">
                    {a.module && `${a.module} · `}due {formatDate(a.dueDate)}
                  </p>
                  {/* Red "Overdue by N days" or orange "Due soon" warning (nothing if not needed) */}
                  <DeadlineBadge assignment={a} />
                  <p>{a.notes}</p>
                </div>
                <div className="flex-gap-xs">
                  {/* Badge shows the friendly label, e.g. "Completed" instead of "done".
                      The space is swapped for a non-breaking space ( ) so two-word
                      labels like "To Do" stay on one line inside the small badge. */}
                  <span className={statusBadge(a.status)}>
                    {statusLabel(a.status).replace(" ", " ")}
                  </span>
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className="input input-compact"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Edit and Delete sit on their own row at the bottom of the card,
                  so the top row doesn't get too wide and overflow the card */}
              <div className="flex-gap-xs mt-12">
                {/* One-click completion. Reuses updateStatus(), the same function the
                    status dropdown uses, so it saves the same way and shows the same errors.
                    - Not finished yet -> "Mark complete" sets the status to "done"
                    - Already finished -> "Reopen" sets it back to "todo" (undo) */}
                {a.status !== "done" ? (
                  <button className="btn btn-sm" onClick={() => updateStatus(a._id, "done")}>
                    ✓ Mark complete
                  </button>
                ) : (
                  <button className="btn btn-sm btn-ghost" onClick={() => updateStatus(a._id, "todo")}>
                    Reopen
                  </button>
                )}
                {/* Loads this assignment into the form at the top for editing */}
                <button className="btn btn-sm btn-ghost" onClick={() => startEdit(a)}>
                  Edit
                </button>
                {/* Passes the whole assignment so the confirm pop-up can show its title */}
                <button className="btn btn-sm btn-danger" onClick={() => remove(a)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}