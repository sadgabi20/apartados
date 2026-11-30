import Heading from "./Heading";
import styles from "./landing.module.css";

/**
 * "Un sábado en la barbería": ejemplo ilustrativo con los datos del demo
 * (Corte + barba, 60 min, sábado 11:00, CoDi, $50 MXN anticipo).
 *
 * Nota: en el export de Figma las tres filas del calendario dicen "10:00"
 * (artefacto del export). Las horas aquí se tomaron de la captura de la
 * landing completa: 10:00 libre, 10:30 reservado, 11:00 libre.
 */
const calendarRows = [
  { time: "10:00", booked: false },
  { time: "10:30", booked: true },
  { time: "11:00", booked: false },
];

export default function Example() {
  return (
    <section className={styles.ejemplo}>
      <div className={styles.ejemploPanel}>
        <div className={styles.ejemploWrap}>
          <Heading
            invert
            title="Un sábado en la barbería"
            subtitle="Así se ve una cita apartada, del lado del cliente y del lado del negocio. El ejemplo es ilustrativo."
          />
          <div className={styles.ejemploCards}>
            <div className={styles.citaCard}>
              <div>
                <h3 className={styles.citaTitle}>Corte + barba</h3>
                <p className={styles.citaBusiness}>Barbería Don Chuy</p>
              </div>
              <div className={styles.citaRows}>
                <div className={styles.citaRow}>
                  <span>Duración</span>
                  <span>60 minutos</span>
                </div>
                <div className={styles.citaRow}>
                  <span>Día y hora</span>
                  <span>Sábado 11:00</span>
                </div>
                <div className={styles.citaRow}>
                  <span>Pago del anticipo</span>
                  <span>CoDi</span>
                </div>
              </div>
              <div className={styles.citaRow}>
                <span>Anticipo</span>
                <span>$50 MXN</span>
              </div>
            </div>
            <div className={styles.calendarCard}>
              <h3 className={styles.calendarTitle}>Calendario de Don Chuy</h3>
              <div className={styles.calendarRows}>
                {calendarRows.map((row) => (
                  <div key={row.time} className={styles.calendarRow}>
                    <span className={styles.calendarTime}>{row.time}</span>
                    {row.booked ? (
                      <div
                        className={`${styles.slotBox} ${styles.slotBoxBooked}`}
                      >
                        <span>Corte + barba</span>
                        <span className={styles.slotBoxSub}>
                          Anticipo pagado. Hora bloqueada.
                        </span>
                      </div>
                    ) : (
                      <div className={styles.slotBox}>Libre</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <a href="/b/barberia-demo" className={styles.demoLink}>
            Probar la reserva demo: Barbería Demo — Corte + barba, $50 MXN →
          </a>
        </div>
      </div>
    </section>
  );
}
