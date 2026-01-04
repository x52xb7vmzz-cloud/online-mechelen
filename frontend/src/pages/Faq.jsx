import { useI18n } from '../state/LangContext.jsx';
import { useSettings } from '../state/SettingsContext.jsx';

export default function Faq() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const items = settings.faq || [];

  return (
    <section className="section">
      <div className="container narrow">
        <h2>{t('faq.title')}</h2>
        <div className="faq-list">
          {items.map((item) => (
            <div key={item.question_nl} className="faq-item">
              <h4>{lang === 'fr' ? item.question_fr : item.question_nl}</h4>
              <p>{lang === 'fr' ? item.answer_fr : item.answer_nl}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
