// ============================================================================
// MyConstructionManager - Role-Based Access Control UI (US-8.2 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [USER_MANAGEMENT_API] - Replace with user management endpoints
// - [ROLE_PERMISSIONS_API] - Replace with role permissions endpoint
// ============================================================================

import React, { useState } from 'react';

export default function RoleBasedAccess() {
  const [users, setUsers] = useState([
    { id: 1, name: 'Rajesh Kumar', role: 'Owner', projects: ['PROJ-001', 'PROJ-002'], email: 'rajeshl@example.com' },
    { id: 2, name: 'Sita Sharma', role: 'Project Manager', projectId: 'PROJ-001', email: 'sita@example.com' },
    { id: 3, name: 'Amit Singh', role: 'Site Engineer', projectId: 'PROJ-001', email: 'amit@example.com' },
    { id: 4, name: 'Priya Gupta', role: 'Accountant', subcontractor: 'ABC Constructions', email: 'priya@example.com' },
  ]);

  const [editingUser, setEditingUser] = useState(null);
  const [editData, setEditData] = useState({});

  const roles = ['Owner', 'Project Manager', 'Site Engineer', 'Accountant'];

  const updateUserRole = (userId, role) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role } : u));
  };

  const addProjectToUser = (userId, projectId) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        const projects = u.projects || [];
        if (!projects.includes(projectId)) {
          return { ...u, projects: [...projects, projectId] };
        }
      }
      return u;
    }));
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Role-Based Access Control</h1>
      <p>US-8.2 - Role-Based Access (GA, Must)</p>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#e7f3fe', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#004085' }}>{users.length}</h3>
          <p style={{ margin: 0, color: '#004085' }}>Total Users</p>
        </div>
        <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#383d41' }}>{users.filter(u => u.role === 'Owner').length}</h3>
          <p style={{ margin: 0, color: '#383d41' }}>Owners</p>
        </div>
        <div style={{ padding: '1rem', background: '#d4edda', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#155724' }}>{users.filter(u => u.role === 'Site Engineer').length}</h3>
          <p style={{ margin: 0, color: '#155724' }}>Site Engineers</p>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '8px', textAlign: 'left' }}>User</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Role</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Projects</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Email</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '8px' }}>{user.name}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <select
                  value={user.role}
                  onChange={(e) => updateUserRole(user.id, e.target.value)}
                  style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  {roles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {user.projects ? user.projects.join(', ') : user.projectId || '-'}
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{user.email}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(user.id);
                    setEditData({ ...user });
                  }}
                  style={{ padding: '6px 12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editingUser && (
        <div style={{ padding: '1rem', border: '1px solid #dee2e6', borderRadius: '4px', marginTop: '1rem' }}>
          <h3>Edit User: {editingUser.name}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Name</label>
              <input
                type="text"
                value={editData.name || ''}
                onChange={(e) => setEditData({...editData, name: e.target.value})}
              />
            </div>
            <div>
              <label>Role</label>
              <select
                value={editData.role}
                onChange={(e) => setEditData({...editData, role: e.target.value})}
              >
                {roles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label>Projects</label>
              <select
                multiple
                value={editData.projects || []}
                onChange={(e) => setEditData({...editData, projects: Array.from(e.target.selectedOptions, opt => opt.value)})}
              >
                {['PROJ-001', 'PROJ-002', 'PROJ-003'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => {
                  setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...editData } : u));
                  setEditingUser(null);
                }}
                style={{ padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                style={{ padding: '8px 16px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}