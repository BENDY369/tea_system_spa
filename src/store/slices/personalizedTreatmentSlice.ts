import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

// ── Tipos ──────────────────────────────────────────────────────────────────────

export type SupportLevel = 1 | 2 | 3

export type WeekDay = "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes" | "Sábado" | "Domingo"

export interface AutismDiagnosis {
  socialCommunicationLevel: SupportLevel
  restrictedBehaviorsLevel: SupportLevel
  sensoryProfile: string[]
  diagnosisDate: string
  diagnosingProfessional: string
  observations: string
}

// Un bloque del cronograma: día de la semana + hora en que el paciente debe
// cumplir una actividad concreta del tratamiento, y cuánto dura esa sesión.
export interface TreatmentScheduleItem {
  id: string
  day: WeekDay
  time: string // formato "HH:MM"
  activity: string
  durationMinutes: number
  notes?: string
}

export interface PersonalizedTreatment {
  id: string
  patientId: string
  patientName: string
  patientAge: number
  diagnosis: AutismDiagnosis
  title: string
  description: string
  goals: string[]
  strategies: string[]
  sessionFrequency: string
  startDate: string
  // Cronograma semanal generado a partir de las estrategias/objetivos: qué día,
  // a qué hora y por cuánto tiempo debe cumplirse cada actividad del tratamiento.
  schedule: TreatmentScheduleItem[]
  // Duración total estimada del tratamiento, en semanas.
  durationWeeks: number
  status: "active" | "paused" | "completed"
  doctorName: string
  createdAt: string
  updatedAt: string
}

interface PersonalizedTreatmentsState {
  treatments: PersonalizedTreatment[]
  loading: boolean
  error: string | null
}

const initialState: PersonalizedTreatmentsState = {
  treatments: [],
  loading: false,
  error: null,
}

const personalizedTreatmentsSlice = createSlice({
  name: "personalizedTreatments",
  initialState,
  reducers: {
    setPersonalizedTreatments: (state, action: PayloadAction<PersonalizedTreatment[]>) => {
      state.treatments = action.payload
    },
    addPersonalizedTreatment: (state, action: PayloadAction<PersonalizedTreatment>) => {
      state.treatments.push(action.payload)
      localStorage.setItem("personalizedTreatments", JSON.stringify(state.treatments))
    },
    updatePersonalizedTreatment: (state, action: PayloadAction<PersonalizedTreatment>) => {
      const index = state.treatments.findIndex((t) => t.id === action.payload.id)
      if (index !== -1) {
        state.treatments[index] = action.payload
        localStorage.setItem("personalizedTreatments", JSON.stringify(state.treatments))
      }
    },
    deletePersonalizedTreatment: (state, action: PayloadAction<string>) => {
      state.treatments = state.treatments.filter((t) => t.id !== action.payload)
      localStorage.setItem("personalizedTreatments", JSON.stringify(state.treatments))
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const {
  setPersonalizedTreatments,
  addPersonalizedTreatment,
  updatePersonalizedTreatment,
  deletePersonalizedTreatment,
  setLoading,
  setError,
} = personalizedTreatmentsSlice.actions

export default personalizedTreatmentsSlice.reducer
