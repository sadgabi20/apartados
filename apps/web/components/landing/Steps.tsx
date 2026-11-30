import Heading from "./Heading";
import styles from "./landing.module.css";

const steps = [
  {
    number: "1",
    accent: "accent" as const,
    title: "Elige su hora",
    body: "Ve tus horarios libres y escoge el que le acomoda. Solo aparecen los espacios que de verdad tienes disponibles.",
  },
  {
    number: "2",
    accent: "secondary" as const,
    title: "Aparta con un anticipo",
    body: "Paga un monto pequeño por CoDi desde la app de su banco. Ese pago confirma la cita al instante.",
  },
  {
    number: "3",
    accent: "accent" as const,
    title: "Llega con su cita confirmada",
    body: "La hora ya está bloqueada en tu calendario de Google. Él llega tranquilo y tú sabes que viene.",
  },
];

/** "Así de sencillo es apartar": tres pasos en tarjetas. */
export default function Steps() {
  return (
    <section className={styles.sequencia}>
      <div className={styles.stepsWrap}>
        <Heading
          title="Así de sencillo es apartar"
          subtitle="Tres pasos para el cliente, cero mensajes de ida y vuelta para ti."
        />
        <div className={styles.cards}>
          {steps.map((step) => (
            <article key={step.number} className={styles.card}>
              <div className={styles.cardHead}>
                <span
                  className={`${styles.num} ${step.accent === "secondary" ? styles.numSecondary : styles.numAccent}`}
                >
                  {step.number}
                </span>
                <h3 className={styles.cardTitle}>{step.title}</h3>
              </div>
              <p className={styles.cardBody}>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
