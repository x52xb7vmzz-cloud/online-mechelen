import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGet } from '../api.js';
import { useI18n } from '../state/LangContext.jsx';
import { useCart } from '../state/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { lang, t } = useI18n();
  const { addItem } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  const category = searchParams.get('category') || '';

  useEffect(() => {
    apiGet(`/api/categories?lang=${lang}`).then((data) => setCategories(data.categories || []));
  }, [lang]);

  useEffect(() => {
    const query = new URLSearchParams();
    query.set('lang', lang);
    if (category) {
      query.set('category', category);
    }
    if (search) {
      query.set('search', search);
    }

    apiGet(`/api/products?${query.toString()}`).then((data) => setProducts(data.products || []));
  }, [lang, category, search]);

  const activeLabel = useMemo(() => {
    if (!category) {
      return t('shop.categoryAll');
    }
    const match = categories.find((item) => item.slug === category);
    return match ? match.name : t('shop.categoryAll');
  }, [category, categories, t]);

  const handleCategory = (event) => {
    const value = event.target.value;
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete('category');
    } else {
      next.set('category', value);
    }
    setSearchParams(next);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h2>{t('shop.title')}</h2>
          <p className="muted">{activeLabel}</p>
        </div>
        <div className="shop-filters">
          <input
            type="search"
            placeholder={t('shop.search')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={category} onChange={handleCategory}>
            <option value="">{t('shop.categoryAll')}</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={() =>
                addItem({
                  id: product.id,
                  name: product.name,
                  priceCents: product.priceCents,
                  imageUrl: product.imageUrl
                })
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
