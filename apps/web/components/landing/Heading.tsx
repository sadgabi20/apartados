import styles from "./landing.module.css";

/** Título + subtítulo de sección. `invert` es para secciones con fondo oscuro. */
export default function Heading({
  title,
  subtitle,
  invert = false,
}: {
  title: string;
  subtitle: string;
  invert?: boolean;
}) {
  return (
    <div className={styles.heading}>
      <h2
        className={`${styles.headingTitle} ${invert ? styles.headingTitleInvert : ""}`}
      >
        {title}
      </h2>
      <p
        className={`${styles.headingSubtitle} ${invert ? styles.headingSubtitleInvert : ""}`}
      >
        {subtitle}
      </p>
    </div>
  );
}
