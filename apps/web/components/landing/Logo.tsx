import { useId } from "react";
import styles from "./landing.module.css";

/**
 * Logo de Apartados: marca SVG recreada del header diseñado por Axel
 * (ver design/landing-mockup.html) + wordmark en serif.
 */
export default function Logo() {
  const id = useId();
  const naranja = `naranja-${id}`;
  const rosa = `rosa-${id}`;

  return (
    <span className={styles.logo}>
      <svg
        className={styles.logoMark}
        viewBox="0 0 200 92"
        role="img"
        aria-label="Logo de Apartados"
      >
        <defs>
          <linearGradient id={naranja} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D97E3F" />
            <stop offset="1" stopColor="#C2703D" />
          </linearGradient>
          <linearGradient id={rosa} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E89A90" />
            <stop offset="1" stopColor="#DD7A6E" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${naranja})`}
          d="M16 12 L92 12 L52 80 L16 80 Q6 80 6 70 L6 22 Q6 12 16 12 Z"
        />
        <path
          fill={`url(#${rosa})`}
          d="M100 12 L184 12 Q194 12 194 22 L194 70 Q194 80 184 80 L60 80 Z"
        />
      </svg>
      <span className={styles.logoWord}>Apartados</span>
    </span>
  );
}
