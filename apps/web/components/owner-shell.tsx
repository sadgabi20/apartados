// Layout persistente del dueño (issue #49, ajuste de layout tras probar
// el PR #60): sidebar de altura completa con iconos y etiquetas, tipo
// Brevo en estructura (la identidad crema/terroso y serif es la de
// Apartados). La sidebar es desplegable en ambas plataformas: en
// desktop se colapsa a un riel de solo iconos y en móvil se esconde
// fuera de pantalla y se abre como drawer con el botón hamburguesa.
// El selector rápido de negocio vive arriba de la navegación en la
// sidebar; el header queda limpio, solo con el botón de despliegue
// (OwnerNav). Sin lista de negocios en el resumen (decisión 2026-11-23).
"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import OwnerNav from "./owner-nav";
import PageShell from "./landing/PageShell";
import styles from "./owner-shell.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const COLLAPSED_KEY = "apartados:sidebar-colapsada";

// Iconos SVG inline, trazo simple en currentColor (sin librería nueva).
function Icon({ d }: { d: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {d}
    </svg>
  );
}

const ICONS = {
  resumen: (
    <Icon
      d={
        <>
          <path d="M4 11.5 12 4l8 7.5" />
          <path d="M6.5 10v9.5h11V10" />
          <path d="M10 19.5v-5h4v5" />
        </>
      }
    />
  ),
  cita: (
    <Icon
      d={
        <>
          <rect x="4" y="5.5" width="16" height="15" rx="2" />
          <path d="M4 10h16" />
          <path d="M8.5 3.5v4M15.5 3.5v4" />
          <path d="M12 13v4M10 15h4" />
        </>
      }
    />
  ),
  negocio: (
    <Icon
      d={
        <>
          <path d="M4.5 9.5 6 4h12l1.5 5.5" />
          <path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 5.1 0 2.6 2.6 0 0 0 4.7 1.2V20h-15V10.7A2.6 2.6 0 0 0 4.5 9.5Z" />
          <path d="M9.5 20v-5h5v5" />
        </>
      }
    />
  ),
  ajustes: (
    <Icon
      d={
        <>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" />
        </>
      }
    />
  ),
  cerrar: (
    <Icon
      d={
        <>
          <path d="M6 6l12 12M18 6L6 18" />
        </>
      }
    />
  ),
};

export default function OwnerShell({
  currentSlug,
  children,
}: {
  currentSlug?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [businesses, setBusinesses] = useState<{ id: string; slug: string; name: string }[]>([]);
  // Colapso en desktop (riel de iconos) y drawer en móvil. El estado
  // inicial es expandido/cerrado para que el render del servidor y el
  // primer render del cliente coincidan; la preferencia guardada se
  // aplica ya montado el componente.
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      // Sin localStorage (modo privado estricto) el colapso vive en memoria.
    }
  }, []);

  // Al navegar, el drawer móvil se cierra solo.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Escape cierra el drawer y, mientras está abierto, el fondo no scrollea.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  // Negocios del dueño para el selector de la sidebar. Sin slug
  // explícito (p. ej. Ajustes), la navegación apunta al primer negocio
  // para que Generar cita / Gestionar negocio sigan a mano.
  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.businesses) setBusinesses(d.businesses);
      })
      .catch(() => undefined);
  }, []);

  function toggleSidebar() {
    // El mismo botón: en móvil abre/cierra el drawer; en desktop
    // colapsa/expande a riel de iconos. El corte coincide con el CSS.
    if (window.matchMedia("(max-width: 900px)").matches) {
      setDrawerOpen((v) => !v);
    } else {
      setCollapsed((v) => {
        try {
          window.localStorage.setItem(COLLAPSED_KEY, v ? "0" : "1");
        } catch {
          // Ver arriba: sin persistencia no pasa nada.
        }
        return !v;
      });
    }
  }

  const slug = currentSlug ?? businesses[0]?.slug;
  const activeBusiness = businesses.find((b) => b.slug === slug);
  const links = [
    {
      href: slug ? `/dashboard?slug=${slug}` : "/dashboard",
      label: "Resumen",
      icon: ICONS.resumen,
      active: pathname === "/dashboard",
    },
    ...(slug
      ? [
          {
            href: `/negocio/${slug}/cita`,
            label: "Generar cita",
            icon: ICONS.cita,
            active: pathname === `/negocio/${slug}/cita`,
          },
          {
            href: `/negocio/${slug}/ajustes`,
            label: "Gestionar negocio",
            icon: ICONS.negocio,
            active: pathname === `/negocio/${slug}/ajustes`,
          },
        ]
      : []),
    {
      href: "/dashboard/ajustes",
      label: "Ajustes",
      icon: ICONS.ajustes,
      active: pathname === "/dashboard/ajustes",
    },
  ];

  return (
    <PageShell showNav={false}>
      <div className={styles.shell}>
        <aside
          className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""} ${
            drawerOpen ? styles.drawerOpen : ""
          }`}
          aria-label="Secciones del dashboard"
        >
          <div className={styles.brandRow}>
            <a href="/dashboard" className={styles.brand} title="Apartados">
              Apartados
            </a>
            <button
              type="button"
              className={styles.closeDrawer}
              onClick={() => setDrawerOpen(false)}
              aria-label="Cerrar menú"
            >
              {ICONS.cerrar}
            </button>
          </div>
          {businesses.length > 0 && (
            <div className={styles.switcherWrap}>
              <label className={styles.switcher}>
                <span className={styles.switcherLabel}>Negocio</span>
                <select
                  value={slug ?? ""}
                  onChange={(e) => {
                    // Cambiar de negocio conserva la sección actual (#49).
                    const next = e.target.value;
                    const section = pathname.endsWith("/cita")
                      ? `/negocio/${next}/cita`
                      : pathname.endsWith("/ajustes") && pathname.startsWith("/negocio/")
                        ? `/negocio/${next}/ajustes`
                        : `/dashboard?slug=${next}`;
                    setDrawerOpen(false);
                    router.push(section);
                  }}
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              {/* En el riel de iconos el selector se reduce a la inicial
                  del negocio; al tocarla la sidebar se expande. */}
              <button
                type="button"
                className={styles.switcherAvatar}
                onClick={() => setCollapsed(false)}
                title={activeBusiness ? `Negocio: ${activeBusiness.name}` : "Negocio"}
                aria-label={
                  activeBusiness
                    ? `Negocio actual: ${activeBusiness.name}. Expandir para cambiar`
                    : "Expandir para elegir negocio"
                }
              >
                {(activeBusiness?.name ?? "?").trim().charAt(0).toUpperCase()}
              </button>
            </div>
          )}
          <nav className={styles.nav}>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`${styles.link} ${l.active ? styles.linkActive : ""}`}
                aria-current={l.active ? "page" : undefined}
                title={collapsed ? l.label : undefined}
                aria-label={l.label}
              >
                <span className={styles.linkIcon}>{l.icon}</span>
                <span className={styles.linkLabel}>{l.label}</span>
              </a>
            ))}
          </nav>
        </aside>
        <button
          type="button"
          className={`${styles.backdrop} ${drawerOpen ? styles.backdropVisible : ""}`}
          onClick={() => setDrawerOpen(false)}
          aria-label="Cerrar menú"
          tabIndex={drawerOpen ? 0 : -1}
        />
        <div className={styles.mainColumn}>
          <OwnerNav
            onToggleSidebar={toggleSidebar}
            sidebarExpanded={drawerOpen || !collapsed}
          />
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </PageShell>
  );
}
