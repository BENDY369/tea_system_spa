import type { SupportLevel } from "../../../store/slices/personalizedTreatmentSlice"

// ── Niveles de apoyo DSM-5 ────────────────────────────────────────────────────

export const SOCIAL_COMMUNICATION_LEVELS: Record<SupportLevel, { label: string; description: string }> = {
  1: {
    label: "Nivel 1",
    description: "Requiere apoyo. Dificultades notables en la comunicación social sin apoyo.",
  },
  2: {
    label: "Nivel 2",
    description: "Requiere apoyo sustancial. Déficits marcados en comunicación social verbal y no verbal.",
  },
  3: {
    label: "Nivel 3",
    description: "Requiere apoyo muy sustancial. Déficits graves que limitan severamente la iniciativa social.",
  },
}

export const RESTRICTED_BEHAVIORS_LEVELS: Record<SupportLevel, { label: string; description: string }> = {
  1: {
    label: "Nivel 1",
    description: "Requiere apoyo. La inflexibilidad interfiere con el funcionamiento en uno o más contextos.",
  },
  2: {
    label: "Nivel 2",
    description: "Requiere apoyo sustancial. Inflexibilidad frecuente, evidente para el observador ocasional.",
  },
  3: {
    label: "Nivel 3",
    description: "Requiere apoyo muy sustancial. Inflexibilidad extrema que interfiere gravemente en todos los ámbitos.",
  },
}

export const SENSORY_PROFILE_OPTIONS: string[] = [
  "Hipersensibilidad auditiva",
  "Hipersensibilidad táctil",
  "Hipersensibilidad visual",
  "Hiposensibilidad al dolor",
  "Búsqueda de estimulación sensorial",
  "Selectividad alimentaria",
  "Dificultad con cambios de rutina",
  "Sensibilidad a olores",
]

export const SESSION_FREQUENCY_OPTIONS: string[] = [
  "1 vez por semana",
  "2 veces por semana",
  "3 veces por semana",
  "Diario",
  "Quincenal",
]
