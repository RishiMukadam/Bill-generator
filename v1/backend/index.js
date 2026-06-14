const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'kirti_secret_key_2024';

// Supabase Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ygkqlfdwpuqfcsvvsxat.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable_1lQJKmrv7ghXn19XTGBBBA_p_dqfk4M';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

app.use(cors());
app.use(bodyParser.json());

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Login Route
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  console.log('Login attempt for username:', username);
  
  try {
    const { data: user, error } = await supabase
      .from('admin')
      .select('*')
      .eq('username', username)
      .single();

    if (error) {
      console.error('Supabase error during login:', error);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user) {
      console.log('User not found in Supabase');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    console.log('Password valid:', validPassword);
    
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (err) {
    console.error('Catch block error during login:', err);
    res.status(500).json({ error: err.message });
  }
});

// Products API
app.get('/api/products', authenticateToken, async (req, res) => {
  const { data, error } = await supabase.from('products').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/products', authenticateToken, async (req, res) => {
  const { name, description, default_price } = req.body;
  if (!name) return res.status(400).json({ error: 'Product name is required' });

  const { data: existing } = await supabase.from('products').select('id').eq('name', name).single();

  if (existing) {
    const { data, error } = await supabase
      .from('products')
      .update({ description, default_price })
      .eq('id', existing.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Product updated' });
  } else {
    const { data, error } = await supabase
      .from('products')
      .insert([{ name, description, default_price }]);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Product created' });
  }
});

// Stats API
app.get('/api/stats', authenticateToken, async (req, res) => {
  try {
    const { count: invoiceCount } = await supabase.from('invoices').select('*', { count: 'exact', head: true });
    const { data: invoices } = await supabase.from('invoices').select('total_amount');
    const { count: buyerCount } = await supabase.from('buyers').select('*', { count: 'exact', head: true });

    const totalRevenue = invoices ? invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) : 0;

    res.json({
      totalInvoices: invoiceCount || 0,
      totalRevenue: totalRevenue,
      totalBuyers: buyerCount || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buyers API
app.get('/api/buyers', authenticateToken, async (req, res) => {
  const { data, error } = await supabase.from('buyers').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/buyers', authenticateToken, async (req, res) => {
  const { name, gst_id, contact, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const { data: existing } = await supabase.from('buyers').select('id').eq('name', name).single();

  if (existing) {
    const { error } = await supabase
      .from('buyers')
      .update({ gst_id, contact, address })
      .eq('id', existing.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ id: existing.id, message: 'Buyer updated' });
  } else {
    const { data, error } = await supabase
      .from('buyers')
      .insert([{ name, gst_id, contact, address }])
      .select();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ id: data[0].id, message: 'Buyer created' });
  }
});

// Invoices API
app.get('/api/invoices', authenticateToken, async (req, res) => {
  const { data, error } = await supabase
    .from('invoices')
    .select(`
      *,
      buyers (name, gst_id)
    `)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  
  // Format for frontend
  const formattedData = data.map(inv => ({
    ...inv,
    buyer_name: inv.buyers?.name,
    buyer_gst: inv.buyers?.gst_id
  }));
  
  res.json(formattedData);
});

app.get('/api/invoices/:id', authenticateToken, async (req, res) => {
  const { data: invoice, error: invError } = await supabase
    .from('invoices')
    .select(`*, buyers (*)`)
    .eq('invoice_id', req.params.id)
    .single();

  if (invError) return res.status(500).json({ error: invError.message });

  const { data: items, error: itemsError } = await supabase
    .from('invoice_items')
    .select('*')
    .eq('invoice_id', req.params.id);

  if (itemsError) return res.status(500).json({ error: itemsError.message });

  res.json({ 
    ...invoice, 
    buyer_name: invoice.buyers?.name,
    buyer_gst: invoice.buyers?.gst_id,
    gst_id: invoice.buyers?.gst_id,
    contact: invoice.buyers?.contact,
    address: invoice.buyers?.address,
    items 
  });
});

app.post('/api/invoices', authenticateToken, async (req, res) => {
  const { date, buyer_id, items, subtotal, tax_rate, tax_amount, total_amount } = req.body;
  
  const dateObj = new Date(date);
  const dateStr = dateObj.toISOString().split('T')[0].replace(/-/g, '');

  try {
    // Generate Invoice ID
    const { data: lastInv } = await supabase
      .from('invoices')
      .select('invoice_id')
      .like('invoice_id', `${dateStr}%`)
      .order('invoice_id', { ascending: false })
      .limit(1)
      .single();

    let suffix = 1;
    if (lastInv) {
      const lastSuffix = parseInt(lastInv.invoice_id.slice(-2));
      suffix = lastSuffix + 1;
    }
    const aa = suffix.toString().padStart(2, '0');
    const invoice_id = `${dateStr}${aa}`;

    // Insert Invoice
    const { error: invErr } = await supabase.from('invoices').insert([{
      invoice_id, date, buyer_id, subtotal, tax_rate, tax_amount, total_amount
    }]);

    if (invErr) throw invErr;

    // Insert Items
    const itemsToInsert = items.map(item => ({
      invoice_id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      amount: item.amount,
      unit: item.unit || 'kg'
    }));

    const { error: itemsErr } = await supabase.from('invoice_items').insert(itemsToInsert);
    if (itemsErr) throw itemsErr;

    res.json({ invoice_id, message: 'Invoice generated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/invoices/:id', authenticateToken, async (req, res) => {
  const invoice_id = req.params.id;
  try {
    // Items will be deleted automatically if CASCADE is set, 
    // but we'll do it manually to be safe with Supabase default settings
    await supabase.from('invoice_items').delete().eq('invoice_id', invoice_id);
    const { error } = await supabase.from('invoices').delete().eq('invoice_id', invoice_id);
    
    if (error) throw error;
    res.json({ message: 'Invoice deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
