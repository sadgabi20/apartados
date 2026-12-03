// Lealtad v1 — lógica de progreso y recompensas (solo lo básico).
// El progreso es DERIVADO, sin contadores: visitas = citas `confirmed`
// del cliente en ese negocio desde su última redemption (o todas, si
// nunca usó una). La cita donde se usó la recompensa se creó antes que
// la redemption, así que no cuenta para el siguiente ciclo.
import type {
  AppointmentRecord,
  AppointmentStore,
  LoyaltyCampaignRecord,
  LoyaltyRedemptionRecord,
} from "../store";

export interface CustomerProgress {
  visits: number; // confirmadas desde la última redemption
  visitsRequired: number;
  rewardApplicable: boolean;
  lastRedemption: LoyaltyRedemptionRecord | null;
}

export interface ApplicableReward {
  campaignId: string;
  rewardType: string;
  rewardPercent: number;
  visits: number;
  visitsRequired: number;
  discountAmount: number; // MXN que se descuentan del anticipo
  effectiveAmount: number; // MXN a cobrar con el descuento
}

/** Visitas confirmadas del cliente en el negocio desde la última recompensa usada. */
export async function getCustomerProgress(
  store: AppointmentStore,
  businessId: string,
  customerUserId: string,
): Promise<CustomerProgress> {
  const campaign = await store.getCampaign(businessId);
  const redemptions = await store.listRedemptions(customerUserId, businessId);
  const lastRedemption = redemptions.length > 0 ? redemptions[redemptions.length - 1] : null;
  const appointments = await store.listAppointmentsByCustomer(customerUserId, businessId);
  const since = lastRedemption ? new Date(lastRedemption.createdAt).getTime() : 0;
  const visits = appointments.filter(
    (a) => a.status === "confirmed" && new Date(a.createdAt).getTime() > since,
  ).length;
  const visitsRequired = campaign?.visitsRequired ?? 0;
  return {
    visits,
    visitsRequired,
    rewardApplicable: !!campaign && campaign.active && visitsRequired > 0 && visits >= visitsRequired,
    lastRedemption,
  };
}

/**
 * ¿El cliente tiene una recompensa aplicable en este negocio, y cuánto
 * se descuenta de este anticipo? null = no hay campaña activa o aún no
 * llega a N visitas. El monto efectivo siempre es un entero positivo.
 */
export async function getApplicableReward(
  store: AppointmentStore,
  businessId: string,
  customerUserId: string,
  depositAmount: number,
): Promise<ApplicableReward | null> {
  const campaign = await store.getCampaign(businessId);
  if (!campaign || !campaign.active) return null;
  // En v1 solo existe deposit_percent (el anticipo gratis quedó fuera).
  if (campaign.rewardType !== "deposit_percent") return null;
  const percent = campaign.rewardPercent ?? 0;
  if (percent <= 0) return null;
  const { visits, visitsRequired, rewardApplicable } = await getCustomerProgress(
    store,
    businessId,
    customerUserId,
  );
  if (!rewardApplicable) return null;
  const discountAmount = Math.round((depositAmount * percent) / 100);
  const effectiveAmount = depositAmount - discountAmount;
  if (effectiveAmount <= 0) return null;
  return {
    campaignId: campaign.id,
    rewardType: campaign.rewardType,
    rewardPercent: percent,
    visits,
    visitsRequired,
    discountAmount,
    effectiveAmount,
  };
}

/**
 * Al confirmarse una cita con descuento, registra la redemption (y con
 * ella se reinicia el progreso). Idempotente: si el webhook llega dos
 * veces, la segunda no duplica nada (appointmentId único + chequeo previo).
 * La cita tiene que traer discountAmount (lo pone POST /payments).
 */
export async function recordRedemptionForConfirmedAppointment(
  store: AppointmentStore,
  appointment: AppointmentRecord,
): Promise<LoyaltyRedemptionRecord | null> {
  if (!appointment.customerUserId) return null;
  if (!appointment.discountAmount || appointment.discountAmount <= 0) return null;
  const existing = await store.getRedemptionByAppointmentId(appointment.id);
  if (existing) return existing;
  const campaign = await store.getCampaign(appointment.businessId);
  if (!campaign) return null;
  return store.createRedemption({
    campaignId: campaign.id,
    customerUserId: appointment.customerUserId,
    appointmentId: appointment.id,
    rewardType: campaign.rewardType,
    amountDiscounted: appointment.discountAmount,
  });
}

/** Resumen de lealtad de un cliente en un negocio (para /cliente/citas). */
export async function getBusinessLoyaltySummary(
  store: AppointmentStore,
  businessId: string,
  customerUserId: string,
): Promise<{
  campaign: LoyaltyCampaignRecord | null;
  visits: number;
  visitsRequired: number;
  rewardApplicable: boolean;
}> {
  const campaign = (await store.getCampaign(businessId)) ?? null;
  const progress = await getCustomerProgress(store, businessId, customerUserId);
  return {
    campaign,
    visits: progress.visits,
    visitsRequired: progress.visitsRequired,
    rewardApplicable: progress.rewardApplicable,
  };
}
