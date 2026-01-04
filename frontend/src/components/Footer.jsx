import { useI18n } from '../state/LangContext.jsx';
import { useSettings } from '../state/SettingsContext.jsx';

export default function Footer() {
  const { lang, t } = useI18n();
  const { settings } = useSettings();
  const store = settings.store || {};
  const hours = Array.isArray(store.hours) ? store.hours : [];
  const tagline = lang === 'fr' ? store.tagline_fr : store.tagline_nl;
  const pickupNote = lang === 'fr' ? store.pickup_note_fr : store.pickup_note_nl;

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <h3>OnLine</h3>
          <p className="muted">{tagline || ''}</p>
          <p className="muted">{pickupNote || ''}</p>
        </div>
        <div>
          <h4>{lang === 'fr' ? 'Adresse' : 'Adres'}</h4>
          <p>{store.address || 'Mechelen'}</p>
          <p>{store.city || ''}</p>
          <p>{store.phone || ''}</p>
          <p>{store.email || ''}</p>
        </div>
        <div>
          <h4>{lang === 'fr' ? 'Horaires' : 'Openingsuren'}</h4>
          <ul className="hours">
            {hours.map((slot) => (
              <li key={`${slot.day_nl}-${slot.open}`}>
                <span>{lang === 'fr' ? slot.day_fr : slot.day_nl}</span>
                <span>{slot.open && slot.close ? `${slot.open} - ${slot.close}` : slot.open}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>OnLine Mechelen</span>
        <span>{t('common.pickupOnly')}</span>
      </div>
    </footer>
  );
}
