import express from 'express';
import { customAlphabet } from 'nanoid';
import { getDb } from '../db.js';

const router = express.Router();
const orderId = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 4);

const SUPPORTED_LANGS = new Set(['nl', 'fr']);

function resolveLang(value) {
  return SUPPORTED_LANGS.has(value) ? value : 'nl';
}

function parseSettings(rows) {
  const result = {};
  rows.forEach((row) => {
    try {
      result[row.key] = JSON.parse(row.value);
    } catch (error) {
      result[row.key] = row.value;
    }
  });
  return result;
}

router.get('/settings', (req, res) => {
  const db = getDb();
  const keys = (req.query.keys || '').split(',').map((key) => key.trim()).filter(Boolean);
  let rows;

  if (keys.length) {
    const placeholders = keys.map(() => '?').join(',');
    rows = db.prepare(`SELECT key, value FROM settings WHERE key IN (${placeholders})`).all(...keys);
  } else {
    rows = db.prepare('SELECT key, value FROM settings').all();
  }

  return res.json({ settings: parseSettings(rows) });
});

router.get('/categories', (req, res) => {
  const lang = resolveLang(req.query.lang);
  const db = getDb();
  const nameField = lang === 'fr' ? 'name_fr' : 'name_nl';

  const rows = db
    .prepare(`SELECT id, slug, ${nameField} as name FROM categories ORDER BY name`)
    .all();

  return res.json({ categories: rows });
});

router.get('/products', (req, res) => {
  const lang = resolveLang(req.query.lang);
  const db = getDb();
  const nameField = lang === 'fr' ? 'name_fr' : 'name_nl';
  const descField = lang === 'fr' ? 'description_fr' : 'description_nl';

  const whereParts = ['p.is_active = 1'];
  const values = [];

  if (req.query.category) {
    whereParts.push('c.slug = ?');
    values.push(req.query.category);
  }

  if (req.query.search) {
    whereParts.push('(p.name_nl LIKE ? OR p.name_fr LIKE ? OR p.sku LIKE ?)');
    const pattern = `%${req.query.search}%`;
    values.push(pattern, pattern, pattern);
  }

  const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

  const rows = db
    .prepare(
      `SELECT p.id, p.sku, ${nameField} as name, ${descField} as description,
        p.price_cents as priceCents, p.image_url as imageUrl,
        c.id as categoryId, c.slug as categorySlug,
        c.${nameField} as categoryName
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY p.created_at DESC`
    )
    .all(...values);

  return res.json({ products: rows });
});

router.get('/products/:id', (req, res) => {
  const lang = resolveLang(req.query.lang);
  const db = getDb();
  const nameField = lang === 'fr' ? 'name_fr' : 'name_nl';
  const descField = lang === 'fr' ? 'description_fr' : 'description_nl';

  const row = db
    .prepare(
      `SELECT p.id, p.sku, ${nameField} as name, ${descField} as description,
        p.price_cents as priceCents, p.image_url as imageUrl,
        c.id as categoryId, c.slug as categorySlug,
        c.${nameField} as categoryName
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? AND p.is_active = 1`
    )
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ product: row });
});

router.post('/orders', (req, res) => {
  const db = getDb();
  const { customer, pickup, notes, items } = req.body || {};

  if (!customer || !customer.name || !customer.email) {
    return res.status(400).json({ error: 'Customer name and email are required' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one item is required' });
  }

  const productIds = items.map((item) => Number(item.productId)).filter(Boolean);
  if (!productIds.length) {
    return res.status(400).json({ error: 'Invalid product list' });
  }

  const placeholders = productIds.map(() => '?').join(',');
  const products = db
    .prepare(
      `SELECT id, name_nl, name_fr, price_cents as priceCents
       FROM products
       WHERE id IN (${placeholders}) AND is_active = 1`
    )
    .all(...productIds);

  if (!products.length) {
    return res.status(400).json({ error: 'No valid products found' });
  }

  const productMap = new Map(products.map((row) => [row.id, row]));
  const orderItems = [];
  let totalCents = 0;

  for (const item of items) {
    const product = productMap.get(Number(item.productId));
    const quantity = Math.max(1, Number(item.quantity || 1));

    if (!product) {
      continue;
    }

    const lineTotal = product.priceCents * quantity;
    totalCents += lineTotal;

    orderItems.push({
      productId: product.id,
      name_nl: product.name_nl,
      name_fr: product.name_fr,
      quantity,
      priceCents: product.priceCents
    });
  }

  if (!orderItems.length) {
    return res.status(400).json({ error: 'No valid items for order' });
  }

  const now = new Date().toISOString();
  const datePart = now.slice(0, 10).replace(/-/g, '');
  const orderNumber = `ONL-${datePart}-${orderId()}`;

  const insertOrder = db.prepare(
    `INSERT INTO orders
      (order_number, customer_name, customer_email, customer_phone, pickup_date, pickup_time, notes, status, total_cents, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertItem = db.prepare(
    `INSERT INTO order_items
      (order_id, product_id, name_nl, name_fr, quantity, price_cents)
      VALUES (?, ?, ?, ?, ?, ?)`
  );

  const transaction = db.transaction(() => {
    const orderResult = insertOrder.run(
      orderNumber,
      customer.name,
      customer.email,
      customer.phone || '',
      pickup?.date || '',
      pickup?.time || '',
      notes || '',
      'received',
      totalCents,
      now
    );

    const orderIdValue = orderResult.lastInsertRowid;
    orderItems.forEach((item) => {
      insertItem.run(
        orderIdValue,
        item.productId,
        item.name_nl,
        item.name_fr,
        item.quantity,
        item.priceCents
      );
    });

    return orderIdValue;
  });

  const orderIdValue = transaction();

  return res.status(201).json({
    order: {
      id: orderIdValue,
      orderNumber,
      totalCents,
      status: 'received'
    }
  });
});

router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare('INSERT INTO messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, subject || '', message, now);

  return res.status(201).json({ messageId: result.lastInsertRowid });
});

export default router;
