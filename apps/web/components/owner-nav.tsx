// Barra superior del dueño (issue #49): header limpio, solo el botón
// para desplegar/colapsar la sidebar. El selector de negocio vive en
// la sidebar (OwnerShell) y la cuenta/sesión en la sección Ajustes.
"use client";

import styles from "./owner-nav.module.css";

export default function OwnerNav({
  onToggleSidebar,
  sidebarExpanded,
}: {
  // En móvil abre el drawer y en desktop colapsa a riel de iconos;
  // lo decide el shell según el ancho.
  onToggleSidebar?: () => void;
  sidebarExpanded?: boolean;
}) {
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
      </div>
    </header>
  );
}
