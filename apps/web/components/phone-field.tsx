// Campo de teléfono con selector de código de país (issue #45):
// México (+52) por defecto, solo dígitos en el número nacional y
// tope de longitud según el país. La validación y el formato
// internacional viven en lib/phone.ts; este componente solo captura.
// Se usa en la reserva pública (/b/[slug]) y en el registro de
// cliente (/cliente).
"use client";

import {
  PHONE_COUNTRIES,
  maxNationalDigits,
  phoneCountry,
} from "../lib/phone";
import styles from "./landing/secondary.module.css";

interface PhoneFieldProps {
  /** Etiqueta visible del campo ("Tu teléfono" por defecto). */
  label?: string;
  /** Código de país seleccionado, p. ej. "+52". */
  code: string;
  /** Número nacional, solo dígitos. */
  national: string;
  onChange: (code: string, national: string) => void;
}

export default function PhoneField({
  label = "Tu teléfono",
  code,
  national,
  onChange,
}: PhoneFieldProps) {
  const country = phoneCountry(code);
  const digits = country.digits;
  const expected = Array.isArray(digits) ? `${digits[0]}–${digits[1]}` : `${digits}`;
  return (
    <label className={styles.field}>
      {label}
      <span className={styles.phoneRow}>
        <select
          className={`${styles.input} ${styles.phoneCode}`}
          aria-label="Código de país"
          value={code}
          onChange={(e) => {
            const nextCode = e.target.value;
            // Al cambiar de país, el número se recorta al nuevo tope.
            onChange(nextCode, national.slice(0, maxNationalDigits(nextCode)));
          }}
        >
          {PHONE_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.country} {c.code}
            </option>
          ))}
        </select>
        <input
          className={`${styles.input} ${styles.phoneNumber}`}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={`${expected} dígitos`}
          value={national}
          onChange={(e) =>
            onChange(
              code,
              e.target.value.replace(/\D/g, "").slice(0, maxNationalDigits(code)),
            )
          }
        />
      </span>
    </label>
  );
}
