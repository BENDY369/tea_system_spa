"use client"

import { useState } from "react"
import { Star, Flame, Target, Calendar, Clock, Trophy, CheckCircle2, Sparkles } from "lucide-react"

// ── Tipos ──────────────────────────────────────────────────────────────────────

interface TodayActivity {
  id: string
  title: string
  time: string
  status: "pending" | "done"
  points: number
}

interface Achievement {
  id: string
  title: string
  emoji: string
  date: string
}

interface WeekDay {
  day: string
  completed: boolean
}

// ── Componente ─────────────────────────────────────────────────────────────────

export default function PatientDashboard() {
  const patientInfo = {
    name:   "Juan Pérez",
    age:    7,
    avatar: "/whimsical-child.png",
  }

  const [stats] = useState({
    activitiesCompleted: 24,
    currentStreak:       5,
    totalPoints:         1250,
    nextSession:         "18/12/2024",
  })

  const [todayActivities] = useState<TodayActivity[]>([
    { id: "1", title: "Reconocimiento de emociones", time: "10:00 AM", status: "pending", points: 50 },
    { id: "2", title: "Juego de turnos",             time: "2:00 PM",  status: "pending", points: 60 },
  ])

  const [recentAchievements] = useState<Achievement[]>([
    { id: "1", title: "¡5 días seguidos!",          emoji: "🏆", date: "Hoy"    },
    { id: "2", title: "10 actividades completadas",  emoji: "⭐", date: "Ayer"   },
    { id: "3", title: "Experto en emociones",        emoji: "😊", date: "15 Dic" },
  ])

  const [weekProgress] = useState<WeekDay[]>([
    { day: "L", completed: true  },
    { day: "M", completed: true  },
    { day: "M", completed: true  },
    { day: "J", completed: true  },
    { day: "V", completed: true  },
    { day: "S", completed: false },
    { day: "D", completed: false },
  ])

  const completedToday = weekProgress.filter((d) => d.completed).length
  const firstName = patientInfo.name.split(" ")[0]

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F0F4FF]">

      {/* Header personalizado para el niño */}
      <div className="bg-[#0B3D91] px-8 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border-2 border-white/20 overflow-hidden flex items-center justify-center text-2xl">
              {patientInfo.avatar ? (
                <img
                  src={patientInfo.avatar}
                  alt={patientInfo.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none" }}
                />
              ) : "👦"}
            </div>
            <div>
              <p className="text-white/60 text-sm">¡Bienvenido/a de vuelta!</p>
              <h1 className="text-white text-2xl font-semibold">¡Hola, {firstName}! 👋</h1>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-4 py-2">
            <Flame size={16} className="text-orange-300" />
            <span className="text-white text-sm font-medium">{stats.currentStreak} días seguidos</span>
          </div>
        </div>
      </div>

      <div className="px-8 py-6 max-w-4xl mx-auto space-y-5">

        {/* ── Tarjetas de estadísticas ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

          <div className="bg-white border border-blue-100 rounded-2xl p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-2">
              <Target size={20} className="text-[#0B3D91]" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.activitiesCompleted}</p>
            <p className="text-xs text-gray-500 mt-0.5">Actividades</p>
          </div>

          <div className="bg-white border border-orange-100 rounded-2xl p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-2">
              <Flame size={20} className="text-orange-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.currentStreak}</p>
            <p className="text-xs text-gray-500 mt-0.5">Días racha</p>
          </div>

          <div className="bg-white border border-purple-100 rounded-2xl p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mx-auto mb-2">
              <Star size={20} className="text-purple-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.totalPoints.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-0.5">Puntos</p>
          </div>

          <div className="bg-white border border-green-100 rounded-2xl p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center mx-auto mb-2">
              <Calendar size={20} className="text-[#1D9E75]" />
            </div>
            <p className="text-sm font-bold text-gray-800 leading-tight">{stats.nextSession}</p>
            <p className="text-xs text-gray-500 mt-0.5">Próx. sesión</p>
          </div>

        </div>

        {/* ── Fila central: actividades + logros ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Actividades de hoy */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-800">Mis actividades de hoy</h3>
              <span className="text-[11px] px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-medium">
                {todayActivities.length} pendientes
              </span>
            </div>

            {todayActivities.length > 0 ? (
              <div className="space-y-3">
                {todayActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-4 p-4 bg-[#F0F4FF] border border-blue-100 rounded-xl hover:border-blue-300 transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-blue-100 flex items-center justify-center flex-shrink-0">
                      <Sparkles size={18} className="text-[#0B3D91]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">{activity.title}</p>
                      <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-400">
                        <Clock size={11} />
                        {activity.time}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[11px] px-2 py-0.5 bg-amber-100 text-amber-700 border border-amber-200 rounded-full font-semibold">
                        +{activity.points} pts
                      </span>
                      <button className="px-3 py-1.5 bg-[#0B3D91] text-white text-xs font-medium rounded-lg hover:bg-[#0a3480] transition-colors">
                        ¡Empezar!
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <div className="text-5xl mb-3">🎉</div>
                <p className="text-base font-semibold text-gray-700">¡Excelente trabajo!</p>
                <p className="text-sm text-gray-400 mt-1">Completaste todas tus actividades de hoy.</p>
              </div>
            )}
          </div>

          {/* Logros recientes */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy size={15} className="text-amber-500" />
              <h3 className="text-base font-semibold text-gray-800">Mis logros</h3>
            </div>
            <div className="space-y-2">
              {recentAchievements.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl"
                >
                  <span className="text-2xl flex-shrink-0">{a.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{a.title}</p>
                    <p className="text-xs text-gray-400">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ── Progreso semanal ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-800">Mi semana</h3>
            <span className="text-xs text-gray-400">{completedToday} de 7 días completados</span>
          </div>
          <div className="flex justify-between gap-2">
            {weekProgress.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <div
                  className={`w-full aspect-square rounded-xl flex items-center justify-center text-sm font-bold transition-all
                    ${day.completed
                      ? "bg-[#1D9E75] text-white"
                      : "bg-gray-100 text-gray-400"
                    }`}
                >
                  {day.completed
                    ? <CheckCircle2 size={18} className="text-white" />
                    : day.day
                  }
                </div>
                <p className="text-[11px] font-medium text-gray-500">{day.day}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Mensaje motivacional ── */}
        <div className="bg-[#0B3D91] rounded-2xl p-6 text-center">
          <div className="text-4xl mb-2">🌟</div>
          <h3 className="text-lg font-semibold text-white mb-1">¡Sigue así, {firstName}!</h3>
          <p className="text-sm text-white/70">Estás haciendo un trabajo increíble. ¡Cada día mejoras más!</p>
        </div>

      </div>
    </div>
  )
}
