import React, { useEffect, useState } from 'react';
import { FileText, Users, IndianRupee, LogOut } from 'lucide-react';

const Dashboard = ({ API_URL, token, handleLogout }) => {
  const [stats, setStats] = useState({ totalInvoices: 0, totalRevenue: 0, totalBuyers: 0 });

  useEffect(() => {
    fetch(`${API_URL}/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) return handleLogout();
        return res.json();
      })
      .then(data => data && setStats(data))
      .catch(err => console.error('Stats fetch error', err));
  }, [API_URL, token, handleLogout]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1>Business Overview</h1>
        <button className="btn-danger desktop-only" onClick={handleLogout} style={{ display: 'none' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <IndianRupee size={24} color="#1a237e" />
          <span className="stat-value">₹{stats.totalRevenue.toLocaleString()}</span>
          <span className="stat-label">Total Revenue</span>
        </div>
        <div className="stat-card">
          <FileText size={24} color="#1a237e" />
          <span className="stat-value">{stats.totalInvoices}</span>
          <span className="stat-label">Invoices</span>
        </div>
        <div className="stat-card">
          <Users size={24} color="#1a237e" />
          <span className="stat-value">{stats.totalBuyers}</span>
          <span className="stat-label">Total Buyers</span>
        </div>
      </div>

      <div className="card">
        <h3>Quick Actions</h3>
        <p style={{ color: '#636e72', fontSize: '0.9rem' }}>
          Welcome back! Use the bottom navigation to generate new bills, manage your products, or view transaction history.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
