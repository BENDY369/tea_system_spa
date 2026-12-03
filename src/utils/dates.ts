// Manejo de fechas en la zona horaria local (Bolivia, UTC-4).
// Una fecha "YYYY-MM-DD" se interpreta como día local y no como medianoche UTC,
// así no se muestra un día antes.

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Convierte un texto de fecha a Date respetando la zona horaria local. */
export const parseDate = (value: string): Date => {
  if (DATE_ONLY.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
};

/** Formato dd/mm/aaaa (es-BO). Devuelve "—" si no hay fecha válida. */
export const fmtDate = (value?: string | null): string => {
  if (!value) return "—";
  const d = parseDate(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("es-BO");
};

/** Fecha de hoy en formato YYYY-MM-DD según la hora local. */
export const todayLocal = (): string => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};
