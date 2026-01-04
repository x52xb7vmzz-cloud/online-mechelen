import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGet } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { useCart } from '../state/CartContext.jsx';
import { formatMoney } from '../utils.js';

export default function Product() {
  const { id } = useParams();
  const { lang, t } = useI18n();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    apiGet(`/api/products/${id}?lang=${lang}`).then((data) => setProduct(data.product));
  }, [id, lang]);

  if (!product) {
    return null;
  }

  return (
    <section className="section">
      <div className="container product-detail">
        <div className="product-image large">
          <img src={product.imageUrl || '/images/storefront-placeholder.svg'} alt={product.name} />
        </div>
        <div>
          <Link to="/shop" className="back-link">
            &lt;- {t('product.back')}
          </Link>
          <h2>{product.name}</h2>
          <p className="muted">{product.categoryName || ''}</p>
          <p className="price-lg">{formatMoney(product.priceCents, lang)}</p>
          <p>{product.description}</p>
          <button
            type="button"
            className="btn primary"
            onClick={() =>
              addItem({
                id: product.id,
                name: product.name,
                priceCents: product.priceCents,
                imageUrl: product.imageUrl
              })
            }
          >
            {t('shop.add')}
          </button>
        </div>
      </div>
    </section>
  );
}
