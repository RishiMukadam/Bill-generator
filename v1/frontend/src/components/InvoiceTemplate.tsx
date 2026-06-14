import React, { forwardRef } from 'react';

const InvoiceTemplate = forwardRef(({ invoice, companyInfo }, ref) => {
  if (!invoice) return null;

  return (
    <div ref={ref} className="invoice-print" style={{ padding: '20px', minHeight: '1000px', display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
      {/* Yellow Header */}
      <div className="print-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffd600', padding: '20px 30px', borderBottom: '5px solid #1a237e' }}>
        <div className="logo-section" style={{ width: '150px', display: 'flex', justifyContent: 'flex-start' }}>
          <img 
            src="/logo.png" 
            alt="Logo" 
            style={{ width: '120px', height: '80px', objectFit: 'contain' }} 
            onError={(e) => { e.target.style.display = 'none'; }} 
          />
        </div>
        <div className="company-info" style={{ textAlign: 'right' }}>
          <h1 style={{ margin: 0, color: '#1a237e', fontSize: '28px' }}>{companyInfo.name}</h1>
          <p style={{ margin: '5px 0', fontWeight: 'bold' }}>GSTIN: {companyInfo.gst}</p>
          <p style={{ margin: 0 }}>{companyInfo.address}</p>
          <p style={{ margin: 0 }}>Phone: {companyInfo.phone}</p>
        </div>
      </div>

      <div style={{ padding: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
          <div>
            <h3 style={{ color: '#1a237e', marginBottom: '10px', borderBottom: '2px solid #ffd600', display: 'inline-block' }}>BILL TO</h3>
            <p style={{ fontWeight: 'bold', fontSize: '16px' }}>{invoice.buyer_name || invoice.name}</p>
            <p>GSTIN: {invoice.buyer_gst || invoice.gst_id || 'N/A'}</p>
            <p>{invoice.address}</p>
            <p>Contact: {invoice.contact}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ color: '#1a237e', margin: 0 }}>INVOICE</h2>
            <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '5px 0' }}>#{invoice.invoice_id}</p>
            <p>Date: {new Date(invoice.date).toLocaleDateString()}</p>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#1a237e', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
              <th style={{ padding: '12px', textAlign: 'center', width: '100px' }}>Qty</th>
              <th style={{ padding: '12px', textAlign: 'right', width: '150px' }}>Rate</th>
              <th style={{ padding: '12px', textAlign: 'right', width: '150px' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items && invoice.items.map((item, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '12px' }}>{item.description}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{item.quantity}</td>
                <td style={{ padding: '12px', textAlign: 'right' }}>₹{parseFloat(item.unit_price).toFixed(2)}</td>
                <td style={{ padding: '12px', textAlign: 'right' }}>₹{parseFloat(item.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px' }}>
          <div style={{ width: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span>Subtotal:</span>
              <span>₹{parseFloat(invoice.subtotal).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span>GST ({invoice.tax_rate}%):</span>
              <span>₹{parseFloat(invoice.tax_amount).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderTop: '2px solid #1a237e', marginTop: '10px', fontWeight: 'bold', fontSize: '20px' }}>
              <span>GRAND TOTAL:</span>
              <span>₹{parseFloat(invoice.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '100px', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '10px', color: '#666' }}>
            <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>Terms & Conditions:</p>
            <ol style={{ paddingLeft: '15px' }}>
              <li>Goods once sold will not be taken back.</li>
              <li>Subject to local jurisdiction.</li>
            </ol>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '200px', borderBottom: '1px solid black', marginBottom: '5px' }}></div>
            <p style={{ fontWeight: 'bold' }}>Authorized Signatory</p>
            <p>For {companyInfo.name}</p>
          </div>
        </div>
      </div>

      {/* Yellow Footer */}
      <div className="print-footer" style={{ marginTop: 'auto', backgroundColor: '#ffd600', padding: '20px', textAlign: 'center', borderTop: '5px solid #1a237e' }}>
        <p style={{ fontWeight: 'bold', margin: 0 }}>Thank you for your business!</p>
        <p style={{ margin: 0, fontSize: '10px' }}>Generated by Kirti Traders Bill System</p>
      </div>
    </div>
  );
});

export default InvoiceTemplate;
