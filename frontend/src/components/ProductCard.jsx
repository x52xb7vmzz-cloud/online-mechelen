import { Link } from 'react-router-dom';
import { formatMoney } from '../utils.js';
import { useI18n } from '../state/LangContext.jsx';

export default function ProductCard({ product, onAdd }) {
  const { lang, t } = useI18n();
  return (
    <div className="product-card">
      <Link to={`/shop/${product.id}`} className="product-image">
        <img src={product.imageUrl || '/images/storefront-placeholder.svg'} alt={product.name} />
      </Link>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p className="muted">{product.categoryName || ''}</p>
        </div>
        <div className="product-actions">
          <span className="price">{formatMoney(product.priceCents, lang)}</span>
          <button type="button" className="btn" onClick={() => onAdd(product)}>
            {t('shop.add')}
          </button>
        </div>
      </div>
    </div>
  );
}
