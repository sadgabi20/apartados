// Sección de fidelidad del negocio (lealtad v1).
// Una campaña activa por negocio: N visitas confirmadas → % de
// descuento sobre el anticipo de la siguiente cita. Solo el dueño la ve
// y la edita (mismo patrón que la sección de cuenta de pagos).
// En v1 el único tipo es % sobre el anticipo (el anticipo gratis quedó
// fuera): el formulario solo pide N y %.
"use client";

import { useEffect, useState } from "react";
import { apiErrorMessage } from "../lib/api-error";
import styles from "./landing/secondary.module.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export interface CampaignView {
  visitsRequired: number;
  rewardType: string;
  rewardPercent: number | null;
  active: boolean;
}

export default function LoyaltySection({ slug }: { slug: string }) {
  const [campaign, setCampaign] = useState<CampaignView | null>(null);
  const [loading, setLoading] = useState(true);
  const [visitsRequired, setVisitsRequired] = useState(3);
  const [rewardPercent, setRewardPercent] = useState(10);
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/businesses/${slug}/campaign`, {
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.campaign) {
        setCampaign(data.campaign);
        setVisitsRequired(data.campaign.visitsRequired);
        setRewardPercent(data.campaign.rewardPercent ?? 10);
        setActive(data.campaign.active);
      }
    } catch {
      // Sin conexión a la API: se muestra el formulario igual; el error
      // saldrá al guardar.
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // Solo al montar: se recarga tras guardar, no en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function save() {
    setError("");
    setSaved(false);
    if (!visitsRequired || visitsRequired < 1 || visitsRequired > 20) {
      setError("Las visitas deben ser entre 1 y 20.");
      return;
    }
    if (!rewardPercent || rewardPercent < 1 || rewardPercent > 90) {
      setError("El descuento debe ser entre 1% y 90%.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API}/businesses/${slug}/campaign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ visitsRequired, rewardPercent, active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(apiErrorMessage(data, "No se pudo guardar la campaña."));
        return;
      }
      setCampaign(data.campaign);
      setSaved(true);
    } catch {
      setError("No se pudo contactar a la API, inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className={styles.appSubtitle}>Cargando campaña…</p>;
  }

  return (
    <>
      {campaign ? (
        <p className={styles.kv}>
          Campaña:{" "}
          <span className={`${styles.chip} ${campaign.active ? styles.chipOk : ""}`}>
            {campaign.active ? "Activa" : "Pausada"}
          </span>{" "}
          — {campaign.visitsRequired} visitas confirmadas → {campaign.rewardPercent}% de descuento
          en el próximo anticipo.
        </p>
      ) : (
        <p>
          Aún no tienes campaña: tus clientes no acumulan visitas. Actívala con los valores de
          abajo.
        </p>
      )}
      <div className={styles.fieldRow}>
        <label className={styles.field}>
          Visitas para la recompensa
          <input
            className={styles.input}
            type="number"
            min={1}
            max={20}
            value={visitsRequired}
            onChange={(e) => setVisitsRequired(Number(e.target.value))}
          />
        </label>
        <label className={styles.field}>
          Descuento en el anticipo (%)
          <input
            className={styles.input}
            type="number"
            min={1}
            max={90}
            value={rewardPercent}
            onChange={(e) => setRewardPercent(Number(e.target.value))}
          />
        </label>
      </div>
      <label className={styles.field}>
        <span>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />{" "}
          Campaña activa
        </span>
      </label>
      <p className={styles.kv}>
        El descuento lo absorbe el negocio: el anticipo con descuento cae en tu cuenta.
      </p>
      {error && <p className={styles.error}>{error}</p>}
      <p className={styles.btnRow}>
        <button className={styles.btn} disabled={saving} onClick={save}>
          {saving ? "Guardando…" : "Guardar campaña"}
        </button>
      </p>
      {saved && <p className={`${styles.notice} ${styles.noticeOk}`}>Campaña guardada.</p>}
    </>
  );
}
