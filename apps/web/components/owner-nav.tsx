// Navegación persistente del dueño (auth Fase 2, diseño §6(b) y §10).
// NO es una lista de negocios: es un selector rápido para cambiar de
// negocio, y la gestión (crear otro negocio) vive en el menú de ajustes.
// Se usa en /dashboard y en /negocio/[slug]. La web NUNCA toca Pey ni
// Google directo: solo llama a apps/api.
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./owner-nav.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

interface MeBusiness {
  id: string;
  slug: string;
  name: string;
  agendaVisibility: "public" | "private";
  calendarConnected: boolean;
}

interface Me {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  businesses: MeBusiness[];
}

export default function OwnerNav({
  currentSlug,
  onToggleSidebar,
  sidebarExpanded,
}: {
  currentSlug?: string;
  // Botón hamburguesa/colapso de la sidebar (issue #49): en móvil abre
  // el drawer y en desktop colapsa a riel de iconos; lo decide el shell.
  onToggleSidebar?: () => void;
  sidebarExpanded?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setMe(d);
      })
      .catch(() => undefined);
  }, []);

  async function logout() {
    await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" }).catch(
      () => undefined,
    );
    router.replace("/");
  }

  const selected = currentSlug ?? me?.businesses[0]?.slug ?? "";

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        {onToggleSidebar && (
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={onToggleSidebar}
            aria-label="Mostrar u ocultar el menú"
            aria-expanded={sidebarExpanded}
          >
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
              <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
              <path d="M9.5 4.5v15" />
            </svg>
          </button>
        )}
        {me && me.businesses.length > 0 && (
          <label className={styles.switcher}>
            Negocio:{" "}
            <select
              value={selected}
              onChange={(e) => {
                // Cambiar de negocio conserva la sección actual (issue #49).
                const section = pathname.endsWith("/cita")
                  ? `/negocio/${e.target.value}/cita`
                  : pathname.endsWith("/ajustes") && pathname.startsWith("/negocio/")
                    ? `/negocio/${e.target.value}/ajustes`
                    : `/dashboard?slug=${e.target.value}`;
                router.push(section);
              }}
            >
              {me.businesses.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className={styles.spacer} />
        <div className={styles.settings}>
          <button className={styles.settingsBtn} onClick={() => setSettingsOpen((v) => !v)}>
            Ajustes
          </button>
          {settingsOpen && (
            <div className={styles.menu}>
              {me && <p>{me.user.name ?? me.user.email}</p>}
              <p>
                <a href="/dashboard/ajustes">Ajustes generales</a>
              </p>
              <p>
                <a href="/onboarding">Crear otro negocio</a>
              </p>
              <p>
                <button onClick={logout}>Cerrar sesión</button>
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
