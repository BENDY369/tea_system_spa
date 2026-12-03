"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setPersonalizedTreatments } from "../../store/slices/personalizedTreatmentSlice"
import {
  Users,
  ClipboardList,
  Clock,
  TrendingUp,
  Stethoscope,
  CalendarClock,
  Bell,
  ChevronRight,
  AlertTriangle,
  Info,
  Sparkles,
  Plus,
} from "lucide-react"

// ── Tipos ──────────────────────────────────────────────────────────────────────

type PatientStatus = "on-track" | "needs-attention" | "excellent"
type SessionStatus = "pending" | "done"

interface RecentPatient {
  id: string
  name: string
  age: number
  lastSession: string
  nextSession: string
  progress: number
  status: PatientStatus
}

interface TodaySession {
  id: string
  patientName: string
  time: string
  type: string
  status: SessionStatus
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase()

const formatDate = (iso: string) => {
  const [, m, d] = iso.split("-")
  return `${d}/${m}`
}

const STATUS_CONFIG: Record<PatientStatus, { label: string; bar: string; bg: string; text: string; border: string }> = {
  "excellent":       { label: "Excelente",        bar: "#1D9E75", bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  "on-track":        { label: "En seguimiento",   bar: "#0B3D91", bg: "bg-blue-50",  text: "text-blue-800",  border: "border-blue-200"  },
  "needs-attention": { label: "Requiere atención", bar: "#BA7517", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
}

const AVATAR_COLORS: { bg: string; text: string }[] = [
  { bg: "#EBF3FD", text: "#0C447C" },
  { bg: "#FEF3E2", text: "#633806" },
  { bg: "#E3F5EE", text: "#085041" },
  { bg: "#F3F0FD", text: "#3C3489" },
]

// ── Componente ─────────────────────────────────────────────────────────────────

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { treatments: personalizedTreatments } = useSelector((state: RootState) => state.personalizedTreatments)

  useEffect(() => {
    const saved = localStorage.getItem("personalizedTreatments")
    if (saved) {
      dispatch(setPersonalizedTreatments(JSON.parse(saved)))
    }
  }, [dispatch])

  const [stats] = useState({
    myPatients:          8,
    pendingEvaluations:  3,
    activeSessionsToday: 2,
    avgProgress:         72,
  })

  const [recentPatients] = useState<RecentPatient[]>([
    { id: "1", name: "Juan Pérez",       age: 7, lastSession: "2024-12-14", nextSession: "2024-12-18", progress: 78, status: "on-track"        },
    { id: "2", name: "Miguel Rodríguez", age: 8, lastSession: "2024-12-13", nextSession: "2024-12-17", progress: 65, status: "needs-attention"  },
    { id: "3", name: "Ana Torres",       age: 6, lastSession: "2024-12-15", nextSession: "2024-12-19", progress: 85, status: "excellent"        },
  ])

  const [todaySessions] = useState<TodaySession[]>([
    { id: "1", patientName: "Juan Pérez",      time: "10:00 AM", type: "Terapia individual", status: "pending" },
    { id: "2", patientName: "Laura Fernández", time: "2:00 PM",  type: "Evaluación",         status: "pending" },
  ])

  const STAT_CARDS = [
    {
      label:  "Mis pacientes",
      value:  stats.myPatients,
      icon:   <Users size={18} />,
      accent: "before:bg-[#0B3D91]",
      iconBg: "bg-blue-50",
      iconCl: "text-[#0B3D91]",
      sub:    "asignados",
    },
    {
      label:  "Evaluaciones pendientes",
      value:  stats.pendingEvaluations,
      icon:   <ClipboardList size={18} />,
      accent: "before:bg-[#BA7517]",
      iconBg: "bg-amber-50",
      iconCl: "text-[#BA7517]",
      sub:    "esta semana",
    },
    {
      label:  "Sesiones hoy",
      value:  stats.activeSessionsToday,
      icon:   <Clock size={18} />,
      accent: "before:bg-[#1D9E75]",
      iconBg: "bg-green-50",
      iconCl: "text-[#1D9E75]",
      sub:    "programadas",
    },
    {
      label:  "Progreso promedio",
      value:  `${stats.avgProgress}%`,
      icon:   <TrendingUp size={18} />,
      accent: "before:bg-[#534AB7]",
      iconBg: "bg-purple-50",
      iconCl: "text-[#534AB7]",
      sub:    "de mis pacientes",
    },
  ]

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Stethoscope size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Panel del Terapeuta</p>
            <p className="text-white/50 text-xs mt-0.5">Mente Activa · La Paz, Bolivia</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-white/60 bg-white/10 border border-white/10 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            En línea
          </span>
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white text-xs font-medium">
            DR
          </div>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-6">

        {/* Bienvenida */}
        <div>
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-1">bienvenido/a</p>
          <p className="text-sm text-gray-500">Aquí está el resumen de sus pacientes y actividades del día.</p>
        </div>

        {/* ── Tratamiento personalizado ── */}
        <div className="bg-[#0B3D91] rounded-xl p-6 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/5" />
          <div className="absolute -right-2 -bottom-10 w-24 h-24 rounded-full bg-white/5" />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Tratamiento personalizado</p>
                <p className="text-white/60 text-xs mt-1 max-w-md">
                  Registra el diagnóstico de TEA de un paciente (niveles de apoyo DSM-5 y perfil sensorial) y crea
                  un plan de tratamiento individual que aparecerá directamente en su perfil.
                </p>
                {personalizedTreatments.length > 0 && (
                  <p className="text-white/50 text-[11px] mt-2">
                    {personalizedTreatments.length} tratamiento{personalizedTreatments.length !== 1 ? "s" : ""} personalizado{personalizedTreatments.length !== 1 ? "s" : ""} creado{personalizedTreatments.length !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => navigate("/doctor/treatment/personalized")}
              className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2.5 transition-colors flex-shrink-0"
            >
              <Plus size={15} /> Crear tratamiento personalizado
            </button>
          </div>
        </div>

        {/* ── Tarjetas de estadísticas ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((card) => (
            <div
              key={card.label}
              className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden
                before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl
                ${card.accent}`}
            >
              <div className={`w-9 h-9 rounded-lg ${card.iconBg} ${card.iconCl} flex items-center justify-center mb-3`}>
                {card.icon}
              </div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{card.value}</p>
              <p className="text-xs text-gray-500 mt-1">{card.label}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Fila central: sesiones + pacientes ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Sesiones de hoy */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <CalendarClock size={15} className="text-gray-400" />
                <h3 className="text-sm font-medium text-gray-800">Sesiones de hoy</h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-medium">
                {todaySessions.length} sesiones
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="p-3.5 bg-gray-50 border border-gray-100 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-gray-800">{session.time}</span>
                    <span className="text-[11px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-full font-medium">
                      Pendiente
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">{session.patientName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{session.type}</p>
                </div>
              ))}
            </div>

            <button className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-[#0B3D91] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              Ver agenda completa <ChevronRight size={14} />
            </button>
          </div>

          {/* Pacientes recientes */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Users size={15} className="text-gray-400" />
                <h3 className="text-sm font-medium text-gray-800">Mis pacientes recientes</h3>
              </div>
            </div>

            <div className="space-y-0 divide-y divide-gray-50">
              {recentPatients.map((patient, i) => {
                const sc  = STATUS_CONFIG[patient.status]
                const av  = AVATAR_COLORS[i % AVATAR_COLORS.length]
                return (
                  <div key={patient.id} className="py-4 flex items-center gap-4">
                    {/* Avatar */}
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0"
                      style={{ backgroundColor: av.bg, color: av.text }}
                    >
                      {initials(patient.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-gray-800">{patient.name}</p>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${sc.bg} ${sc.text} ${sc.border}`}>
                          {sc.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {patient.age} años · Próxima sesión: {formatDate(patient.nextSession)}
                      </p>
                    </div>

                    {/* Progreso */}
                    <div className="w-28 flex-shrink-0">
                      <div className="flex justify-between mb-1">
                        <span className="text-[11px] text-gray-400">Progreso</span>
                        <span className="text-[11px] font-medium text-gray-700">{patient.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${patient.progress}%`, backgroundColor: sc.bar }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <button className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
              Ver todos los pacientes <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* ── Alertas y recordatorios ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <Bell size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Alertas y recordatorios</h3>
          </div>
          <div className="space-y-3">

            <div className="flex gap-3 p-3.5 bg-amber-50 border border-amber-100 rounded-lg">
              <AlertTriangle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">Evaluación trimestral pendiente</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  Miguel Rodríguez requiere evaluación de progreso esta semana.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-3.5 bg-blue-50 border border-blue-100 rounded-lg">
              <Info size={15} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">Reunión con padres programada</p>
                <p className="text-xs text-blue-600 mt-0.5">
                  Reunión con padres de Juan Pérez el 20/12/2024 a las 3:00 PM.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}
