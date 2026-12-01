// Formatea un ISO de fecha/hora para mostrarlo al cliente en español
// claro ("martes 1 de diciembre, 10:00"), en la zona horaria local del
// navegador. Nunca se muestra un ISO crudo al usuario.
export function formatCitaFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
