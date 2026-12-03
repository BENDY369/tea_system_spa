import type { TreatmentScheduleItem, WeekDay } from "../../../store/slices/personalizedTreatmentSlice"

export const WEEK_DAYS: WeekDay[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

// Días sugeridos según la frecuencia de sesiones elegida en el paso de plan de tratamiento.
const FREQUENCY_DAYS_MAP: Record<string, WeekDay[]> = {
  "1 vez por semana": ["Lunes"],
  "2 veces por semana": ["Lunes", "Jueves"],
  "3 veces por semana": ["Lunes", "Miércoles", "Viernes"],
  "Diario": ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
  "Quincenal": ["Lunes"],
}

const DEFAULT_TIME = "16:00"
const DEFAULT_DURATION_MIN = 45

/**
 * Genera un cronograma semanal sugerido a partir de la frecuencia de sesiones
 * y las estrategias/objetivos definidos por el profesional. Cada día sugerido
 * por la frecuencia recibe una actividad (rotando entre las estrategias), una
 * hora por defecto y una duración por defecto, todo editable después por el
 * profesional antes de guardar el tratamiento.
 */
export function generateSuggestedSchedule(
  sessionFrequency: string,
  strategies: string[],
  goals: string[],
): TreatmentScheduleItem[] {
  const days = FREQUENCY_DAYS_MAP[sessionFrequency] ?? ["Lunes"]
  const activities = strategies.filter((s) => s.trim() !== "")
  const fallbackActivities = goals.filter((g) => g.trim() !== "")
  const pool = activities.length > 0 ? activities : fallbackActivities.length > 0 ? fallbackActivities : ["Sesión de terapia"]

  return days.map((day, i) => ({
    id: `sch-${Date.now()}-${i}`,
    day,
    time: DEFAULT_TIME,
    activity: pool[i % pool.length],
    durationMinutes: DEFAULT_DURATION_MIN,
    notes: sessionFrequency === "Quincenal" ? "Cada 2 semanas" : "",
  }))
}

/**
 * Estima la duración total del tratamiento en semanas según la cantidad de
 * objetivos terapéuticos definidos. Es solo un punto de partida: el
 * profesional puede ajustarlo libremente.
 */
export function estimateDurationWeeks(goals: string[]): number {
  const validGoals = goals.filter((g) => g.trim() !== "")
  const base = 8
  const extraPerGoal = 2
  const weeks = base + Math.max(0, validGoals.length - 1) * extraPerGoal
  return Math.min(24, weeks)
}

export function addWeeksToDate(iso: string, weeks: number): string {
  if (!iso) return ""
  const d = new Date(iso)
  d.setDate(d.getDate() + weeks * 7)
  return d.toISOString().split("T")[0]
}

/** Convierte un "YYYY-MM-DD" a Date local (evita el desfase de un día que
 * ocurre al usar `new Date(iso)`, que interpreta la fecha como UTC). */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

// getDay() de JS: 0 = domingo ... 6 = sábado.
export const JS_DAY_TO_WEEKDAY: WeekDay[] = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

