import express from 'express';
import { getDb } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAdmin);

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 60);
}

router.get('/products', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.id, p.sku, p.name_nl as nameNl, p.name_fr as nameFr,
        p.description_nl as descriptionNl, p.description_fr as descriptionFr,
        p.price_cents as priceCents, p.image_url as imageUrl,
        p.category_id as categoryId, p.is_active as isActive,
        c.slug as categorySlug, c.name_nl as categoryNameNl, c.name_fr as categoryNameFr
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.created_at DESC`
    )
    .all();

  return res.json({ products: rows });
});

router.post('/products', (req, res) => {
  const db = getDb();
  const payload = req.body || {};
  const nameNl = payload.nameNl || payload.name_nl;
  const nameFr = payload.nameFr || payload.name_fr;

  if (!nameNl || !nameFr) {
    return res.status(400).json({ error: 'Name in NL and FR are required' });
  }

  const priceCents = Number(payload.priceCents ?? payload.price_cents);
  if (!Number.isFinite(priceCents)) {
    return res.status(400).json({ error: 'Price is required' });
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO products
        (sku, name_nl, name_fr, description_nl, description_fr, price_cents, image_url, category_id, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      payload.sku || '',
      nameNl,
      nameFr,
      payload.descriptionNl || payload.description_nl || '',
      payload.descriptionFr || payload.description_fr || '',
      Math.round(priceCents),
      payload.imageUrl || payload.image_url || '',
      payload.categoryId || payload.category_id || null,
      payload.isActive === false || payload.is_active === 0 ? 0 : 1,
      now
    );

  return res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/products/:id', (req, res) => {
  const db = getDb();
  const payload = req.body || {};
  const nameNl = payload.nameNl || payload.name_nl;
  const nameFr = payload.nameFr || payload.name_fr;

  if (!nameNl || !nameFr) {
    return res.status(400).json({ error: 'Name in NL and FR are required' });
  }

  const priceCents = Number(payload.priceCents ?? payload.price_cents);
  if (!Number.isFinite(priceCents)) {
    return res.status(400).json({ error: 'Price is required' });
  }

  const result = db
    .prepare(
      `UPDATE products
        SET sku = ?, name_nl = ?, name_fr = ?, description_nl = ?, description_fr = ?,
            price_cents = ?, image_url = ?, category_id = ?, is_active = ?
        WHERE id = ?`
    )
    .run(
      payload.sku || '',
      nameNl,
      nameFr,
      payload.descriptionNl || payload.description_nl || '',
      payload.descriptionFr || payload.description_fr || '',
      Math.round(priceCents),
      payload.imageUrl || payload.image_url || '',
      payload.categoryId || payload.category_id || null,
      payload.isActive === false || payload.is_active === 0 ? 0 : 1,
      req.params.id
    );

  return res.json({ updated: result.changes });
});

router.delete('/products/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(req.params.id);
  return res.json({ updated: result.changes });
});

router.get('/categories', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT id, slug, name_nl as nameNl, name_fr as nameFr FROM categories ORDER BY name_nl')
    .all();
  return res.json({ categories: rows });
});

router.post('/categories', (req, res) => {
  const db = getDb();
  const payload = req.body || {};
  const nameNl = payload.nameNl || payload.name_nl;
  const nameFr = payload.nameFr || payload.name_fr;

  if (!nameNl || !nameFr) {
    return res.status(400).json({ error: 'Name in NL and FR are required' });
  }

  const slug = payload.slug || slugify(nameNl) || `cat-${Date.now()}`;
  const now = new Date().toISOString();

  try {
    const result = db
      .prepare('INSERT INTO categories (slug, name_nl, name_fr, created_at) VALUES (?, ?, ?, ?)')
      .run(slug, nameNl, nameFr, now);
    return res.status(201).json({ id: result.lastInsertRowid });
  } catch (error) {
    return res.status(400).json({ error: 'Category slug already exists' });
  }
});

router.put('/categories/:id', (req, res) => {
  const db = getDb();
  const payload = req.body || {};
  const nameNl = payload.nameNl || payload.name_nl;
  const nameFr = payload.nameFr || payload.name_fr;

  if (!nameNl || !nameFr) {
    return res.status(400).json({ error: 'Name in NL and FR are required' });
  }

  const slug = payload.slug || slugify(nameNl) || `cat-${Date.now()}`;

  try {
    const result = db
      .prepare('UPDATE categories SET slug = ?, name_nl = ?, name_fr = ? WHERE id = ?')
      .run(slug, nameNl, nameFr, req.params.id);
    return res.json({ updated: result.changes });
  } catch (error) {
    return res.status(400).json({ error: 'Category slug already exists' });
  }
});

router.delete('/categories/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  return res.json({ deleted: result.changes });
});

router.get('/orders', (req, res) => {
  const db = getDb();
  const orders = db
    .prepare(
      `SELECT id, order_number as orderNumber, customer_name as customerName,
        customer_email as customerEmail, customer_phone as customerPhone,
        pickup_date as pickupDate, pickup_time as pickupTime, notes,
        status, total_cents as totalCents, created_at as createdAt
      FROM orders
      ORDER BY created_at DESC`
    )
    .all();

  const items = db
    .prepare(
      `SELECT id, order_id as orderId, product_id as productId,
        name_nl as nameNl, name_fr as nameFr, quantity, price_cents as priceCents
      FROM order_items`
    )
    .all();

  const itemsByOrder = new Map();
  items.forEach((item) => {
    if (!itemsByOrder.has(item.orderId)) {
      itemsByOrder.set(item.orderId, []);
    }
    itemsByOrder.get(item.orderId).push(item);
  });

  const enriched = orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) || []
  }));

  return res.json({ orders: enriched });
});

router.patch('/orders/:id', (req, res) => {
  const { status } = req.body || {};
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const db = getDb();
  const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  return res.json({ updated: result.changes });
});

router.get('/messages', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, email, subject, message, created_at as createdAt
      FROM messages
      ORDER BY created_at DESC`
    )
    .all();

  return res.json({ messages: rows });
});

router.delete('/messages/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
  return res.json({ deleted: result.changes });
});

router.get('/settings', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT key, value, updated_at as updatedAt FROM settings').all();
  const settings = {};

  rows.forEach((row) => {
    try {
      settings[row.key] = JSON.parse(row.value);
    } catch (error) {
      settings[row.key] = row.value;
    }
  });

  return res.json({ settings });
});

router.put('/settings/:key', (req, res) => {
  const key = req.params.key;
  const value = req.body?.value;

  if (!key) {
    return res.status(400).json({ error: 'Key is required' });
  }

  const serialized = typeof value === 'string' ? value : JSON.stringify(value ?? {});
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  ).run(key, serialized, now);

  return res.json({ updated: true });
});

export default router;
