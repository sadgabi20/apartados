-- Citas reclamables: vincula la cita al cliente que la confirma.
-- La cita manual del negocio (source=business, flujo por WhatsApp) nace
-- sin cuenta; el cliente la reclama en /confirmar con
-- POST /appointments/:id/claim (o se vincula al pagar con sesión).
-- Con customerUserId la cita aparece en el historial del cliente.
--
-- IF NOT EXISTS: la migración de lealtad v1 (PR #38, aún abierto) ya
-- aplicó esta misma columna en Supabase; así este deploy no rompe en
-- prod y en una base nueva la columna se crea aquí.
ALTER TABLE "Appointment" ADD COLUMN IF NOT EXISTS "customerUserId" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Appointment_customerUserId_idx" ON "Appointment"("customerUserId");
