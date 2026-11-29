import Heading from "./Heading";
import styles from "./landing.module.css";

const benefits = [
  {
    accent: "main" as const,
    title: "Tu hora, bloqueada",
    body: "Cada cita apartada aparece en tu calendario de Google y nadie más puede tomar ese espacio.",
  },
  {
    accent: "secondary" as const,
    title: "El anticipo es el negocio",
    body: "Es tu compensación si el cliente no llega. La cita deja de ser una promesa y se vuelve un compromiso.",
  },
  {
    accent: "main" as const,
    title: "Pago por CoDi",
    body: "El anticipo se cobra con CoDi, el sistema de cobro digital de Banxico. Tu cliente paga desde la app de su banco.",
  },
];

/** "Un trato claro para los dos": tres ventajas con acento lateral. */
export default function Benefits() {
  return (
    <section className={styles.ventajas}>
      <div className={styles.ventajasWrap}>
        <Heading
          title="Un trato claro para los dos"
          subtitle="Sin sorpresas ni intermediarios raros. Esto es lo que pasa con tu dinero y con tu agenda."
        />
        <div className={styles.funciones}>
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className={`${styles.funcion} ${benefit.accent === "secondary" ? styles.funcionSecondary : ""}`}
            >
              <h3 className={styles.funcionTitle}>{benefit.title}</h3>
              <p className={styles.funcionBody}>{benefit.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
