// Campaña de lealtad del negocio (lealtad v1).
// GET /businesses/:slug/campaign — la campaña actual (o null si no hay).
// POST /businesses/:slug/campaign — crea o actualiza la campaña (una por
// negocio). Solo el dueño; 404 si no existe el negocio, 403 si no es suyo.
// En v1 el único tipo es deposit_percent (% sobre el anticipo), así que
// el rewardType no se pide en el body: siempre es ese.
import type { FastifyInstance } from "fastify";
import { saveCampaignSchema } from "@apartados/shared";
import { isOriginAllowed, requireAuth, requireBusinessOwner } from "../middleware/auth";
import type { AppointmentStore } from "../store";

function publicCampaign(c: {
  visitsRequired: number;
  rewardType: string;
  rewardPercent: number | null;
  active: boolean;
}): {
  visitsRequired: number;
  rewardType: string;
  rewardPercent: number | null;
  active: boolean;
} {
  return {
    visitsRequired: c.visitsRequired,
    rewardType: c.rewardType,
    rewardPercent: c.rewardPercent,
    active: c.active,
  };
}

export function loyaltyRoutes(app: FastifyInstance, store: AppointmentStore) {
  app.get(
    "/businesses/:slug/campaign",
    { preHandler: [requireAuth(store), requireBusinessOwner(store)] },
    async (req) => {
      const business = req.business!;
      const campaign = await store.getCampaign(business.id);
      return { campaign: campaign ? publicCampaign(campaign) : null };
    },
  );

  app.post(
    "/businesses/:slug/campaign",
    { preHandler: [requireAuth(store), requireBusinessOwner(store)] },
    async (req, reply) => {
      const parsed = saveCampaignSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.status(400).send({ error: parsed.error.flatten() });
      }
      if (!isOriginAllowed(req)) {
        return reply.status(403).send({ error: "Origen no permitido" });
      }
      const business = req.business!;
      const campaign = await store.saveCampaign({
        businessId: business.id,
        visitsRequired: parsed.data.visitsRequired,
        rewardType: "deposit_percent",
        rewardPercent: parsed.data.rewardPercent,
        active: parsed.data.active,
      });
      return reply.status(201).send({ campaign: publicCampaign(campaign) });
    },
  );
}
