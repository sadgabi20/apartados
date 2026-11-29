import styles from "./landing.module.css";

/**
 * Logo real de Apartados (header-logo.svg, diseñado por Axel):
 * marca + wordmark en un solo asset, servido desde /public.
 * Lo usan el nav y el footer de la landing.
 */
export default function Logo() {
  return (
    <span className={styles.logo}>
      <img
        className={styles.logoImg}
        src="/header-logo.svg"
        alt="Apartados"
        width={982}
        height={188}
      />
    </span>
  );
}
