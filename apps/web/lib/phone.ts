// Teléfono con código de país (issue #45): selector con México (+52)
// por defecto, validación por longitud nacional y guardado en formato
// internacional (+52 + 10 dígitos). La web no depende de
// @apartados/shared, así que la normalización de la API
// (packages/shared/src/schemas.ts, normalizePhone) va duplicada a
// propósito, igual que isValidClabe: ambas deben aceptar lo mismo.

export interface PhoneCountry {
  /** Código de marcación internacional, con + (p. ej. "+52"). */
  code: string;
  /** Siglas ISO del país (p. ej. "MX"), para la etiqueta compacta. */
  iso: string;
  /** Bandera emoji del país. */
  flag: string;
  country: string;
  /** Dígitos del número nacional: exactos o [mínimo, máximo]. */
  digits: number | [number, number];
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "+52", iso: "MX", flag: "🇲🇽", country: "México", digits: 10 },
  { code: "+1", iso: "US", flag: "🇺🇸", country: "Estados Unidos / Canadá", digits: 10 },
  { code: "+57", iso: "CO", flag: "🇨🇴", country: "Colombia", digits: 10 },
  { code: "+54", iso: "AR", flag: "🇦🇷", country: "Argentina", digits: 10 },
  { code: "+56", iso: "CL", flag: "🇨🇱", country: "Chile", digits: 9 },
  { code: "+51", iso: "PE", flag: "🇵🇪", country: "Perú", digits: 9 },
  { code: "+593", iso: "EC", flag: "🇪🇨", country: "Ecuador", digits: 9 },
  { code: "+502", iso: "GT", flag: "🇬🇹", country: "Guatemala", digits: 8 },
  { code: "+503", iso: "SV", flag: "🇸🇻", country: "El Salvador", digits: 8 },
  { code: "+504", iso: "HN", flag: "🇭🇳", country: "Honduras", digits: 8 },
  { code: "+505", iso: "NI", flag: "🇳🇮", country: "Nicaragua", digits: 8 },
  { code: "+506", iso: "CR", flag: "🇨🇷", country: "Costa Rica", digits: 8 },
  { code: "+507", iso: "PA", flag: "🇵🇦", country: "Panamá", digits: 8 },
  { code: "+34", iso: "ES", flag: "🇪🇸", country: "España", digits: 9 },
  { code: "+55", iso: "BR", flag: "🇧🇷", country: "Brasil", digits: [10, 11] },
];

export const DEFAULT_PHONE_CODE = "+52";

/** Etiqueta compacta del selector: bandera, siglas y código (🇲🇽 MX +52). */
export function phoneCountryLabel(country: PhoneCountry): string {
  return `${country.flag} ${country.iso} ${country.code}`;
}

export function phoneCountry(code: string): PhoneCountry {
  return (
    PHONE_COUNTRIES.find((c) => c.code === code) ??
    PHONE_COUNTRIES.find((c) => c.code === DEFAULT_PHONE_CODE)!
  );
}

/** Máximo de dígitos nacionales que acepta el input para ese código. */
export function maxNationalDigits(code: string): number {
  const { digits } = phoneCountry(code);
  return Array.isArray(digits) ? digits[1] : digits;
}

/**
 * Error de validación en español, o null si el número es válido para
 * ese código de país. `national` puede traer espacios: se cuentan
 * solo los dígitos.
 */
export function phoneError(code: string, national: string): string | null {
  const onlyDigits = national.replace(/\D/g, "");
  if (!onlyDigits) return "Escribe tu teléfono.";
  const { digits } = phoneCountry(code);
  if (Array.isArray(digits)) {
    if (onlyDigits.length < digits[0] || onlyDigits.length > digits[1]) {
      return `El teléfono debe tener entre ${digits[0]} y ${digits[1]} dígitos.`;
    }
    return null;
  }
  if (onlyDigits.length !== digits) {
    return `El teléfono debe tener ${digits} dígitos.`;
  }
  return null;
}

/** Formato internacional que se guarda: código + dígitos, sin espacios. */
export function toInternational(code: string, national: string): string {
  return `${code}${national.replace(/\D/g, "")}`;
}

/**
 * Parte un teléfono ya guardado en código + número nacional para
 * prellenar el selector. Acepta el formato internacional nuevo
 * (+52…) y los guardados antes de este cambio (10 dígitos sueltos,
 * con espacios o con el 52 pegado). Si el código no está en la lista,
 * cae a +52 con los últimos 10 dígitos: es lo mejor que se puede
 * hacer con datos viejos sin perder el número.
 */
export function parseStoredPhone(stored: string): { code: string; national: string } {
  const trimmed = stored.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    // El código conocido más largo que sea prefijo gana (+593 antes que +5…).
    const match = [...PHONE_COUNTRIES]
      .sort((a, b) => b.code.length - a.code.length)
      .find((c) => trimmed.startsWith(c.code));
    if (match) {
      return { code: match.code, national: digits.slice(match.code.length - 1) };
    }
    return { code: DEFAULT_PHONE_CODE, national: digits.slice(-10) };
  }
  if (digits.length === 12 && digits.startsWith("52")) {
    return { code: "+52", national: digits.slice(2) };
  }
  if (digits.length === 11 && digits.startsWith("1")) {
    return { code: "+1", national: digits.slice(1) };
  }
  return { code: DEFAULT_PHONE_CODE, national: digits };
}
