import { useI18n } from '../state/LangContext.jsx';

export default function About() {
  const { t } = useI18n();

  return (
    <section className="section">
      <div className="container narrow">
        <h2>{t('about.title')}</h2>
        <p>{t('about.body')}</p>
        <div className="about-panel">
          <h3>OnLine Mechelen</h3>
          <p>{t('about.extra')}</p>
        </div>
      </div>
    </section>
  );
}
