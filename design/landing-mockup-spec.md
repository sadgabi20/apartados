# Landing mockup — spec

- **Archivo:** `design/landing-mockup.html` (un solo archivo, CSS embebido, sin frameworks ni imágenes externas; el logo es SVG inline)
- **Estado:** mockup, no está conectado a la app. La landing en producción sigue siendo `apps/web/app/page.tsx` (hoy solo un h1 + enlaces). Llevarlo a Next.js es un paso aparte, después del PR #12.
- **Fecha:** 2026-11-26. Pedido por Axel tras el reset de tokens de las 09:45 CST: mockup de la landing basado en el header que diseñó y mandó por chat.

## Base

- Header de Axel: fondo crema, "Apartados" en serifa negra, tagline "El anticipo que confirma la cita", marca de dos piezas (naranja/terracota + rosa) separadas por una franja blanca diagonal, y sello "Participa del HACKATÓN MÉXICO".
- Paleta pedida por Axel: crema `#F7F1E5`, terracota `#C2703D`, oliva/salvia `#7A7E46`, marrón oscuro `#3B2F2F`.
- Tipografías: Fraunces (títulos) + Lora (cuerpo), desde Google Fonts.

## Decisiones aplicadas (del feedback al header)

1. El sello del hackatón no va como parte del header en tipo condensado pesado: quedó como distintivo pequeño, en serifa, arriba del logo.
2. La franja blanca diagonal del logo quedó más cerrada (8 px, paralela) para que las dos piezas se lean como una sola marca.

## Secciones

1. Hero: "Tu hora apartada, tu cliente seguro." + CTA "Apartar una cita" → `/b/barberia-demo` y enlace "Soy un negocio" → `/login`.
2. Cómo funciona, en 3 pasos: elige tu hora → apártala con CoDi → llega a tu cita.
3. Para quién es: barberías, dentistas, talleres, uñas, tatuajes.
4. Ejemplo real: Barbería Demo, corte + barba 60 min, anticipo $50 MXN.
5. Confianza: pago por CoDi (Banxico, sin comisión, Apartados no toca el dinero), Google Calendar como fuente de verdad, sin plantones (el hueco se libera si no se paga).
6. Cierre + footer simple, con mención a Hackatón México 2026 y apartados.app.

## Pendiente (decisión de Axel)

- Revisar el mockup y decir qué cambiar antes de pasarlo a `apps/web/app/page.tsx`.
- El pitch dice $100 de anticipo y la demo $50: el mockup usa $50, alineado con la demo. Si confirma $100, se cambia el precio aquí y en la demo juntos.
