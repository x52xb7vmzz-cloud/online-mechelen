import { useState } from 'react';
import { apiPost } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { useSettings } from '../state/SettingsContext.jsx';

export default function Contact() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const store = settings.store || {};
  const pickupNote = lang === 'fr' ? store.pickup_note_fr : store.pickup_note_nl;
  const [status, setStatus] = useState('idle');
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('loading');
    try {
      await apiPost('/api/contact', form);
      setStatus('success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <section className="section">
      <div className="container contact-grid">
        <div>
          <h2>{t('contact.title')}</h2>
          <p className="muted">{pickupNote || ''}</p>
          <div className="contact-card">
            <p>{store.address || ''}</p>
            <p>{store.city || ''}</p>
            <p>{store.phone || ''}</p>
            <p>{store.email || ''}</p>
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            {t('contact.name')}
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            {t('contact.email')}
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            {t('contact.subject')}
            <input name="subject" value={form.subject} onChange={handleChange} />
          </label>
          <label>
            {t('contact.message')}
            <textarea name="message" value={form.message} onChange={handleChange} rows="5" required />
          </label>
          <button type="submit" className="btn primary" disabled={status === 'loading'}>
            {t('contact.send')}
          </button>
          {status === 'success' && <p className="muted">{t('contact.success')}</p>}
          {status === 'error' && <p className="muted">{t('errors.generic')}</p>}
        </form>
      </div>
    </section>
  );
}
