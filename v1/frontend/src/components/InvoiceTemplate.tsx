import React, { forwardRef } from 'react';

const InvoiceTemplate = forwardRef(({ invoice, companyInfo }, ref) => {
  return (
    <div ref={ref} className="invoice-print" style={{ 
      padding: '0', 
      backgroundColor: 'white', 
      minHeight: '100%',
      position: 'relative',
      width: '100%',
      color: 'black'
    }}>
      {!invoice ? (
        <div style={{ padding: '20px' }}>No invoice data loaded</div>
      ) : (
        <>
          {/* CSS for printing and watermark */}
          <style>{`
            @media screen {
              .invoice-print { display: none; }
            }
            @media print {
              @page { size: A4; margin: 0; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .invoice-print { display: block !important; visibility: visible !important; }
            }
            .watermark-img {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              width: 500px;
              opacity: 0.12;
              pointer-events: none;
              z-index: -1;
            }
            table { width: 100%; border-collapse: collapse; }
            .page-header-space { height: 180px; }
            .page-footer-space { height: 100px; }
            .page-header {
              position: fixed;
              top: 0;
              width: 100%;
              background: #ffd600 !important;
              border-bottom: 5px solid #1a237e;
              z-index: 10;
              -webkit-print-color-adjust: exact;
            }
            .page-footer {
              position: fixed;
              bottom: 0;
              width: 100%;
              background: #ffd600 !important;
              border-top: 5px solid #1a237e;
              z-index: 10;
              -webkit-print-color-adjust: exact;
            }
            .content-body { padding: 20px 40px; position: relative; z-index: 1; }
          `}</style>

          {/* Watermark Logo */}
          <img src="/logo.png" className="watermark-img" alt="" />

          {/* Repeating Header */}
          <div className="page-header">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '15px 40px', textAlign: 'center' }}>
              <div className="logo-section" style={{ marginBottom: '10px' }}>
                <img 
                  src="/logo.png" 
                  alt="Logo" 
                  style={{ width: '100px', height: '60px', objectFit: 'contain' }} 
                  onError={(e) => { e.target.style.display = 'none'; }} 
                />
              </div>
              <div className="company-info">
                <h1 style={{ margin: 0, color: '#1a237e', fontSize: '28px', letterSpacing: '1px' }}>{companyInfo.name}</h1>
                <p style={{ margin: '3px 0', fontWeight: 'bold', fontSize: '14px' }}>GSTIN: {companyInfo.gst}</p>
                <p style={{ margin: 0, fontSize: '13px' }}>{companyInfo.address}</p>
                <p style={{ margin: 0, fontSize: '13px' }}>Phone: {companyInfo.phone}</p>
              </div>
            </div>
          </div>

          {/* Repeating Footer */}
          <div className="page-footer">
            <div style={{ padding: '15px 40px', textAlign: 'center' }}>
              <p style={{ fontWeight: 'bold', margin: 0 }}>Thank you for your business!</p>
              <p style={{ margin: 0, fontSize: '10px' }}>This is a computer-generated invoice and does not require a physical signature.</p>
            </div>
          </div>

          {/* Main Table for Pagination Control */}
          <table>
            <thead>
              <tr><td><div className="page-header-space"></div></td></tr>
            </thead>

            <tbody>
              <tr>
                <td>
                  <div className="content-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                      <div>
                        <h3 style={{ color: '#1a237e', marginBottom: '5px', borderBottom: '2px solid #ffd600', display: 'inline-block' }}>BILL TO</h3>
                        <p style={{ fontWeight: 'bold', fontSize: '16px', margin: '5px 0' }}>{invoice.buyer_name || invoice.name}</p>
                        <p style={{ margin: '2px 0' }}>GSTIN: {invoice.buyer_gst || invoice.gst_id || 'N/A'}</p>
                        <p style={{ margin: '2px 0' }}>{invoice.address}</p>
                        <p style={{ margin: '2px 0' }}>Contact: {invoice.contact}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <h2 style={{ color: '#1a237e', margin: 0 }}>TAX INVOICE</h2>
                        <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '5px 0' }}>#{invoice.invoice_id}</p>
                        <p style={{ margin: '2px 0' }}>Date: {new Date(invoice.date).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <table style={{ border: '1px solid #ddd' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#1a237e', color: 'white' }}>
                          <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #1a237e' }}>Description</th>
                          <th style={{ padding: '12px', textAlign: 'center', width: '80px', border: '1px solid #1a237e' }}>Qty</th>
                          <th style={{ padding: '12px', textAlign: 'center', width: '60px', border: '1px solid #1a237e' }}>Unit</th>
                          <th style={{ padding: '12px', textAlign: 'right', width: '120px', border: '1px solid #1a237e' }}>Rate</th>
                          <th style={{ padding: '12px', textAlign: 'right', width: '120px', border: '1px solid #1a237e' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.items && invoice.items.map((item, index) => (
                          <tr key={index}>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{item.description}</td>
                            <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #ddd' }}>{item.quantity}</td>
                            <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #ddd' }}>{item.unit || 'kg'}</td>
                            <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #ddd' }}>₹{parseFloat(item.unit_price).toFixed(2)}</td>
                            <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #ddd' }}>₹{parseFloat(item.amount).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                      <div style={{ width: '50%', fontSize: '11px', color: '#444' }}>
                        <p style={{ fontWeight: 'bold', textDecoration: 'underline' }}>Terms & Conditions:</p>
                        <ol style={{ paddingLeft: '15px', margin: '5px 0' }}>
                          <li>Goods once sold will not be taken back or exchanged.</li>
                          <li>Interest @18% p.a. will be charged if payment is not made within due date.</li>
                          <li>Our responsibility ceases as soon as goods leave our premises.</li>
                          <li>Subject to local jurisdiction.</li>
                        </ol>
                      </div>
                      <div style={{ width: '40%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
                          <span>Subtotal:</span>
                          <span>₹{parseFloat(invoice.subtotal).toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
                          <span>GST ({invoice.tax_rate}%):</span>
                          <span>₹{parseFloat(invoice.tax_amount).toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '2px solid #1a237e', marginTop: '5px', fontWeight: 'bold', fontSize: '18px', color: '#1a237e' }}>
                          <span>GRAND TOTAL:</span>
                          <span>₹{parseFloat(invoice.total_amount).toFixed(2)}</span>
                        </div>
                        
                        <div style={{ marginTop: '40px', textAlign: 'center' }}>
                          <div style={{ height: '40px' }}></div>
                          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12px' }}>Authorized Signatory</p>
                          <p style={{ margin: 0, fontSize: '10px' }}>For {companyInfo.name}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>

            <tfoot>
              <tr><td><div className="page-footer-space"></div></td></tr>
            </tfoot>
          </table>
        </>
      )}
    </div>
  );
});

export default InvoiceTemplate;
