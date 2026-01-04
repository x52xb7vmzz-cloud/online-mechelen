import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const resolvedPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(process.cwd(), 'data', 'online.sqlite');

fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

const db = new Database(resolvedPath);

db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

const defaultStore = {
  name: 'OnLine',
  tagline_nl: 'Kleding en accessoires met styling en service in hartje Mechelen.',
  tagline_fr: 'Vetements et accessoires avec style et service au coeur de Malines.',
  address: 'Onze-Lieve-Vrouwstraat 12',
  city: '2800 Mechelen',
  phone: '+32 15 12 34 56',
  email: 'hello@online-mechelen.be',
  pickup_note_nl: 'Enkel afhalen in de winkel. Geen levering.',
  pickup_note_fr: 'Retrait uniquement en magasin. Pas de livraison.',
  hours: [
    { day_nl: 'Maandag', day_fr: 'Lundi', open: '10:00', close: '18:00' },
    { day_nl: 'Dinsdag', day_fr: 'Mardi', open: '10:00', close: '18:00' },
    { day_nl: 'Woensdag', day_fr: 'Mercredi', open: '10:00', close: '18:00' },
    { day_nl: 'Donderdag', day_fr: 'Jeudi', open: '10:00', close: '18:00' },
    { day_nl: 'Vrijdag', day_fr: 'Vendredi', open: '10:00', close: '18:00' },
    { day_nl: 'Zaterdag', day_fr: 'Samedi', open: '10:00', close: '17:00' },
    { day_nl: 'Zondag', day_fr: 'Dimanche', open: 'Gesloten', close: '' }
  ],
  socials: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com'
  }
};

const defaultPickup = {
  title_nl: 'Afhalen in de winkel',
  title_fr: 'Retrait en magasin',
  body_nl:
    'Bestel online en haal je outfit op in de winkel in Mechelen. Je krijgt een bevestiging zodra alles klaarstaat.',
  body_fr:
    'Commandez en ligne et retirez votre tenue en magasin a Malines. Vous recevez une confirmation des que tout est pret.',
  steps_nl: [
    'Plaats je bestelling',
    'Kies een ophaalmoment',
    'Kom passen of haal meteen af'
  ],
  steps_fr: [
    'Passez votre commande',
    'Choisissez un moment de retrait',
    'Essayez ou retirez directement'
  ]
};

const defaultFaq = [
  {
    question_nl: 'Leveren jullie aan huis?',
    answer_nl: 'Nee. We werken enkel met afhaling in de winkel in Mechelen.',
    question_fr: 'Livrez-vous a domicile ?',
    answer_fr: 'Non. Nous travaillons uniquement avec un retrait en magasin a Malines.'
  },
  {
    question_nl: 'Hoe zit het met maten en passen?',
    answer_nl: 'Je kan altijd passen in de winkel. Vraag ons gerust naar de juiste maat.',
    question_fr: 'Et pour les tailles et l\'essayage ?',
    answer_fr: 'Vous pouvez toujours essayer en magasin. Demandez-nous la bonne taille.'
  }
];

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name_nl TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT,
      name_nl TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      description_nl TEXT,
      description_fr TEXT,
      price_cents INTEGER NOT NULL,
      image_url TEXT,
      category_id INTEGER,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      pickup_date TEXT,
      pickup_time TEXT,
      notes TEXT,
      status TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      name_nl TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price_cents INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();

  const hasStore = db.prepare('SELECT 1 FROM settings WHERE key = ?').get('store');
  if (!hasStore) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'store',
      JSON.stringify(defaultStore),
      now
    );
  }

  const hasPickup = db.prepare('SELECT 1 FROM settings WHERE key = ?').get('pickup');
  if (!hasPickup) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'pickup',
      JSON.stringify(defaultPickup),
      now
    );
  }

  const hasFaq = db.prepare('SELECT 1 FROM settings WHERE key = ?').get('faq');
  if (!hasFaq) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'faq',
      JSON.stringify(defaultFaq),
      now
    );
  }

  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
  if (categoryCount === 0) {
    const insertCategory = db.prepare(
      'INSERT INTO categories (slug, name_nl, name_fr, created_at) VALUES (?, ?, ?, ?)'
    );
    insertCategory.run('dames', 'Dames', 'Femme', now);
    insertCategory.run('heren', 'Heren', 'Homme', now);
    insertCategory.run('outerwear', 'Jassen', 'Manteaux', now);
    insertCategory.run('accessoires', 'Accessoires', 'Accessoires', now);
  }

  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (productCount === 0) {
    const categoryRows = db.prepare('SELECT id, slug FROM categories').all();
    const categoryMap = Object.fromEntries(categoryRows.map((row) => [row.slug, row.id]));
    const insertProduct = db.prepare(
      `INSERT INTO products
        (sku, name_nl, name_fr, description_nl, description_fr, price_cents, image_url, category_id, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    insertProduct.run(
      'ONL-DA-001',
      'Satijnen Blouse',
      'Blouse Satin',
      'Licht en soepel. Een elegante blouse die overal bij past.',
      'Legere et fluide. Une blouse elegante qui va avec tout.',
      5900,
      '/images/storefront-placeholder.svg',
      categoryMap.dames,
      1,
      now
    );
    insertProduct.run(
      'ONL-HE-014',
      'Straight Jeans',
      'Jean Droit',
      'Comfortabele pasvorm met tijdloze wassing.',
      'Coupe confortable avec un denim intemporel.',
      7900,
      '/images/storefront-placeholder.svg',
      categoryMap.heren,
      1,
      now
    );
    insertProduct.run(
      'ONL-OU-207',
      'Wollen Jas',
      'Manteau Laine',
      'Warm, gestructureerd en ontworpen voor lagen.',
      'Chaud, structure et pense pour superposer.',
      14900,
      '/images/storefront-placeholder.svg',
      categoryMap.outerwear,
      1,
      now
    );
    insertProduct.run(
      'ONL-AC-074',
      'Leren Riem',
      'Ceinture Cuir',
      'Strakke afwerking met zachte lederen feel.',
      'Finition nette avec un cuir souple.',
      3900,
      '/images/storefront-placeholder.svg',
      categoryMap.accessoires,
      1,
      now
    );
  }
}

export function seedAdmin() {
  const existing = db.prepare('SELECT COUNT(*) as count FROM admins').get().count;
  if (existing > 0) {
    return;
  }

  const email = process.env.ADMIN_EMAIL || 'admin@online.local';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const now = new Date().toISOString();
  const hash = bcrypt.hashSync(password, 10);

  db.prepare('INSERT INTO admins (email, password_hash, created_at) VALUES (?, ?, ?)').run(
    email,
    hash,
    now
  );

  console.log(`Seeded admin: ${email}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log('Set ADMIN_PASSWORD in backend/.env for a custom password.');
  }
}

export function getDb() {
  return db;
}
