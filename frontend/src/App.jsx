// ============================================================================
// MyConstructionManager - Main UI App (All GA Screens)
// ============================================================================
// This file wires together all UI components.
// PLACEHOLDER: Replace with actual routing, auth, and API integration.
// TODO: Implement routing with React Router for navigation between screens.
// TODO: Add auth wrapper to gate pages by role (Owner/PM/Site Engineer/Accountant).
// TODO: Add API service layer to call backend endpoints.
// ============================================================================

import React, { useState } from 'react';
import GSTInvoiceForm from './GSTInvoiceForm';
import GSTINValidator from './GSTINValidator';
import SDRForm from './SDRForm';
import CrewAttendance from './CrewAttendance';
import MilestoneBilling from './MilestoneBilling';
import UPIPayments from './UpiPayments';
import ProjectDashboard from './ProjectDashboard';
import RoleBasedAccess from './RoleBasedAccess';

export default function ConstructionManagerApp() {
  const [activeScreen, setActiveScreen] = useState('dashboard');

  const screens = {
    dashboard: <ProjectDashboard />,
    gstin: <GSTINValidator />,
    invoice: <GSTInvoiceForm />,
    sdr: <SDRForm />,
    attendance: <CrewAttendance />,
    payments: <UPIPayments />,
    milestones: <MilestoneBilling />,
    roles: <RoleBasedAccess />,
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#f5f7fa' }}>
      <header style={{ background: '#2c3e50', color: 'white', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>🏗️ MyConstructionManager</h1>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          {Object.entries(screens).map(([key, Comp]) => (
            <button
              key={key}
              onClick={() => setActiveScreen(key)}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '4px',
                background: activeScreen === key ? '#3498db' : '#ecf0f1',
                color: activeScreen === key ? 'white' : '#2c3e50',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ padding: '2rem' }}>
        {screens[activeScreen]}
      </main>

      <footer style={{ padding: '1rem', background: '#ecf0f1', color: '#7f8c8d', fontSize: '0.9rem', textAlign: 'center' }}>
        MyConstructionManager SaaS &mdash; Construction Management Dashboard (Indian Market SaaS)
        &nbsp;|&nbsp; GA Version v0.1.0 &nbsp;|&nbsp; Premium features via 0NEX/0NEX-ProjectManager
      </footer>
    </div>
  );
}

export default ConstructionManagerApp;