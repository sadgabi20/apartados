import Logo from "./Logo";
import styles from "./landing.module.css";

/** Barra superior: logo + "Crear cuenta" hacia el onboarding. */
export default function Nav() {
  return (
    <header className={styles.nav}>
      <div className={styles.navWrap}>
        <a href="/" aria-label="Apartados — inicio">
          <Logo />
        </a>
        <a href="/onboarding" className={styles.crearCuenta}>
          Crear cuenta
        </a>
      </div>
    </header>
  );
}
