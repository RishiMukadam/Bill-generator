import React, { useState, useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { FilePlus, History, LayoutDashboard, Package, Plus, Trash2, Download, LogOut } from 'lucide-react';
import InvoiceTemplate from './components/InvoiceTemplate';
import Dashboard from './components/dashboard/Dashboard';
import BottomNav from './components/layout/BottomNav';
import ProductCatalog from './components/products/ProductCatalog';
import InvoiceHistory from './components/history/InvoiceHistory';
import Login from './components/auth/Login';
import './App.css';

const COMPANY_INFO = {
  name: 'KIRTI TRADERS',
  gst: '27AMPPM5139B1ZZ',
  address: 'Sudam sadan, Kongaon 421311',
  phone: '9270800135'
};

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState('dashboard');
  const [buyers, setBuyers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // New Invoice State
  const [selectedBuyer, setSelectedBuyer] = useState({ name: '', gst_id: '', contact: '', address: '' });
  const [items, setItems] = useState([{ description: '', quantity: 1, unit_price: 0, amount: 0 }]);
  const [taxRate, setTaxRate] = useState(18);
  const [invoiceToPrint, setInvoiceToPrint] = useState(null);

  const componentRef = useRef();
  const handlePrint = useReactToPrint({ contentRef: componentRef });

  useEffect(() => {
    if (token) {
      fetchBuyers();
      fetchInvoices();
      fetchProducts();
    }
  }, [token]);

  const authHeader = () => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const fetchBuyers = async () => {
    try {
      const res = await fetch(`${API_URL}/buyers`, { headers: authHeader() });
      if (res.status === 401 || res.status === 403) return handleLogout();
      const data = await res.json();
      setBuyers(data);
    } catch (e) {}
  };

  const fetchInvoices = async () => {
    try {
      const res = await fetch(`${API_URL}/invoices`, { headers: authHeader() });
      if (res.status === 401 || res.status === 403) return handleLogout();
      const data = await res.json();
      setInvoices(data);
    } catch (e) {}
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`, { headers: authHeader() });
      if (res.status === 401 || res.status === 403) return handleLogout();
      const data = await res.json();
      setProducts(data);
    } catch (e) {}
  };

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, unit_price: 0, amount: 0 }]);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === 'description') {
      const prod = products.find(p => p.name === value);
      if (prod) newItems[index].unit_price = prod.default_price;
    }
    if (field === 'quantity' || field === 'unit_price' || field === 'description') {
      newItems[index].amount = (newItems[index].quantity || 0) * (newItems[index].unit_price || 0);
    }
    setItems(newItems);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const calculateSubtotal = () => items.reduce((sum, item) => sum + item.amount, 0);
  const calculateTax = () => (calculateSubtotal() * taxRate) / 100;
  const calculateTotal = () => calculateSubtotal() + calculateTax();

  const handleSubmitInvoice = async () => {
    if (!selectedBuyer.name) return alert('Buyer name is mandatory');
    setLoading(true);
    try {
      const bRes = await fetch(`${API_URL}/buyers`, {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify(selectedBuyer)
      });
      const bData = await bRes.json();

      const payload = {
        date: new Date().toISOString(),
        buyer_id: bData.id,
        items,
        subtotal: calculateSubtotal(),
        tax_rate: taxRate,
        tax_amount: calculateTax(),
        total_amount: calculateTotal()
      };

      const iRes = await fetch(`${API_URL}/invoices`, {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify(payload)
      });
      const iData = await iRes.json();

      if (iData.invoice_id) {
        setInvoiceToPrint({ ...selectedBuyer, ...payload, invoice_id: iData.invoice_id, buyer_name: selectedBuyer.name });
        alert('Invoice generated!');
        setSelectedBuyer({ name: '', gst_id: '', contact: '', address: '' });
        setItems([{ description: '', quantity: 1, unit_price: 0, amount: 0 }]);
        fetchInvoices();
      }
    } catch (err) {
      alert('Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleRePrint = async (id) => {
    const res = await fetch(`${API_URL}/invoices/${id}`, { headers: authHeader() });
    const data = await res.json();
    setInvoiceToPrint(data);
    setTimeout(() => handlePrint(), 500);
  };

  if (!token) return <Login setToken={setToken} API_URL={API_URL} />;

  const renderView = () => {
    switch(view) {
      case 'dashboard': return <Dashboard API_URL={API_URL} token={token} handleLogout={handleLogout} />;
      case 'products': return <ProductCatalog API_URL={API_URL} token={token} />;
      case 'history': return <InvoiceHistory invoices={invoices} fetchInvoices={fetchInvoices} handleRePrint={handleRePrint} API_URL={API_URL} token={token} />;
      case 'new': return (
        <div>
          <h1>New Invoice</h1>
          <div className="card">
            <h3>Buyer Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input list="buyers-list" value={selectedBuyer.name} onChange={e => {
                  const b = buyers.find(x => x.name === e.target.value);
                  setSelectedBuyer(b ? b : { ...selectedBuyer, name: e.target.value });
                }} />
                <datalist id="buyers-list">{buyers.map(b => <option key={b.id} value={b.name} />)}</datalist>
              </div>
              <div className="form-group"><label>GST ID</label><input value={selectedBuyer.gst_id} onChange={e => setSelectedBuyer({...selectedBuyer, gst_id: e.target.value})} /></div>
              <div className="form-group"><label>Contact</label><input value={selectedBuyer.contact} onChange={e => setSelectedBuyer({...selectedBuyer, contact: e.target.value})} /></div>
              <div className="form-group"><label>Address</label><input value={selectedBuyer.address} onChange={e => setSelectedBuyer({...selectedBuyer, address: e.target.value})} /></div>
            </div>

            <h3>Items</h3>
            <div className="items-container">
              {items.map((item, idx) => (
                <div key={idx} className="item-card">
                  <button className="remove-btn" onClick={() => handleRemoveItem(idx)}><Trash2 size={18} /></button>
                  <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                    <label>Description</label>
                    <input list="prod-list" value={item.description} onChange={e => handleItemChange(idx, 'description', e.target.value)} />
                    <datalist id="prod-list">{products.map(p => <option key={p.id} value={p.name} />)}</datalist>
                  </div>
                  <div className="item-card-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Qty</label>
                      <input type="number" value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', parseFloat(e.target.value))} />
                    </div>
                    <div className="form-group" style={{ flex: 1.5 }}>
                      <label>Rate</label>
                      <input type="number" value={item.unit_price} onChange={e => handleItemChange(idx, 'unit_price', parseFloat(e.target.value))} />
                    </div>
                    <div className="form-group" style={{ flex: 1.5, textAlign: 'right' }}>
                      <label>Amount</label>
                      <div style={{ padding: '0.75rem 0', fontWeight: 'bold' }}>₹{item.amount.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="btn-accent btn-full" onClick={handleAddItem}><Plus size={18} /> Add Another Item</button>

            <div className="summary-box">
              <div className="summary-row"><span>Subtotal</span><span>₹{calculateSubtotal().toFixed(2)}</span></div>
              <div className="summary-row"><span>GST (%)</span><input type="number" value={taxRate} onChange={e => setTaxRate(parseFloat(e.target.value))} style={{ width: '60px', padding: '0.3rem' }} /></div>
              <div className="summary-row"><span>GST Amount</span><span>₹{calculateTax().toFixed(2)}</span></div>
              <div className="summary-row total"><span>Grand Total</span><span>₹{calculateTotal().toFixed(2)}</span></div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
              <button className="btn-primary btn-full" onClick={handleSubmitInvoice} disabled={loading}>{loading ? 'Saving...' : 'Save & Print'}</button>
              {invoiceToPrint && <button className="btn-accent" onClick={handlePrint}><Download size={20} /></button>}
            </div>
          </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <h2>KIRTI BILLS</h2>
        <div className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}><LayoutDashboard size={20} /> Dashboard</div>
        <div className={`nav-item ${view === 'new' ? 'active' : ''}`} onClick={() => setView('new')}><FilePlus size={20} /> New Invoice</div>
        <div className={`nav-item ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}><History size={20} /> History</div>
        <div className={`nav-item ${view === 'products' ? 'active' : ''}`} onClick={() => setView('products')}><Package size={20} /> Products</div>
        <div className="nav-item" onClick={handleLogout} style={{ marginTop: 'auto', color: '#ff7675' }}><LogOut size={20} /> Logout</div>
      </div>

      <div className="main-content">{renderView()}</div>
      <BottomNav view={view} setView={setView} />

      <div style={{ display: 'none' }}>
        <InvoiceTemplate ref={componentRef} invoice={invoiceToPrint} companyInfo={COMPANY_INFO} />
      </div>
    </div>
  );
}

export default App;
