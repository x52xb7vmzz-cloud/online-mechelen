import { NavLink, Link } from 'react-router-dom';
import { useI18n } from '../state/LangContext.jsx';
import { useCart } from '../state/CartContext.jsx';

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const { itemCount } = useCart();
  const navClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-dot" />
          <span className="logo-text">OnLine</span>
          <span className="logo-city">Mechelen</span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end className={navClass}>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/shop" className={navClass}>
            {t('nav.shop')}
          </NavLink>
          <NavLink to="/pickup" className={navClass}>
            {t('nav.pickup')}
          </NavLink>
          <NavLink to="/about" className={navClass}>
            {t('nav.about')}
          </NavLink>
          <NavLink to="/contact" className={navClass}>
            {t('nav.contact')}
          </NavLink>
          <NavLink to="/faq" className={navClass}>
            {t('nav.faq')}
          </NavLink>
          <NavLink to="/admin" className={navClass}>
            {t('nav.admin')}
          </NavLink>
        </nav>
        <div className="header-actions">
          <div className="lang-toggle">
            <button
              type="button"
              className={lang === 'nl' ? 'active' : ''}
              onClick={() => setLang('nl')}
            >
              NL
            </button>
            <button
              type="button"
              className={lang === 'fr' ? 'active' : ''}
              onClick={() => setLang('fr')}
            >
              FR
            </button>
          </div>
          <Link to="/checkout" className="cart-link">
            {t('nav.cart')}
            <span className="cart-count">{itemCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
