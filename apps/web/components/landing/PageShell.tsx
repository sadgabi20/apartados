import { Playfair_Display, Libre_Caslon_Text } from "next/font/google";
import styles from "./landing.module.css";
import Nav from "./Nav";
import Footer from "./Footer";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-display",
});

const bodyFont = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-body",
});

/**
 * Envoltorio para páginas secundarias (términos, privacidad, login) y de
 * la app (reserva, confirmar, dashboard, negocio, onboarding) con el
 * diseño de la landing: fuentes + tokens + Nav + Footer, sin duplicar
 * definiciones. La clase .landing también compensa el padding de 24px que
 * el layout global pone en <body>. La clase .shell hace que el contenido
 * cubra al menos el viewport completo, con el footer pegado abajo en
 * páginas cortas.
 */
export default function PageShell({ showNav = true, children }: { showNav?: boolean, children: React.ReactNode }) {
  return (
    <div
      className={`${display.variable} ${bodyFont.variable} ${styles.landing} ${styles.shell}`}
    >
      {showNav && <Nav />}
      <main>{children}</main>
      <Footer />
    </div>
  );
}
