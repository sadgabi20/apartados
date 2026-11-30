import { Playfair_Display, Libre_Caslon_Text } from "next/font/google";
import styles from "../components/landing/landing.module.css";
import Nav from "../components/landing/Nav";
import Hero from "../components/landing/Hero";
import Steps from "../components/landing/Steps";
import BusinessPills from "../components/landing/BusinessPills";
import Example from "../components/landing/Example";
import Benefits from "../components/landing/Benefits";
import CtaBanner from "../components/landing/CtaBanner";
import Footer from "../components/landing/Footer";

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

/** Landing de Apartados, port del diseño de Figma (design/landing-lead.svelte). */
export default function Home() {
  return (
    <div
      className={`${display.variable} ${bodyFont.variable} ${styles.landing}`}
    >
      <Nav />
      <main>
        <Hero />
        <Steps />
        <BusinessPills />
        <Example />
        <Benefits />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
