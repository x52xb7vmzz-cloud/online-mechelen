import { useEffect, useMemo, useState } from 'react';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, clearAdminToken, saveAdminToken } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { formatMoney, formatDate } from '../utils.js';

const emptyProduct = {
  id: null,
  sku: '',
  nameNl: '',
  nameFr: '',
  descriptionNl: '',
  descriptionFr: '',
  price: '',
  imageUrl: '',
  categoryId: '',
  isActive: true
};

const emptyCategory = {
  id: null,
  slug: '',
  nameNl: '',
  nameFr: ''
};

export default function Admin() {
  const { t, lang } = useI18n();
  const [token, setToken] = useState(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('online.adminToken') : ''
  );
  const [login, setLogin] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [settings, setSettings] = useState({});
  const [productForm, setProductForm] = useState(emptyProduct);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [settingsDraft, setSettingsDraft] = useState({});

  const tabs = useMemo(
    () => [
      { key: 'products', label: t('admin.products') },
      { key: 'categories', label: t('admin.categories') },
      { key: 'orders', label: t('admin.orders') },
      { key: 'messages', label: t('admin.messages') },
      { key: 'settings', label: t('admin.settings') }
    ],
    [t]
  );

  const authed = Boolean(token);

  const loadAll = async () => {
    const [productsRes, categoriesRes, ordersRes, messagesRes, settingsRes] = await Promise.all([
      apiGet('/api/admin/products', { auth: true }),
      apiGet('/api/admin/categories', { auth: true }),
      apiGet('/api/admin/orders', { auth: true }),
      apiGet('/api/admin/messages', { auth: true }),
      apiGet('/api/admin/settings', { auth: true })
    ]);

    setProducts(productsRes.products || []);
    setCategories(categoriesRes.categories || []);
    setOrders(ordersRes.orders || []);
    setMessages(messagesRes.messages || []);
    setSettings(settingsRes.settings || {});
    setSettingsDraft({
      store: JSON.stringify(settingsRes.settings?.store || {}, null, 2),
      pickup: JSON.stringify(settingsRes.settings?.pickup || {}, null, 2),
      faq: JSON.stringify(settingsRes.settings?.faq || [], null, 2)
    });
  };

  useEffect(() => {
    if (authed) {
      loadAll().catch(() => setError('Load failed'));
    }
  }, [authed]);

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLogin((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await apiPost('/api/auth/login', login);
      saveAdminToken(response.token);
      setToken(response.token);
    } catch (errorValue) {
      setError('Login failed');
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setToken('');
    setProducts([]);
    setCategories([]);
    setOrders([]);
    setMessages([]);
  };

  const handleProductChange = (event) => {
    const { name, value, type, checked } = event.target;
    setProductForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();
    const priceValue = String(productForm.price || '').replace(',', '.');
    const priceCents = Math.round(Number(priceValue) * 100);
    const payload = {
      sku: productForm.sku,
      nameNl: productForm.nameNl,
      nameFr: productForm.nameFr,
      descriptionNl: productForm.descriptionNl,
      descriptionFr: productForm.descriptionFr,
      priceCents,
      imageUrl: productForm.imageUrl,
      categoryId: productForm.categoryId || null,
      isActive: productForm.isActive
    };

    if (productForm.id) {
      await apiPut(`/api/admin/products/${productForm.id}`, payload, { auth: true });
    } else {
      await apiPost('/api/admin/products', payload, { auth: true });
    }

    setProductForm(emptyProduct);
    const productsRes = await apiGet('/api/admin/products', { auth: true });
    setProducts(productsRes.products || []);
  };

  const handleProductEdit = (product) => {
    setProductForm({
      id: product.id,
      sku: product.sku || '',
      nameNl: product.nameNl || '',
      nameFr: product.nameFr || '',
      descriptionNl: product.descriptionNl || '',
      descriptionFr: product.descriptionFr || '',
      price: product.priceCents ? (product.priceCents / 100).toFixed(2) : '',
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId || '',
      isActive: Boolean(product.isActive)
    });
  };

  const handleProductDelete = async (id) => {
    await apiDelete(`/api/admin/products/${id}`, { auth: true });
    const productsRes = await apiGet('/api/admin/products', { auth: true });
    setProducts(productsRes.products || []);
  };

  const handleCategoryChange = (event) => {
    const { name, value } = event.target;
    setCategoryForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();
    const payload = {
      slug: categoryForm.slug,
      nameNl: categoryForm.nameNl,
      nameFr: categoryForm.nameFr
    };

    if (categoryForm.id) {
      await apiPut(`/api/admin/categories/${categoryForm.id}`, payload, { auth: true });
    } else {
      await apiPost('/api/admin/categories', payload, { auth: true });
    }

    setCategoryForm(emptyCategory);
    const categoriesRes = await apiGet('/api/admin/categories', { auth: true });
    setCategories(categoriesRes.categories || []);
  };

  const handleCategoryEdit = (category) => {
    setCategoryForm({
      id: category.id,
      slug: category.slug || '',
      nameNl: category.nameNl || '',
      nameFr: category.nameFr || ''
    });
  };

  const handleCategoryDelete = async (id) => {
    await apiDelete(`/api/admin/categories/${id}`, { auth: true });
    const categoriesRes = await apiGet('/api/admin/categories', { auth: true });
    setCategories(categoriesRes.categories || []);
  };

  const handleOrderStatus = async (id, status) => {
    await apiPatch(`/api/admin/orders/${id}`, { status }, { auth: true });
    const ordersRes = await apiGet('/api/admin/orders', { auth: true });
    setOrders(ordersRes.orders || []);
  };

  const handleMessageDelete = async (id) => {
    await apiDelete(`/api/admin/messages/${id}`, { auth: true });
    const messagesRes = await apiGet('/api/admin/messages', { auth: true });
    setMessages(messagesRes.messages || []);
  };

  const handleSettingsChange = (key, value) => {
    setSettingsDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSettingsSave = async (key) => {
    const rawValue = settingsDraft[key];
    let parsed;
    try {
      parsed = JSON.parse(rawValue || '{}');
    } catch (errorValue) {
      setError('Invalid JSON');
      return;
    }
    await apiPut(`/api/admin/settings/${key}`, { value: parsed }, { auth: true });
    const settingsRes = await apiGet('/api/admin/settings', { auth: true });
    setSettings(settingsRes.settings || {});
  };

  if (!authed) {
    return (
      <section className="section">
        <div className="container narrow">
          <h2>{t('admin.login')}</h2>
          <form className="auth-form" onSubmit={handleLoginSubmit}>
            <label>
              {t('admin.email')}
              <input name="email" value={login.email} onChange={handleLoginChange} required />
            </label>
            <label>
              {t('admin.password')}
              <input
                type="password"
                name="password"
                value={login.password}
                onChange={handleLoginChange}
                required
              />
            </label>
            <button type="submit" className="btn primary">
              {t('admin.login')}
            </button>
            {error && <p className="muted">{error}</p>}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <div>
            <h2>{t('admin.title')}</h2>
            <p className="muted">{lang === 'fr' ? 'Gestion du site' : 'Beheer van de website'}</p>
          </div>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            {t('admin.logout')}
          </button>
        </div>

        <div className="admin-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={activeTab === tab.key ? 'active' : ''}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'products' && (
          <div className="admin-grid">
            <div>
              <h3>{t('admin.products')}</h3>
              <div className="table">
                {products.map((product) => (
                  <div key={product.id} className="row">
                    <div>
                      <strong>{product.nameNl}</strong>
                      <div className="muted">{formatMoney(product.priceCents, lang)}</div>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="link" onClick={() => handleProductEdit(product)}>
                        {t('admin.edit')}
                      </button>
                      <button type="button" className="link" onClick={() => handleProductDelete(product.id)}>
                        {t('admin.delete')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <form className="admin-form" onSubmit={handleProductSubmit}>
              <h3>{productForm.id ? t('admin.edit') : t('admin.create')}</h3>
              <label>
                SKU
                <input name="sku" value={productForm.sku} onChange={handleProductChange} />
              </label>
              <label>
                Naam (NL)
                <input name="nameNl" value={productForm.nameNl} onChange={handleProductChange} required />
              </label>
              <label>
                Nom (FR)
                <input name="nameFr" value={productForm.nameFr} onChange={handleProductChange} required />
              </label>
              <label>
                Omschrijving (NL)
                <textarea
                  name="descriptionNl"
                  value={productForm.descriptionNl}
                  onChange={handleProductChange}
                  rows="3"
                />
              </label>
              <label>
                Description (FR)
                <textarea
                  name="descriptionFr"
                  value={productForm.descriptionFr}
                  onChange={handleProductChange}
                  rows="3"
                />
              </label>
              <label>
                Prijs (EUR)
                <input name="price" value={productForm.price} onChange={handleProductChange} required />
              </label>
              <label>
                Afbeelding URL
                <input name="imageUrl" value={productForm.imageUrl} onChange={handleProductChange} />
              </label>
              <label>
                Categorie
                <select name="categoryId" value={productForm.categoryId} onChange={handleProductChange}>
                  <option value="">Geen</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.nameNl}
                    </option>
                  ))}
                </select>
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={productForm.isActive}
                  onChange={handleProductChange}
                />
                Actief
              </label>
              <button type="submit" className="btn primary">
                {t('admin.save')}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="admin-grid">
            <div>
              <h3>{t('admin.categories')}</h3>
              <div className="table">
                {categories.map((category) => (
                  <div key={category.id} className="row">
                    <div>
                      <strong>{category.nameNl}</strong>
                      <div className="muted">{category.slug}</div>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="link" onClick={() => handleCategoryEdit(category)}>
                        {t('admin.edit')}
                      </button>
                      <button type="button" className="link" onClick={() => handleCategoryDelete(category.id)}>
                        {t('admin.delete')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <form className="admin-form" onSubmit={handleCategorySubmit}>
              <h3>{categoryForm.id ? t('admin.edit') : t('admin.create')}</h3>
              <label>
                Slug
                <input name="slug" value={categoryForm.slug} onChange={handleCategoryChange} />
              </label>
              <label>
                Naam (NL)
                <input name="nameNl" value={categoryForm.nameNl} onChange={handleCategoryChange} required />
              </label>
              <label>
                Nom (FR)
                <input name="nameFr" value={categoryForm.nameFr} onChange={handleCategoryChange} required />
              </label>
              <button type="submit" className="btn primary">
                {t('admin.save')}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="table orders-table">
            {orders.map((order) => (
              <div key={order.id} className="row">
                <div>
                  <strong>{order.orderNumber}</strong>
                  <div className="muted">
                    {order.customerName} - {formatDate(order.createdAt, lang)}
                  </div>
                  <div className="muted">{order.customerEmail}</div>
                  <div className="muted">{order.pickupDate} {order.pickupTime}</div>
                  <div className="order-items">
                    {order.items.map((item) => (
                      <span key={item.id}>
                        {lang === 'fr' ? item.nameFr : item.nameNl} x{item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="price">{formatMoney(order.totalCents, lang)}</div>
                  <select value={order.status} onChange={(event) => handleOrderStatus(order.id, event.target.value)}>
                    <option value="received">Received</option>
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="picked-up">Picked up</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="table">
            {messages.map((msg) => (
              <div key={msg.id} className="row">
                <div>
                  <strong>{msg.subject || 'Bericht'}</strong>
                  <div className="muted">{msg.name} - {msg.email}</div>
                  <p>{msg.message}</p>
                </div>
                <div className="row-actions">
                  <button type="button" className="link" onClick={() => handleMessageDelete(msg.id)}>
                    {t('admin.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-grid">
            {['store', 'pickup', 'faq'].map((key) => (
              <div key={key} className="settings-card">
                <h3>{key}</h3>
                <textarea
                  rows="10"
                  value={settingsDraft[key] || ''}
                  onChange={(event) => handleSettingsChange(key, event.target.value)}
                />
                <button type="button" className="btn primary" onClick={() => handleSettingsSave(key)}>
                  {t('admin.save')}
                </button>
                {settings[key] && <p className="muted">Last update: {new Date().toLocaleString()}</p>}
              </div>
            ))}
          </div>
        )}

        {error && <p className="muted">{error}</p>}
      </div>
    </section>
  );
}
