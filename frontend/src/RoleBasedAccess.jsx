import React, { useState } from "react";

export default function RoleBasedAccess() {
  const [users, setUsers] = useState([
    { id: 1, name: "Rajesh Kumar", role: "Owner", projects: ["PROJ-001", "PROJ-002"], email: "rajesh@example.com" },
    { id: 2, name: "Sita Sharma", role: "Project Manager", projectId: "PROJ-001", email: "sita@example.com" },
    { id: 3, name: "Amit Singh", role: "Site Engineer", projectId: "PROJ-001", email: "amit@example.com" },
    { id: 4, name: "Priya Gupta", role: "Accountant", subcontractor: "ABC Constructions", email: "priya@example.com" },
  ]);

  const [editingUserId, setEditingUserId] = useState(null);
  const [editData, setEditData] = useState({});

  const roles = ["Owner", "Project Manager", "Site Engineer", "Accountant"];

  const updateUserRole = (userId, role) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
  };

  const roleBadgeClass = (role) => {
    if (role === "Owner") return "mcm-badge--enterprise";
    if (role === "Project Manager") return "mcm-badge--info";
    if (role === "Site Engineer") return "mcm-badge--warning";
    return "mcm-badge--success";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            Role-Based Access Control
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-8.2 — Role-Based Access (GA, Must)
          </p>
        </div>
        <button type="button" className="mcm-btn mcm-btn-primary mcm-btn-sm">
          + Add User
        </button>
      </div>

      <div className="mcm-kpi-grid">
        <div className="mcm-card mcm-kpi-card">
          <div className="mcm-kpi-label">Total Users</div>
          <div className="mcm-kpi-value">{users.length}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>Active workspace members</div>
        </div>
        <div className="mcm-card mcm-kpi-card mcm-kpi-card--info">
          <div className="mcm-kpi-label">Owners</div>
          <div className="mcm-kpi-value">{users.filter((u) => u.role === "Owner").length}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>Full admin privileges</div>
        </div>
        <div className="mcm-card mcm-kpi-card mcm-kpi-card--amber">
          <div className="mcm-kpi-label">Site Engineers</div>
          <div className="mcm-kpi-value">{users.filter((u) => u.role === "Site Engineer").length}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>Field SDR &amp; attendance</div>
        </div>
      </div>

      <div className="mcm-table-wrap">
        <table className="mcm-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Projects</th>
              <th>Email</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{user.name}</div>
                  <span className={`mcm-badge ${roleBadgeClass(user.role)}`} style={{ marginTop: 4 }}>
                    {user.role}
                  </span>
                </td>
                <td style={{ minWidth: 180 }}>
                  <select
                    className="mcm-select"
                    value={user.role}
                    onChange={(e) => updateUserRole(user.id, e.target.value)}
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="mcm-mono" style={{ fontSize: "0.82rem" }}>
                  {user.projects ? user.projects.join(", ") : user.projectId || "—"}
                </td>
                <td style={{ fontSize: "0.88rem", color: "var(--mcm-text-secondary)" }}>
                  {user.email}
                </td>
                <td style={{ textAlign: "center" }}>
                  <button
                    type="button"
                    className="mcm-btn mcm-btn-navy mcm-btn-sm"
                    onClick={() => {
                      setEditingUserId(user.id);
                      setEditData({ ...user });
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingUserId !== null && (
        <div className="mcm-card space-y-4">
          <h3 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1.05rem", margin: 0 }}>
            Edit User: {editData.name}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="edit-name">Name</label>
              <input
                id="edit-name"
                type="text"
                className="mcm-input"
                value={editData.name || ""}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              />
            </div>
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="edit-role">Role</label>
              <select
                id="edit-role"
                className="mcm-select"
                value={editData.role}
                onChange={(e) => setEditData({ ...editData, role: e.target.value })}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="edit-projects">Projects</label>
              <select
                id="edit-projects"
                className="mcm-select"
                multiple
                value={editData.projects || []}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    projects: Array.from(e.target.selectedOptions, (opt) => opt.value),
                  })
                }
                style={{ minHeight: 88 }}
              >
                {["PROJ-001", "PROJ-002", "PROJ-003"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="edit-email">Email</label>
              <input
                id="edit-email"
                type="email"
                className="mcm-input"
                value={editData.email || ""}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              className="mcm-btn mcm-btn-primary flex-1"
              onClick={() => {
                setUsers((prev) =>
                  prev.map((u) => (u.id === editingUserId ? { ...u, ...editData } : u))
                );
                setEditingUserId(null);
              }}
            >
              Save Changes
            </button>
            <button
              type="button"
              className="mcm-btn mcm-btn-secondary flex-1"
              onClick={() => setEditingUserId(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
