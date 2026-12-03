// Pacientes asignados al terapeuta (rol doctor).
// Se guardan en el navegador con la clave "doctorPatients"; la primera vez se cargan los pacientes de ejemplo.

export interface AreaProgress {
  area: string
  current: number
  goal: number
}

export interface DoctorPatient {
  id: string
  name: string
  age: number
  dateOfBirth: string
  gender: string
  diagnosis: string
  startDate: string
  lastSession: string
  nextSession: string
  progress: number
  status: "active" | "inactive"
  sessionsCompleted: number
  caregiver: string
  relationship: string
  phone: string
  email: string
  address: string
  allergies: string[]
  medications: string[]
  previousTherapies: string[]
  notes: string
  areas: AreaProgress[]
}

export const DOCTOR_PATIENTS_KEY = "doctorPatients"

const areas = (c: number, s: number, p: number, a: number): AreaProgress[] => [
  { area: "Comunicación", current: c, goal: Math.min(100, c + 8) },
  { area: "Habilidades sociales", current: s, goal: Math.min(100, s + 8) },
  { area: "Procesamiento sensorial", current: p, goal: Math.min(100, p + 10) },
  { area: "Autonomía personal", current: a, goal: Math.min(100, a + 6) },
]

export const DEFAULT_DOCTOR_PATIENTS: DoctorPatient[] = [
  {
    id: "1", name: "Juan Pérez", age: 7, dateOfBirth: "2019-02-11", gender: "masculino", diagnosis: "TEA Nivel 1",
    startDate: "2024-01-10", lastSession: "2024-12-14", nextSession: "2024-12-18", progress: 78, status: "active", sessionsCompleted: 24,
    caregiver: "María García", relationship: "Madre", phone: "+591 70123456", email: "familia.perez@email.com",
    address: "Av. América #123, La Paz", allergies: ["Polen"], medications: [], previousTherapies: ["Terapia de lenguaje"],
    notes: "Responde bien a rutinas estructuradas y a los apoyos visuales.", areas: areas(78, 72, 65, 80),
  },
  {
    id: "2", name: "Miguel Rodríguez", age: 8, dateOfBirth: "2018-06-03", gender: "masculino", diagnosis: "TEA Nivel 1",
    startDate: "2024-03-20", lastSession: "2024-12-13", nextSession: "2024-12-17", progress: 65, status: "active", sessionsCompleted: 18,
    caregiver: "Rosa Mamani", relationship: "Madre", phone: "+591 71234567", email: "familia.rodriguez@email.com",
    address: "Calle Landaeta #45, Sopocachi, La Paz", allergies: [], medications: [], previousTherapies: ["Terapia ocupacional"],
    notes: "Necesita anticipación ante cambios de actividad.", areas: areas(62, 58, 70, 68),
  },
  {
    id: "3", name: "Ana Torres", age: 6, dateOfBirth: "2020-01-22", gender: "femenino", diagnosis: "TEA Nivel 1",
    startDate: "2024-02-05", lastSession: "2024-12-15", nextSession: "2024-12-19", progress: 85, status: "active", sessionsCompleted: 28,
    caregiver: "Carlos Torres", relationship: "Padre", phone: "+591 72345678", email: "familia.torres@email.com",
    address: "Av. Busch #890, Miraflores, La Paz", allergies: ["Lactosa"], medications: [], previousTherapies: [],
    notes: "Muy participativa en actividades con música.", areas: areas(88, 80, 82, 90),
  },
  {
    id: "4", name: "Laura Fernández", age: 5, dateOfBirth: "2021-04-30", gender: "femenino", diagnosis: "TEA Nivel 1",
    startDate: "2024-04-05", lastSession: "2024-12-12", nextSession: "2024-12-16", progress: 72, status: "active", sessionsCompleted: 20,
    caregiver: "Patricia Choque", relationship: "Madre", phone: "+591 73456789", email: "familia.fernandez@email.com",
    address: "Zona Sur, Calacoto calle 21, La Paz", allergies: [], medications: [], previousTherapies: ["Estimulación temprana"],
    notes: "Sensibilidad a ruidos fuertes; preferir sesiones en ambiente tranquilo.", areas: areas(70, 66, 74, 78),
  },
]

export const loadDoctorPatients = (): DoctorPatient[] => {
  try {
    const raw = localStorage.getItem(DOCTOR_PATIENTS_KEY)
    if (raw) return JSON.parse(raw) as DoctorPatient[]
  } catch {
    /* datos dañados: se vuelve a la lista inicial */
  }
  return [...DEFAULT_DOCTOR_PATIENTS]
}

export const saveDoctorPatients = (list: DoctorPatient[]) => {
  try {
    localStorage.setItem(DOCTOR_PATIENTS_KEY, JSON.stringify(list))
  } catch {
    /* sin almacenamiento disponible */
  }
}

export const getDoctorPatient = (id: string): DoctorPatient | undefined =>
  loadDoctorPatients().find((p) => p.id === id)

/** Datos que llegan del formulario de registro de pacientes */
export interface RegisteredPatientInput {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  age: number
  gender: string
  severityLevel: number
  contactInfo: { phone: string; email: string; address: string }
  familyInfo: { primaryCaregiver: string; relationship: string; phone: string; email: string }
  medicalHistory: { allergies: string[]; medications: string[]; previousTherapies: string[]; notes: string }
  enrollmentDate: string
}

/** Agrega a "Mis pacientes" un niño registrado por el terapeuta */
export const addDoctorPatient = (p: RegisteredPatientInput): DoctorPatient => {
  const nuevo: DoctorPatient = {
    id: p.id,
    name: `${p.firstName} ${p.lastName}`.trim(),
    age: p.age,
    dateOfBirth: p.dateOfBirth,
    gender: p.gender,
    diagnosis: `TEA Nivel ${p.severityLevel}`,
    startDate: p.enrollmentDate,
    lastSession: "",
    nextSession: "",
    progress: 0,
    status: "active",
    sessionsCompleted: 0,
    caregiver: p.familyInfo.primaryCaregiver,
    relationship: p.familyInfo.relationship,
    phone: p.familyInfo.phone || p.contactInfo.phone,
    email: p.familyInfo.email || p.contactInfo.email,
    address: p.contactInfo.address,
    allergies: p.medicalHistory.allergies,
    medications: p.medicalHistory.medications,
    previousTherapies: p.medicalHistory.previousTherapies,
    notes: p.medicalHistory.notes,
    areas: areas(0, 0, 0, 0).map((a) => ({ ...a, goal: 50 })),
  }
  const list = loadDoctorPatients()
  list.push(nuevo)
  saveDoctorPatients(list)
  return nuevo
}
