"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "../../components/landing/Logo";
import CtaButton from "../../components/landing/CtaButton";
import styles from "../../components/landing/secondary.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/** Formulario de login (client component): lee ?next y ?error de la URL. */
export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const error = params.get("error");
  const returnTo = next.startsWith("/") && !next.startsWith("//") ? next : "";
  const href = returnTo
    ? `${API}/auth/google?returnTo=${encodeURIComponent(returnTo)}`
    : `${API}/auth/google`;

  // Sesión ya iniciada: directo al destino pedido (?next válido) o al
  // dashboard si no hay destino (next ausente, vacío o inválido), sin
  // dejar /login en el historial. Sin sesión se muestra el login normal.
  // Mismo chequeo que el dashboard: GET /auth/me con la cookie de sesión.
  useEffect(() => {
    let cancelado = false;
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => {
        if (!cancelado && r.ok)
          router.replace(returnTo === "" ? "/dashboard" : returnTo);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [router, returnTo]);

  return (
    <div className={styles.login}>
      <div className={styles.loginCard}>
        <Logo />
        <h1 className={styles.loginTitle}>Iniciar Sesión</h1>
        <p className={styles.loginSubtitle}>
          Solo para dueños de negocio. Los clientes entran con su link de
          confirmación.
        </p>
        {error === "google" && (
          <p className={styles.loginError}>
            No se pudo completar el login con Google, inténtalo de nuevo.
          </p>
        )}
        {error === "state" && (
          <p className={styles.loginError}>
            La sesión de login expiró o no es válida, inténtalo de nuevo.
          </p>
        )}
        <div className={styles.loginCta}>
          <CtaButton href={href}>Entrar con Google</CtaButton>
        </div>
      </div>
    </div>
  );
}
