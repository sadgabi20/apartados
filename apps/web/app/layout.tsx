import { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: 'Apartados – El anticipo que confirma la cita'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "24px" }}>
        <Analytics />
        {children}
      </body>
    </html>
  );
}
