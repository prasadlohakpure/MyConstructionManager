// ============================================================================
// MyConstructionManager - Project Dashboard UI (US-8.1 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [DASHBOARD_DATA_API] - Replace with dashboard data endpoint
// - [REFRESH_INTERVAL] - Set auto-refresh interval for real-time data
// ============================================================================

import React, { useState, useEffect } from 'react';

export default function ProjectDashboard() {
  const [dashboardData, setDashboardData] = useState({
    activeSdrs: 0,
    pendingInvoices: 0,
    overduePayments: 0,
    retentionHeld: 0,
    upcomingMilestones: 0,
    recentAttendance: 0,
  });

  const [selectedProject, setSelectedProject] = useState('');

  const [projects, setProjects] = useState([
    { id: 'PROJ-001', name: 'Highway Expansion', status: 'Active', progress: 65 },
    { id: 'PROJ-002', name: 'Bridge Construction', status: 'Active', progress: 45 },
    { id: 'PROJ-003', name: 'Residential Complex', status: 'Planning', progress: 20 },
  ]);

  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  useEffect(() => {
    // TODO: Call GET /api/v1/sdr/dashboard API endpoint
    // const response = await fetch('[API_ENDPOINT]/api/v1/sdr/dashboard');
    // const data = await response.json();
    // setDashboardData(data);

    // PLACEHOLDER - Simulated data
    setDashboardData({
      activeSdrs: 5,
      pendingInvoices: 3,
      overduePayments: 2,
      retentionHeld: 250000,
      upcomingMilestones: 4,
      recentAttendance: 45,
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // TODO: Auto-refresh dashboard data
      console.log('Auto-refreshing dashboard...');
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Project Dashboard</h1>
      <p>US-8.1 - Project Dashboard (GA, Must)</p>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <label>Filter by Project:</label>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          <option value="">All Projects</option>
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#e7f3fe', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#004085' }}>{dashboardData.activeSdrs}</h3>
          <p style={{ margin: 0, color: '#004085' }}>Active SDRs (Last 7 Days)</p>
        </div>
        <div style={{ padding: '1rem', background: '#fff3cd', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#856404' }}>{dashboardData.pendingInvoices}</h3>
          <p style={{ margin: 0, color: '#856404' }}>Pending Invoices</p>
        </div>
        <div style={{ padding: '1rem', background: '#f8d7da', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#721c24' }}>{dashboardData.overduePayments}</h3>
          <p style={{ margin: 0, color: '#721c24' }}>Overdue Payments</p>
        </div>
        <div style={{ padding: '1rem', background: '#d4edda', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#155724' }}>{dashboardData.retentionHeld.toLocaleString()}</h3>
          <p style={{ margin: 0, color: '#155724' }}>Retention Held (₹)</p>
        </div>
        <div style={{ padding: '1rem', background: '#e2e3e5', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#383d41' }}>{dashboardData.upcomingMilestones}</h3>
          <p style={{ margin: 0, color: '#383d41' }}>Upcoming Milestones</p>
        </div>
        <div style={{ padding: '1rem', background: '#d1ecf1', borderRadius: '4px' }}>
          <h3 style={{ margin: 0, color: '#0c5460' }}>{dashboardData.recentAttendance}</h3>
          <p style={{ margin: 0, color: '#0c5460' }}>Recent Attendance</p>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3>Project List</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Project Name</th>
              <th style={{ padding: '8px', textAlign: 'center' }}>Progress</th>
              <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '8px' }}>{p.name}</td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <div style={{ width: '100%', background: '#e9ecef', borderRadius: '4px', height: '20px' }}>
                    <div style={{ width: `${p.progress}%`, background: '#28a745', height: '20px', borderRadius: '4px' }} />
                  </div>
                </td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    color: p.status === 'Active' ? '#155724' : '#721c24',
                    backgroundColor: p.status === 'Active' ? '#d4edda' : '#f8d7da'
                  }}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}