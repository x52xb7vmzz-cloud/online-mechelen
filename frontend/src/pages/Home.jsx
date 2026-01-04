import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { useSettings } from '../state/SettingsContext.jsx';

export default function Home() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiGet(`/api/categories?lang=${lang}`).then((data) => setCategories(data.categories || []));
  }, [lang]);

  const store = settings.store || {};
  const tagline = lang === 'fr' ? store.tagline_fr : store.tagline_nl;

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="tag">{t('common.pickupOnly')}</span>
            <h1>{t('hero.title')}</h1>
            <p>{t('hero.subtitle')}</p>
            <div className="hero-actions">
              <Link to="/shop" className="btn primary">
                {t('hero.ctaShop')}
              </Link>
              <Link to="/pickup" className="btn ghost">
                {t('hero.ctaPickup')}
              </Link>
            </div>
            <div className="hero-note">{t('hero.note')}</div>
          </div>
          <div className="hero-image">
            <img src="/images/online-hero.svg" alt="OnLine Mechelen" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{t('highlights.title')}</h2>
            <p className="muted">
              {lang === 'fr'
                ? 'OnLine est tendance, rapide et local a Malines.'
                : 'OnLine is modebewust, snel en lokaal in Mechelen.'}
            </p>
          </div>
          <div className="highlight-grid">
            <div className="highlight-card">
              <h3>{t('highlights.oneTitle')}</h3>
              <p>{t('highlights.oneBody')}</p>
            </div>
            <div className="highlight-card">
              <h3>{t('highlights.twoTitle')}</h3>
              <p>{t('highlights.twoBody')}</p>
            </div>
            <div className="highlight-card">
              <h3>{t('highlights.threeTitle')}</h3>
              <p>{t('highlights.threeBody')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-header">
            <h2>{t('shop.title')}</h2>
            <p className="muted">
              {lang === 'fr'
                ? 'Decouvrez les collections phares.'
                : 'Ontdek de belangrijkste collecties.'}
            </p>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <Link key={category.id} to={`/shop?category=${category.slug}`} className="category-card">
                <span>{category.name}</span>
                <span className="arrow">-&gt;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container visit-grid">
          <div>
            <h2>{t('visit.title')}</h2>
            <p className="muted">{tagline || ''}</p>
            <div className="visit-card">
              <div>
                <h4>{t('visit.addressLabel')}</h4>
                <p>{store.address || ''}</p>
                <p>{store.city || ''}</p>
              </div>
              <div>
                <h4>{t('visit.contactLabel')}</h4>
                <p>{store.phone || ''}</p>
                <p>{store.email || ''}</p>
              </div>
            </div>
          </div>
          <div className="visit-image">
            <img src="/images/storefront-placeholder.svg" alt="OnLine winkel" />
          </div>
        </div>
      </section>
    </div>
  );
}
