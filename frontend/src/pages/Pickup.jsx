import { useI18n } from '../state/LangContext.jsx';
import { useSettings } from '../state/SettingsContext.jsx';

export default function Pickup() {
  const { lang, t } = useI18n();
  const { settings } = useSettings();
  const pickup = settings.pickup || {};

  const title = lang === 'fr' ? pickup.title_fr : pickup.title_nl;
  const body = lang === 'fr' ? pickup.body_fr : pickup.body_nl;
  const steps = lang === 'fr' ? pickup.steps_fr : pickup.steps_nl;

  return (
    <section className="section">
      <div className="container pickup-grid">
        <div>
          <h2>{title || t('pickup.title')}</h2>
          <p>{body || t('pickup.intro')}</p>
          <div className="note">{t('pickup.note')}</div>
        </div>
        <div className="pickup-steps">
          {(steps || []).map((step, index) => (
            <div key={step} className="step-card">
              <span className="step-index">0{index + 1}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
