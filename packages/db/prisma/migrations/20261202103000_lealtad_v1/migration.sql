-- Lealtad v1 — cuentas de clientes (solo lo básico): teléfono del
-- cliente, vínculo cita↔cliente, campaña por negocio y registro de
-- recompensas usadas. El progreso es derivado (citas confirmed desde
-- la última redemption), sin tabla de progreso.
-- Escrito a mano siguiendo el diseño y las convenciones de Prisma 5 para
-- PostgreSQL (mismo estilo que las migraciones anteriores).
--
-- Aplicar con `prisma migrate deploy --schema prisma/schema.prisma`
-- sobre Supabase DESPUÉS del merge, antes de que la API con este cambio
-- atienda tráfico (las rutas de lealtad consultan estas tablas; sin
-- ellas, GET/POST dan 500). La demo queda con su campaña por defecto
-- (10% tras 3 visitas) por el seed de la API, no por esta migración.

-- AlterTable
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN "customerUserId" TEXT;
ALTER TABLE "Appointment" ADD COLUMN "discountAmount" INTEGER;

-- CreateTable
CREATE TABLE "LoyaltyCampaign" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "visitsRequired" INTEGER NOT NULL,
    "rewardType" TEXT NOT NULL,
    "rewardPercent" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LoyaltyCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoyaltyRedemption" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "customerUserId" TEXT NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "rewardType" TEXT NOT NULL,
    "amountDiscounted" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoyaltyRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LoyaltyCampaign_businessId_key" ON "LoyaltyCampaign"("businessId");

-- CreateIndex
CREATE UNIQUE INDEX "LoyaltyRedemption_appointmentId_key" ON "LoyaltyRedemption"("appointmentId");

-- CreateIndex
CREATE INDEX "LoyaltyRedemption_customerUserId_idx" ON "LoyaltyRedemption"("customerUserId");

-- CreateIndex
CREATE INDEX "Appointment_customerUserId_idx" ON "Appointment"("customerUserId");

-- AddForeignKey
ALTER TABLE "LoyaltyCampaign" ADD CONSTRAINT "LoyaltyCampaign_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoyaltyRedemption" ADD CONSTRAINT "LoyaltyRedemption_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "LoyaltyCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoyaltyRedemption" ADD CONSTRAINT "LoyaltyRedemption_customerUserId_fkey" FOREIGN KEY ("customerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoyaltyRedemption" ADD CONSTRAINT "LoyaltyRedemption_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_customerUserId_fkey" FOREIGN KEY ("customerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
