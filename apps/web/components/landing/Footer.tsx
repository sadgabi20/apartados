import Logo from "./Logo";
import styles from "./landing.module.css";

/**
 * Pie de página. Conserva los links a /privacidad y /terminos del PR #20
 * (materiales para la verificación de Google) y el acceso de negocio a /login.
 */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerWrap}>
        <Logo />
        <p className={styles.footerTagline}>El anticipo que confirma la cita</p>
        <p className={styles.footerCopy}>apartados · © 2026</p>
        <nav className={styles.footerLinks} aria-label="Enlaces del pie">
          <a href="/privacidad">Aviso de Privacidad</a>
          <a href="/terminos">Términos y Condiciones</a>
          <a href="/login">¿Eres el negocio? Entrar con Google</a>
        </nav>
      </div>
    </footer>
  );
}
