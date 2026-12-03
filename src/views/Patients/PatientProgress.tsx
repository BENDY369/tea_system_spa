"use client"

import { useState } from "react"
import { TrendingUp, CheckCircle2, Trophy, FileDown } from "lucide-react"
import { getCurrentPatient } from "./activityReports"
import { buildProgressReportInput, downloadDetailedProgressReport } from "../../utils/progressReport"

const AREA_COLORS = ["#0B3D91", "#1D9E75", "#534AB7", "#BA7517"]

export default function PatientProgress() {
  const [progressData] = useState({
    overallProgress: 78,
    areas: [
      { name: "Comunicación",          progress: 82, goal: 90, emoji: "💬", achievements: ["Primera palabra clara", "10 conversaciones exitosas"] },
      { name: "Habilidades Sociales",  progress: 75, goal: 85, emoji: "👥", achievements: ["Primer amigo", "Jugar en grupo"] },
      { name: "Proc. Sensorial",       progress: 68, goal: 80, emoji: "🎨", achievements: ["Tolerar nuevas texturas"] },
      { name: "Autonomía Personal",    progress: 85, goal: 90, emoji: "🎯", achievements: ["Vestirse solo", "Cepillarse los dientes"] },
    ],
    weeklyScores: [
      { week: "Sem 1", score: 65 },
      { week: "Sem 2", score: 68 },
      { week: "Sem 3", score: 72 },
      { week: "Sem 4", score: 78 },
    ],
    recentMilestones: [
      { id: "1", title: "Primera semana completa",        date: "10/12/2024", emoji: "🏆" },
      { id: "2", title: "20 actividades completadas",     date: "12/12/2024", emoji: "⭐" },
      { id: "3", title: "Nivel de comunicación avanzado", date: "14/12/2024", emoji: "💎" },
    ],
  })

  const maxBar = Math.max(...progressData.weeklyScores.map((w) => w.score))

  return (
    <div className="min-h-screen bg-[#F0F4FF]">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <TrendingUp size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Mi progreso</p>
          <p className="text-white/50 text-xs mt-0.5">Mira todo lo que has logrado</p>
        </div>
        <button
          onClick={() => {
            const pt = getCurrentPatient()
            downloadDetailedProgressReport(buildProgressReportInput(pt.id, pt.name, "familia"))
          }}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg transition-colors"
        >
          <FileDown size={15} /> Descargar reporte detallado
        </button>
      </div>

      <div className="px-8 py-7 max-w-5xl mx-auto space-y-5">

        {/* ── Progreso general ── */}
        <div className="bg-[#0B3D91] rounded-2xl p-6 flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm mb-1">Progreso general</p>
            <p className="text-4xl font-bold text-white">{progressData.overallProgress}%</p>
            <p className="text-white/60 text-xs mt-1">¡Vas muy bien! 🌟</p>
          </div>
          <div className="w-24 h-24 relative flex-shrink-0">
            <svg viewBox="0 0 36 36" className="rotate-[-90deg]">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="white" strokeWidth="3"
                strokeDasharray={`${progressData.overallProgress} ${100 - progressData.overallProgress}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-lg font-bold">{progressData.overallProgress}%</span>
            </div>
          </div>
        </div>

        {/* ── Áreas ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {progressData.areas.map((area, i) => (
            <div key={area.name} className="bg-white border border-gray-100 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{area.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{area.name}</p>
                  <p className="text-xs text-gray-400">Meta: {area.goal}%</p>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-gray-400">Progreso actual</span>
                  <span className="font-semibold text-gray-700">{area.progress}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${area.progress}%`, backgroundColor: AREA_COLORS[i] }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-50">
                <p className="text-[10px] font-medium text-gray-400 mb-1.5">Logros obtenidos:</p>
                <div className="space-y-1">
                  {area.achievements.map((a, j) => (
                    <div key={j} className="flex items-center gap-1.5 text-xs text-gray-600">
                      <CheckCircle2 size={11} className="text-green-500 flex-shrink-0" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Gráfico semanal ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-5">Mi evolución semanal</h3>
          <div className="flex items-end justify-between gap-4 h-40">
            {progressData.weeklyScores.map((week, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-medium text-gray-600">{week.score}%</span>
                <div className="w-full bg-gray-100 rounded-xl relative flex-1">
                  <div
                    className="absolute bottom-0 w-full rounded-xl transition-all duration-500"
                    style={{
                      height: `${(week.score / 100) * 100}%`,
                      backgroundColor: week.score === maxBar ? "#0B3D91" : "#B5D4F4",
                    }}
                  />
                </div>
                <span className="text-[11px] text-gray-400">{week.week}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Hitos recientes ── */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={15} className="text-amber-500" />
            <h3 className="text-sm font-semibold text-gray-800">Mis hitos recientes</h3>
          </div>
          <div className="space-y-3">
            {progressData.recentMilestones.map((m) => (
              <div key={m.id} className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                <span className="text-3xl flex-shrink-0">{m.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{m.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{m.date}</p>
                </div>
                <button className="text-xs font-medium text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">
                  Ver detalles
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
