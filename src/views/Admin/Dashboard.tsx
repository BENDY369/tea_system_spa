"use client"

import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "../../store"
import {
  Users,
  CheckCircle2,
  Cpu,
  Mail,
  TrendingUp,
  Minus,
  BarChart2,
  Activity,
  Bell,
  Sparkles,
  CalendarClock,
  Brain,
} from "lucide-react"

// ── Tipos internos ─────────────────────────────────────────────────────────────

interface StatCard {
  label: string
  value: string | number
  trend: string
  trendUp: boolean | null   // true = sube, false = baja, null = neutro
  icon: React.ReactNode
  accentClass: string       // clase Tailwind para el acento lateral
  iconBg: string
  iconColor: string
}

interface ProgressBar {
  label: string
  pct: number
  color: string
}

interface PatientRow {
  initials: string
  name: string
  age: number
  progress: number
  status: "track" | "attention" | "excellent"
  avatarBg: string
  avatarText: string
}

// ── Datos estáticos de referencia ──────────────────────────────────────────────

const PROGRESS_BARS: ProgressBar[] = [
  { label: "Comunicación",          pct: 78, color: "#0B3D91" },
  { label: "Habilidades sociales",  pct: 65, color: "#1D9E75" },
  { label: "Procesam. sensorial",   pct: 52, color: "#BA7517" },
  { label: "Autonomía",             pct: 71, color: "#D85A30" },
]

const PATIENTS: PatientRow[] = [
  { initials: "JP", name: "Juan Pérez",       age: 7, progress: 78, status: "track",     avatarBg: "#EBF3FD", avatarText: "#0C447C" },
  { initials: "MR", name: "Miguel Rodríguez", age: 8, progress: 65, status: "attention", avatarBg: "#FEF3E2", avatarText: "#633806" },
  { initials: "AT", name: "Ana Torres",       age: 6, progress: 85, status: "excellent", avatarBg: "#E3F5EE", avatarText: "#085041" },
]

const STATUS_MAP = {
  track:     { label: "En seguimiento", bg: "bg-blue-50",   text: "text-blue-800",  border: "border-blue-200"  },
  attention: { label: "Requiere atención", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  excellent: { label: "Excelente",       bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
}

// ── Componente ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { activities } = useSelector((state: RootState) => state.activities)
  const { models }     = useSelector((state: RootState) => state.aiSystem)
  const { messages }   = useSelector((state: RootState) => state.communication)

  const [stats, setStats] = useState({
    totalPatients:       25,
    activeActivities:    0,
    completedActivities: 0,
    aiAccuracy:          0,
    unreadMessages:      0,
  })

  useEffect(() => {
    const activeActivities    = activities.filter((a) => a.isActive).length
    const completedActivities = activities.filter((a) => a.progress?.completed).length
    const avgAccuracy         = models.length > 0
      ? models.reduce((acc, m) => acc + m.accuracy, 0) / models.length
      : 0
    const unreadMessages = messages.filter((m: { read: unknown }) => !m.read).length

    setStats({
      totalPatients: 25,
      activeActivities,
      completedActivities,
      aiAccuracy: avgAccuracy,
      unreadMessages,
    })
  }, [activities, models, messages])

  // Tarjetas de estadísticas
  const STAT_CARDS: StatCard[] = [
    {
      label:       "Pacientes activos",
      value:       stats.totalPatients,
      trend:       "+3 este mes",
      trendUp:     true,
      icon:        <Users size={18} />,
      accentClass: "before:bg-[#0B3D91]",
      iconBg:      "bg-blue-50",
      iconColor:   "text-[#0B3D91]",
    },
    {
      label:       "Actividades completadas",
      value:       stats.completedActivities,
      trend:       "+18 esta semana",
      trendUp:     true,
      icon:        <CheckCircle2 size={18} />,
      accentClass: "before:bg-[#1D9E75]",
      iconBg:      "bg-green-50",
      iconColor:   "text-[#1D9E75]",
    },
    {
      label:       "Precisión IA",
      value:       `${stats.aiAccuracy.toFixed(1)}%`,
      trend:       "Sin cambios",
      trendUp:     null,
      icon:        <Cpu size={18} />,
      accentClass: "before:bg-[#BA7517]",
      iconBg:      "bg-amber-50",
      iconColor:   "text-[#BA7517]",
    },
    {
      label:       "Mensajes sin leer",
      value:       stats.unreadMessages,
      trend:       "Pendientes",
      trendUp:     null,
      icon:        <Mail size={18} />,
      accentClass: "before:bg-[#D85A30]",
      iconBg:      "bg-red-50",
      iconColor:   "text-[#D85A30]",
    },
  ]

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Sistema TEA — Mente Activa</p>
            <p className="text-white/50 text-xs mt-0.5">Panel de administración · La Paz, Bolivia</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-white/60 bg-white/10 border border-white/10 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            En línea
          </span>
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white text-xs font-medium">
            AD
          </div>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-6">

        {/* Etiqueta sección */}
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">resumen general</p>

        {/* ── Tarjetas de estadísticas ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((card) => (
            <div
              key={card.label}
              className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden
                before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl
                ${card.accentClass}`}
            >
              <div className={`w-9 h-9 rounded-lg ${card.iconBg} ${card.iconColor} flex items-center justify-center mb-3`}>
                {card.icon}
              </div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{card.value}</p>
              <p className="text-xs text-gray-500 mt-1">{card.label}</p>
              <div className="flex items-center gap-1 mt-2">
                {card.trendUp === true  && <TrendingUp size={11} className="text-green-500" />}
                {card.trendUp === null  && <Minus      size={11} className="text-gray-400" />}
                <span className={`text-[11px] ${card.trendUp === true ? "text-green-600" : "text-gray-400"}`}>
                  {card.trend}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Fila central: progreso + pacientes ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Progreso semanal */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Progreso semanal</h3>
            </div>
            <div className="space-y-4">
              {PROGRESS_BARS.map((bar) => (
                <div key={bar.label} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-36 flex-shrink-0">{bar.label}</span>
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-600 w-8 text-right">{bar.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pacientes recientes */}
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <Users size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Pacientes recientes</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-50">
              {PATIENTS.map((p) => {
                const s = STATUS_MAP[p.status]
                return (
                  <div key={p.initials} className="flex items-center gap-3 py-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
                      style={{ backgroundColor: p.avatarBg, color: p.avatarText }}
                    >
                      {p.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.age} años · prog. {p.progress}%</p>
                    </div>
                    <span className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${s.bg} ${s.text} ${s.border}`}>
                      {s.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Actividades recientes (desde Redux) ── */}
        {activities.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <Activity size={15} className="text-gray-400" />
              <h3 className="text-sm font-medium text-gray-800">Actividades recientes</h3>
            </div>
            <div className="space-y-2">
              {activities.slice(0, 4).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">{activity.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{activity.category}</p>
                  </div>
                  {activity.progress?.completed ? (
                    <span className="text-[11px] px-2.5 py-1 rounded-full border bg-green-50 text-green-800 border-green-200 font-medium">
                      Completada
                    </span>
                  ) : (
                    <span className="text-[11px] px-2.5 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200 font-medium">
                      En progreso
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Alertas del sistema ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <Bell size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Alertas del sistema</h3>
          </div>
          <div className="space-y-3">

            <div className="flex gap-3 p-3.5 bg-blue-50 border border-blue-100 rounded-lg">
              <Sparkles size={15} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">Nuevo modelo de IA disponible</p>
                <p className="text-xs text-blue-600 mt-0.5">
                  El modelo de recomendación de actividades fue actualizado con mayor precisión.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-3.5 bg-amber-50 border border-amber-100 rounded-lg">
              <CalendarClock size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">Reevaluaciones pendientes esta semana</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  3 pacientes tienen reevaluaciones programadas. Revisar agenda de doctores.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}
