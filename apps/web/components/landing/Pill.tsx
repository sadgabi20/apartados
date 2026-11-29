import styles from "./landing.module.css";

export type PillAccent = "main" | "secondary" | "none";

const accentClass: Record<PillAccent, string> = {
  main: styles.pillMain,
  secondary: styles.pillSecondary,
  none: "",
};

/** Etiqueta redondeada de la sección de negocios. */
export default function Pill({
  label,
  accent = "none",
}: {
  label: string;
  accent?: PillAccent;
}) {
  return <span className={`${styles.pill} ${accentClass[accent]}`}>{label}</span>;
}
