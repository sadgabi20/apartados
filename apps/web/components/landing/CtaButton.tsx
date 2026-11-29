import styles from "./landing.module.css";

export type CtaVariant = "accent" | "secondary" | "light";

const variantClass: Record<CtaVariant, string> = {
  accent: styles.ctaAccent,
  secondary: styles.ctaSecondary,
  light: styles.ctaLight,
};

/** Botón principal de la landing. Variantes del componente CTA de Figma. */
export default function CtaButton({
  href,
  variant = "accent",
  children,
}: {
  href: string;
  variant?: CtaVariant;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className={`${styles.cta} ${variantClass[variant]}`}>
      {children}
    </a>
  );
}
