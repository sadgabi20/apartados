// Layout persistente del dueño (issue #49): OwnerNav arriba (selector
// rápido de negocio) + sidebar con las páginas del dashboard — Resumen,
// Generar cita, Ajustes del negocio y Ajustes generales. Sin lista de
// negocios: el selector sigue en la barra superior (decisión 2026-11-23).
// En móvil el sidebar se vuelve una fila horizontal deslizable.
"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import OwnerNav from "./owner-nav";
import PageShell from "./landing/PageShell";
import styles from "./owner-shell.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function OwnerShell({
  currentSlug,
  children,
}: {
  currentSlug?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [firstSlug, setFirstSlug] = useState<string | null>(null);

  // Sin slug explícito (p. ej. Ajustes generales), el sidebar apunta al
  // primer negocio del dueño para que Generar cita / Ajustes sigan a mano.
  useEffect(() => {
    if (currentSlug) return;
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.businesses?.[0]) setFirstSlug(d.businesses[0].slug);
      })
      .catch(() => undefined);
  }, [currentSlug]);

  const slug = currentSlug ?? firstSlug;
  const links = [
    { href: slug ? `/dashboard?slug=${slug}` : "/dashboard", label: "Resumen", active: pathname === "/dashboard" },
    ...(slug
      ? [
          { href: `/negocio/${slug}/cita`, label: "Generar cita", active: pathname === `/negocio/${slug}/cita` },
          {
            href: `/negocio/${slug}/ajustes`,
            label: "Ajustes del negocio",
            active: pathname === `/negocio/${slug}/ajustes`,
          },
        ]
      : []),
    { href: "/dashboard/ajustes", label: "Ajustes generales", active: pathname === "/dashboard/ajustes" },
  ];

  return (
    <PageShell showNav={false}>
      <OwnerNav currentSlug={slug ?? undefined} />
      <div className={styles.layout}>
        <nav className={styles.sidebar} aria-label="Secciones del dashboard">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`${styles.link} ${l.active ? styles.linkActive : ""}`}
              aria-current={l.active ? "page" : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className={styles.content}>{children}</div>
      </div>
    </PageShell>
  );
}
