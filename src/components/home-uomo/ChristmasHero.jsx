import Image from 'next/image';
import styles from './ChristmasHero.module.css';

export default function ChristmasHero({ lang }) {
  const spanish = lang === 'es';

  return (
    <section className={styles.hero}>
      <div className={styles.photo}>
        <Image src="/slider/navidad.webp" alt="" fill priority unoptimized />
      </div>
      <div className={styles.copy}>
        <p>{spanish ? 'Navidad en Dosalga' : 'Christmas at Dosalga'}</p>
        <div className={styles.tagline}>
          {spanish ? 'El arte de' : 'The art of'}{' '}
          <em>{spanish ? 'regalar' : 'giving'}</em>
        </div>
        <a href="#catalog">
          {spanish ? 'Ver ideas de regalo' : 'Explore gift ideas'}
          <i aria-hidden="true" className="bi bi-arrow-down" />
        </a>
      </div>
    </section>
  );
}
