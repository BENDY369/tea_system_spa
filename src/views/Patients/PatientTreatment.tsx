"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setPersonalizedTreatments } from "../../store/slices/personalizedTreatmentSlice"
import { setPatients } from "../../store/slices/patientSlice"
import { initialPatientsData } from "../../utils/data/other"
import { useAuth } from "../../context/AuthContext"
import {
  Stethoscope, CalendarDays, Clock, MessageSquare, ChevronRight, Home, Users, Moon,
  Sparkles, Target, ListChecks, Ear, CalendarClock, CalendarCheck,
} from "lucide-react"
import { addWeeksToDate } from "../Doctors/PersonalizedTreatment/scheduleGenerator"
import type { WeekDay } from "../../store/slices/personalizedTreatmentSlice"
import TreatmentCalendar from "./TreatmentCalendar"
import { fmtDate } from "../../utils/dates"


// Orden de los días de la semana para agrupar el cronograma.
const DAY_ORDER: WeekDay[] = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

// Paciente de respaldo para el modo demo, usado solo si la cuenta con la que
// se inició sesión no coincide por correo con ningún registro de paciente.
const FALLBACK_PATIENT_ID = "patient-1"

const STATUS_LABEL: Record<string, string> = {
  active: "Activo",
  paused: "Pausado",
  completed: "Completado",
}

export default function PatientTreatment() {
  const dispatch = useDispatch()
  const { user } = useAuth()
  const { treatments: personalizedTreatments } = useSelector((state: RootState) => state.personalizedTreatments)
  const { patients } = useSelector((state: RootState) => state.patients)

  useEffect(() => {
    const saved = localStorage.getItem("personalizedTreatments")
    if (saved) {
      dispatch(setPersonalizedTreatments(JSON.parse(saved)))
    }

    const savedPatients = localStorage.getItem("patients")
    if (savedPatients) {
      dispatch(setPatients(JSON.parse(savedPatients)))
    } else {
      dispatch(setPatients(initialPatientsData))
      localStorage.setItem("patients", JSON.stringify(initialPatientsData))
    }
  }, [dispatch])

  // Vincula la sesión del paciente que inició sesión con su registro real por
  // correo electrónico; si aún no hay esa vinculación (cuenta demo), cae al
  // paciente de respaldo para no dejar la vista vacía.
  const currentPatient =
    patients.find(
      (p) =>
        (user?.email && p.contactInfo.email.toLowerCase() === user.email.toLowerCase()) ||
        (user?.email && p.familyInfo.email.toLowerCase() === user.email.toLowerCase()),
    ) ?? patients.find((p) => p.id === FALLBACK_PATIENT_ID)

  // Solo se muestra el tratamiento personalizado creado para este paciente,
  // no el resto de planes de tratamiento generales del sistema.
  const myPersonalizedTreatment = personalizedTreatments.find((t) => t.patientId === currentPatient?.id)

  const [treatmentInfo] = useState({
    doctorName:         "Dr. María González",
    doctorInitials:     "MG",
    startDate:          "2024-01-10",
    nextSession:        "18/12/2024",
    sessionsCompleted:  24,
    totalSessions:      40,
  })

  const [treatmentPlan] = useState({
    objectives: [
      { id: "1", title: "Mejorar habilidades de comunicación",  description: "Aumentar vocabulario y capacidad de expresión",   progress: 82, status: "on-track"       },
      { id: "2", title: "Desarrollar habilidades sociales",     description: "Aprender a interactuar con otros niños",          progress: 75, status: "on-track"       },
      { id: "3", title: "Integración sensorial",                description: "Mejorar tolerancia a diferentes estímulos",       progress: 68, status: "needs-attention" },
    ],
    upcomingSessions: [
      { id: "1", date: "2024-12-18", time: "10:00 AM", type: "Terapia Individual",      duration: "45 min" },
      { id: "2", date: "2024-12-20", time: "2:00 PM",  type: "Terapia Grupal",          duration: "60 min" },
      { id: "3", date: "2024-12-22", time: "10:00 AM", type: "Evaluación de Progreso",  duration: "30 min" },
    ],
    recommendations: [
      { id: "1", title: "Practicar en casa",    description: "Realizar ejercicios de comunicación 15 minutos diarios",       icon: <Home  size={20} /> },
      { id: "2", title: "Juego interactivo",    description: "Jugar con otros niños al menos 3 veces por semana",           icon: <Users size={20} /> },
      { id: "3", title: "Rutina de sueño",      description: "Mantener horarios regulares de descanso",                     icon: <Moon  size={20} /> },
    ],
  })

  const sessionPct = Math.round((treatmentInfo.sessionsCompleted / treatmentInfo.totalSessions) * 100)

  return (
    <div className="min-h-screen bg-[#F0F4FF]">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <Stethoscope size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mi tratamiento</p>
          <p className="text-white/50 text-xs mt-0.5">Información sobre tu plan de tratamiento</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-5xl mx-auto space-y-5">

        {/* ── Tratamiento personalizado ── */}
        {myPersonalizedTreatment && (
          <div className="bg-white border-2 border-[#0B3D91] rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Sparkles size={16} className="text-[#0B3D91]" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#0B3D91] uppercase tracking-widest">Tratamiento personalizado</p>
                  <h3 className="text-sm font-semibold text-gray-800 mt-0.5">{myPersonalizedTreatment.title}</h3>
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full font-medium flex-shrink-0">
                {STATUS_LABEL[myPersonalizedTreatment.status]}
              </span>
            </div>

            {myPersonalizedTreatment.description && (
              <p className="text-xs text-gray-500 mb-4 leading-relaxed">{myPersonalizedTreatment.description}</p>
            )}

            {/* Diagnóstico */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg font-medium">
                <Sparkles size={12} /> Comunicación social · Nivel {myPersonalizedTreatment.diagnosis.socialCommunicationLevel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-100 rounded-lg font-medium">
                <Ear size={12} /> Conductas restringidas · Nivel {myPersonalizedTreatment.diagnosis.restrictedBehaviorsLevel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg font-medium">
                <CalendarClock size={12} /> {myPersonalizedTreatment.sessionFrequency}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Objetivos */}
              {myPersonalizedTreatment.goals.length > 0 && (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Target size={13} className="text-[#0B3D91]" />
                    <p className="text-xs font-semibold text-gray-700">Objetivos</p>
                  </div>
                  <ul className="space-y-1.5">
                    {myPersonalizedTreatment.goals.map((g, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[#0B3D91] mt-1.5 flex-shrink-0" /> {g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Estrategias */}
              {myPersonalizedTreatment.strategies.length > 0 && (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <ListChecks size={13} className="text-[#0B3D91]" />
                    <p className="text-xs font-semibold text-gray-700">Estrategias</p>
                  </div>
                  <ul className="space-y-1.5">
                    {myPersonalizedTreatment.strategies.map((s, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[#0B3D91] mt-1.5 flex-shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Cronograma del tratamiento: lista + calendario */}
            {myPersonalizedTreatment.schedule && myPersonalizedTreatment.schedule.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <CalendarCheck size={13} className="text-[#0B3D91]" />
                      <p className="text-xs font-semibold text-gray-700">Cronograma a seguir</p>
                    </div>
                    {myPersonalizedTreatment.durationWeeks > 0 && (
                      <span className="text-[11px] px-2.5 py-1 bg-white border border-gray-200 rounded-full text-gray-600 font-medium">
                        Duración: {myPersonalizedTreatment.durationWeeks} semanas · Fin estimado: {fmtDate(addWeeksToDate(myPersonalizedTreatment.startDate, myPersonalizedTreatment.durationWeeks))}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {[...myPersonalizedTreatment.schedule]
                      .sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day) || a.time.localeCompare(b.time))
                      .map((item) => (
                        <div key={item.id} className="flex items-center gap-3 bg-white border border-gray-100 rounded-lg p-3">
                          <div className="w-16 flex-shrink-0 text-center">
                            <p className="text-[11px] font-semibold text-[#0B3D91] uppercase">{item.day}</p>
                            <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
                              <Clock size={10} /> {item.time}
                            </p>
                          </div>
                          <div className="w-px self-stretch bg-gray-100" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-800">{item.activity}</p>
                            {item.notes && <p className="text-[11px] text-gray-400 mt-0.5">{item.notes}</p>}
                          </div>
                          <span className="text-[11px] text-gray-500 flex-shrink-0 bg-gray-50 border border-gray-100 rounded-full px-2 py-1">
                            {item.durationMinutes} min
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <TreatmentCalendar
                  schedule={myPersonalizedTreatment.schedule}
                  startDate={myPersonalizedTreatment.startDate}
                  durationWeeks={myPersonalizedTreatment.durationWeeks}
                />
              </div>
            )}

            <p className="text-[11px] text-gray-400 mt-4">
              Diagnosticado el {fmtDate(myPersonalizedTreatment.diagnosis.diagnosisDate)} por {myPersonalizedTreatment.diagnosis.diagnosingProfessional || "el equipo terapéutico"} · Inicio del tratamiento: {fmtDate(myPersonalizedTreatment.startDate)}
            </p>
          </div>
        )}

        {/* ── Terapeuta + resumen ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Terapeuta */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#0B3D91] flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
              {treatmentInfo.doctorInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800">{treatmentInfo.doctorName}</p>
              <p className="text-xs text-gray-400 mt-0.5">Terapeuta Principal</p>
              <button className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                <MessageSquare size={11} /> Enviar mensaje
              </button>
            </div>
          </div>

          {/* Sesiones */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-xs text-gray-400 mb-3">Sesiones completadas</p>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-2xl font-bold text-gray-800">{treatmentInfo.sessionsCompleted}</span>
              <span className="text-sm text-gray-400 mb-0.5">/ {treatmentInfo.totalSessions}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-[#0B3D91] rounded-full" style={{ width: `${sessionPct}%` }} />
            </div>
            <p className="text-xs text-gray-400">{sessionPct}% completado</p>
          </div>
        </div>

        {/* ── Estadísticas rápidas ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { emoji: "📅", label: "Inicio",          value: fmtDate(treatmentInfo.startDate)    },
            { emoji: "📊", label: "Progreso general", value: "78%"                               },
            { emoji: "⏰", label: "Próxima sesión",   value: treatmentInfo.nextSession           },
          ].map((item) => (
            <div key={item.label} className="bg-white border border-gray-100 rounded-2xl p-4 text-center">
              <div className="text-2xl mb-1">{item.emoji}</div>
              <p className="text-sm font-bold text-gray-800">{item.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>

        {/* ── Objetivos ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Mis objetivos</h3>
          <div className="space-y-4">
            {treatmentPlan.objectives.map((obj) => (
              <div key={obj.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{obj.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{obj.description}</p>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                    obj.status === "on-track"
                      ? "bg-green-50 text-green-800 border-green-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}>
                    {obj.status === "on-track" ? "En camino" : "Necesita atención"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0B3D91] rounded-full" style={{ width: `${obj.progress}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-700">{obj.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Próximas sesiones ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays size={15} className="text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-800">Próximas sesiones</h3>
          </div>
          <div className="space-y-3">
            {treatmentPlan.upcomingSessions.map((session) => (
              <div key={session.id} className="flex items-center gap-4 p-3.5 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="text-center w-10 flex-shrink-0">
                  <p className="text-xl font-bold text-[#0B3D91]">{session.date.split("-")[2]}</p>
                  <p className="text-[10px] text-gray-500">DIC</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{session.type}</p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                    <Clock size={10} /> {session.time} · {session.duration}
                  </p>
                </div>
                <button className="inline-flex items-center gap-1 text-xs font-medium text-[#0B3D91] bg-white border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">
                  Ver <ChevronRight size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── Recomendaciones ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Recomendaciones para casa</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {treatmentPlan.recommendations.map((rec) => (
              <div key={rec.id} className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 mb-3">
                  {rec.icon}
                </div>
                <p className="text-sm font-semibold text-gray-800 mb-1">{rec.title}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
