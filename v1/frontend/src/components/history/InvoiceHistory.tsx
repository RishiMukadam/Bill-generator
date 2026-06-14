import React, { useState } from 'react';
import { Search, Printer, Trash2 } from 'lucide-react';

const InvoiceHistory = ({ invoices, fetchInvoices, handleRePrint, API_URL, token }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInvoices = invoices.filter(inv => 
    inv.invoice_id.includes(searchQuery) || 
    inv.buyer_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (invoiceId) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await fetch(`${API_URL}/invoices/${invoiceId}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchInvoices();
    } catch (err) {
      alert('Error deleting invoice');
    }
  };

  return (
    <div>
      <h1>Transaction History</h1>
      <div className="search-bar" style={{ maxWidth: 'none' }}>
        <input 
          type="text" 
          placeholder="Search Invoice ID or Buyer..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="card" style={{ padding: '0' }}>
        {filteredInvoices.map(inv => (
          <div key={inv.invoice_id} className="history-card">
            <div className="history-info">
              <h4>{inv.buyer_name}</h4>
              <p>#{inv.invoice_id} • {new Date(inv.date).toLocaleDateString()}</p>
            </div>
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="history-amount">₹{parseFloat(inv.total_amount).toFixed(2)}</div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Printer size={20} color="#1a237e" cursor="pointer" onClick={() => handleRePrint(inv.invoice_id)} />
                <Trash2 size={20} color="#ff7675" cursor="pointer" onClick={() => handleDelete(inv.invoice_id)} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InvoiceHistory;
