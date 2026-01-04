import { useState } from 'react';
import { apiPost } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { useCart } from '../state/CartContext.jsx';
import { formatMoney } from '../utils.js';

export default function Checkout() {
  const { lang, t } = useI18n();
  const { items, updateItem, removeItem, totalCents, clear } = useCart();
  const [status, setStatus] = useState('idle');
  const [orderNumber, setOrderNumber] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    notes: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('loading');

    try {
      const payload = {
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone
        },
        pickup: {
          date: form.date,
          time: form.time
        },
        notes: form.notes,
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity }))
      };

      const response = await apiPost('/api/orders', payload);
      setOrderNumber(response.order.orderNumber || '');
      clear();
      setStatus('success');
    } catch (error) {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <section className="section">
        <div className="container">
          <div className="success-card">
            <h2>{t('cart.successTitle')}</h2>
            <p>{t('cart.successBody')}</p>
            <p className="order-number">{orderNumber}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container checkout-grid">
        <div>
          <h2>{t('cart.title')}</h2>
          {items.length === 0 ? (
            <p className="muted">{t('cart.empty')}</p>
          ) : (
            <div className="cart-items">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.imageUrl || '/images/storefront-placeholder.svg'} alt={item.name} />
                  <div>
                    <h4>{item.name}</h4>
                    <span className="muted">{formatMoney(item.priceCents, lang)}</span>
                  </div>
                  <div className="qty">
                    <button type="button" onClick={() => updateItem(item.id, item.quantity - 1)}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateItem(item.id, item.quantity + 1)}>
                      +
                    </button>
                  </div>
                  <button type="button" className="link" onClick={() => removeItem(item.id)}>
                    x
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="checkout-card">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>{t('cart.customerTitle')}</h3>
              <label>
                {t('contact.name')}
                <input type="text" name="name" value={form.name} onChange={handleChange} required />
              </label>
              <label>
                {t('contact.email')}
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
              </label>
              <label>
                {t('contact.phone')}
                <input type="tel" name="phone" value={form.phone} onChange={handleChange} />
              </label>
            </div>

            <div className="form-section">
              <h3>{t('cart.pickupTitle')}</h3>
              <label>
                {t('cart.pickupDate')}
                <input type="date" name="date" value={form.date} onChange={handleChange} />
              </label>
              <label>
                {t('cart.pickupTime')}
                <input type="time" name="time" value={form.time} onChange={handleChange} />
              </label>
              <label>
                {t('cart.notes')}
                <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" />
              </label>
            </div>

            <div className="checkout-total">
              <span>{t('cart.total')}</span>
              <strong>{formatMoney(totalCents, lang)}</strong>
            </div>

            <button type="submit" className="btn primary" disabled={items.length === 0 || status === 'loading'}>
              {t('cart.placeOrder')}
            </button>
            {status === 'error' && (
              <p className="muted">{t('errors.generic')}</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
