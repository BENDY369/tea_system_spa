"use client"

import { useEffect, useMemo, useState } from "react"
import { BookOpen, CheckCircle2, Clock, Circle, FileDown } from "lucide-react"
import { ActivityPlayer, type GameKey } from "./Games/ActivityPlayer"
import type { GameResult } from "./Games/gameTypes"
import {
  buildReport,
  downloadActivityReportPdf,
  downloadConsolidatedReportPdf,
  getCurrentPatient,
  loadReports,
  reportBelongsTo,
  saveReport,
  type ActivityReport,
} from "./activityReports"
import { buildProgressReportInput, downloadDetailedProgressReport, ensureDemoHistory } from "../../utils/progressReport"
import { DEFAULT_DOCTOR_PATIENTS } from "../../utils/doctorPatients"

const CATEGORY_COLORS: Record<string, string> = {
  "Habilidades Sociales": "bg-blue-100",
  "Comunicación": "bg-green-100",
  "Procesamiento Sensorial": "bg-purple-100",
  "Autonomía Personal": "bg-amber-100",
  "Área Visual": "bg-rose-100",
  "Área Auditiva": "bg-cyan-100",
  "Visual / Motora": "bg-indigo-100",
  "Visual / Cognitiva": "bg-teal-100",
  "Visual / Coordinación": "bg-orange-100",
  "Auditiva / Motora": "bg-fuchsia-100",
  "Visual / Atención": "bg-sky-100",
}

const STATUS_MAP = {
  completed: { label: "Completada", bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  "in-progress": { label: "En progreso", bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200" },
  pending: { label: "Pendiente", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
}

type Status = "pending" | "in-progress" | "completed"
type FilterType = "all" | Status

interface Activity {
  id: string
  title: string
  category: string
  icon: string
  status: Status
  points: number
  /** Si existe, la actividad es jugable dentro de la web */
  game?: GameKey
  completedDate?: string
  score?: number
  progress?: number
}

const INITIAL_ACTIVITIES: Activity[] = [
  // ── Actividades jugables ──
  { id: "g1", title: "Identifica el color", category: "Área Visual", icon: "🎨", status: "pending", points: 40, game: "color" },
  { id: "g2", title: "¿Qué sonido es?", category: "Área Auditiva", icon: "🔊", status: "pending", points: 50, game: "sound" },
  { id: "g3", title: "Une las formas", category: "Visual / Motora", icon: "🧩", status: "pending", points: 60, game: "shape" },
  { id: "g4", title: "Grande o pequeño", category: "Visual / Cognitiva", icon: "📏", status: "pending", points: 45, game: "size" },
  { id: "g5", title: "Sigue el patrón", category: "Visual / Coordinación", icon: "🔴", status: "pending", points: 65, game: "pattern" },
  { id: "g6", title: "Repite el ritmo", category: "Auditiva / Motora", icon: "🥁", status: "pending", points: 70, game: "rhythm" },
  { id: "g7", title: "Busca el objeto", category: "Visual / Atención", icon: "🔍", status: "pending", points: 50, game: "find" },
  { id: "g8", title: "Clasifica objetos", category: "Visual / Motora", icon: "🗂️", status: "pending", points: 60, game: "sort" },
  { id: "g9", title: "Memoria visual", category: "Visual / Atención", icon: "🃏", status: "pending", points: 75, game: "memory" },
  // ── Actividades asignadas por el terapeuta ──
  { id: "1", title: "Reconocimiento de Emociones", category: "Habilidades Sociales", icon: "😊", status: "pending", points: 50, game: "emotions" },
  { id: "2", title: "Juego de Turnos", category: "Comunicación", icon: "🎮", status: "pending", points: 60, game: "turns" },
  { id: "3", title: "Integración Sensorial", category: "Procesamiento Sensorial", icon: "🎯", status: "pending", points: 55, game: "sensory" },
  { id: "4", title: "Comunicación Visual", category: "Comunicación", icon: "📱", status: "pending", points: 45, game: "visualcomm" },
  { id: "5", title: "Historias Sociales", category: "Habilidades Sociales", icon: "📖", status: "pending", points: 50, game: "stories" },
  { id: "6", title: "Ejercicios de Atención", category: "Autonomía Personal", icon: "🎯", status: "pending", points: 70, game: "attention" },
]

const STORAGE_KEY = "patient-activities-progress"

/** Resultados guardados por actividad: { [id]: { score, date } } */
type SavedProgress = Record<string, { score: number; date: string }>

const loadProgress = (): SavedProgress => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedProgress) : {}
  } catch {
    return {}
  }
}

export default function PatientActivities() {
  const [filter, setFilter] = useState<FilterType>("all")
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES)
  const [playing, setPlaying] = useState<Activity | null>(null)
  const [reports, setReports] = useState<ActivityReport[]>([])
  const patient = useMemo(() => getCurrentPatient(), [])

  // Restaura los resultados guardados en sesiones anteriores
  useEffect(() => {
    ensureDemoHistory(DEFAULT_DOCTOR_PATIENTS)
    setReports(loadReports().filter((r) => reportBelongsTo(r, patient)))
    const saved = loadProgress()
    if (Object.keys(saved).length === 0) return
    setActivities((prev) =>
      prev.map((a) =>
        saved[a.id]
          ? { ...a, status: "completed", score: saved[a.id].score, completedDate: saved[a.id].date }
          : a
      )
    )
  }, [patient])

  /** Arma el reporte de una sesión a partir del resultado del juego */
  const makeReport = (activity: Activity, result: GameResult): ActivityReport =>
    buildReport({
      patientId: patient.id,
      patientName: patient.name,
      activityId: activity.id,
      activityTitle: activity.title,
      category: activity.category,
      score: result.score,
      correct: result.correct,
      total: result.total,
      durationSec: result.durationSec,
      pointsEarned: Math.round((activity.points * result.score) / 100),
      pointsMax: activity.points,
    })

  /** Descarga el PDF de una sesión (aún sin guardar) con su historial */
  const downloadFromResult = (activity: Activity, result: GameResult) =>
    downloadActivityReportPdf(
      makeReport(activity, result),
      reports.filter((r) => r.activityId === activity.id)
    )

  /** Descarga el último reporte guardado de una actividad */
  const downloadLatest = (activity: Activity) => {
    const list = reports
      .filter((r) => r.activityId === activity.id)
      .sort((a, b) => a.date.localeCompare(b.date))
    const latest = list[list.length - 1]
    if (latest) downloadActivityReportPdf(latest, list)
  }

  const handleComplete = (activity: Activity, result: GameResult) => {
    const date = new Date().toISOString().slice(0, 10)
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activity.id
          ? { ...a, status: "completed", score: result.score, completedDate: date, progress: undefined }
          : a
      )
    )
    // Guarda el reporte para que también lo vea el doctor en «Seguimiento»
    const report = makeReport(activity, result)
    saveReport(report)
    setReports((prev) => [...prev, report])
    try {
      const saved = loadProgress()
      saved[activity.id] = { score: result.score, date }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      /* almacenamiento no disponible */
    }
    setPlaying(null)
  }

  const filtered = filter === "all" ? activities : activities.filter((a) => a.status === filter)

  const stats = useMemo(
    () => ({
      total: activities.length,
      completed: activities.filter((a) => a.status === "completed").length,
      inProgress: activities.filter((a) => a.status === "in-progress").length,
      pending: activities.filter((a) => a.status === "pending").length,
      points: activities
        .filter((a) => a.status === "completed")
        .reduce((sum, a) => sum + Math.round((a.points * (a.score ?? 100)) / 100), 0),
    }),
    [activities]
  )

  const FILTERS: { key: FilterType; label: string; active: string }[] = [
    { key: "all", label: "Todas", active: "bg-[#0B3D91] text-white" },
    { key: "pending", label: "Pendientes", active: "bg-amber-500 text-white" },
    { key: "in-progress", label: "En progreso", active: "bg-blue-500 text-white" },
    { key: "completed", label: "Completadas", active: "bg-green-500 text-white" },
  ]

  return (
    <div className="min-h-screen bg-[#F0F4FF]">
      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-white font-medium text-sm leading-none">Mis actividades</p>
          <p className="text-white/50 text-xs mt-0.5">Completa tus actividades y gana puntos</p>
        </div>
        <div className="text-right">
          <p className="text-white font-bold text-sm leading-none">⭐ {stats.points}</p>
          <p className="text-white/50 text-xs mt-0.5">puntos</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-6xl mx-auto space-y-5">
        {/* ── Estadísticas ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: stats.total, emoji: "📚", color: "border-gray-200" },
            { label: "Completadas", value: stats.completed, emoji: "✅", color: "border-green-200" },
            { label: "En progreso", value: stats.inProgress, emoji: "⏳", color: "border-blue-200" },
            { label: "Pendientes", value: stats.pending, emoji: "📝", color: "border-amber-200" },
          ].map((c) => (
            <div key={c.label} className={`bg-white border ${c.color} rounded-2xl p-4 text-center`}>
              <div className="text-2xl mb-1">{c.emoji}</div>
              <p className="text-xl font-bold text-gray-800">{c.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f.key ? f.active : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              onClick={() => downloadConsolidatedReportPdf(reports, { patientName: patient.name })}
              disabled={reports.length === 0}
              title={reports.length === 0 ? "Completa una actividad interactiva para generar el reporte" : undefined}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#0B3D91] text-white hover:bg-[#0a3480] transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <FileDown size={15} /> Reporte general PDF
            </button>
            <button
              onClick={() => downloadDetailedProgressReport(buildProgressReportInput(patient.id, patient.name, "familia"))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1D9E75] text-white hover:bg-[#178a65] transition-colors"
            >
              <FileDown size={15} /> Reporte detallado PDF
            </button>
          </div>
        </div>

        {/* ── Grid de actividades ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((activity) => {
              const st = STATUS_MAP[activity.status]
              const cat = CATEGORY_COLORS[activity.category] ?? "bg-gray-100"
              const playable = Boolean(activity.game)

              return (
                <div
                  key={activity.id}
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 transition-colors flex flex-col"
                >
                  {/* Icono */}
                  <div className={`${cat} h-28 flex items-center justify-center text-6xl relative`}>
                    {activity.icon}
                    {playable && (
                      <span className="absolute top-2 right-2 text-[10px] px-2 py-0.5 bg-white/80 text-[#0B3D91] rounded-full font-semibold">
                        Interactiva
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-800 leading-snug">{activity.title}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{activity.category}</p>
                      </div>
                      <span className="text-[11px] px-2 py-0.5 bg-amber-100 text-amber-700 border border-amber-200 rounded-full font-semibold flex-shrink-0">
                        +{activity.points} pts
                      </span>
                    </div>

                    {/* Estado completada */}
                    {activity.status === "completed" && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400">Puntuación</span>
                          <span className="font-semibold text-green-600">{activity.score}%</span>
                        </div>
                        <p className="text-[10px] text-gray-400">Completado el {activity.completedDate}</p>
                      </div>
                    )}

                    {/* Estado en progreso */}
                    {activity.status === "in-progress" && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-400">Progreso</span>
                          <span className="font-semibold text-blue-600">{activity.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#0B3D91] rounded-full" style={{ width: `${activity.progress}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Badge de estado */}
                    <div className="mb-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border font-medium ${st.bg} ${st.text} ${st.border}`}
                      >
                        {activity.status === "completed" && <CheckCircle2 size={10} />}
                        {activity.status === "in-progress" && <Clock size={10} />}
                        {activity.status === "pending" && <Circle size={10} />}
                        {st.label}
                      </span>
                    </div>

                    {/* Descargar reporte */}
                    {activity.status === "completed" && reports.some((r) => r.activityId === activity.id) && (
                      <button
                        onClick={() => downloadLatest(activity)}
                        className="w-full mb-2 py-2 rounded-xl text-xs font-semibold bg-[#F0F4FF] text-[#0B3D91] border border-blue-100 hover:bg-blue-100 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <FileDown size={14} /> Descargar reporte PDF
                      </button>
                    )}

                    {/* Botón */}
                    <button
                      onClick={() => playable && setPlaying(activity)}
                      disabled={!playable && activity.status === "completed"}
                      className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors mt-auto ${
                        playable && activity.status === "completed"
                          ? "bg-white text-[#0B3D91] border-2 border-[#0B3D91] hover:bg-[#F0F4FF]"
                          : activity.status === "completed"
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : activity.status === "in-progress"
                          ? "bg-[#0B3D91] text-white hover:bg-[#0a3480]"
                          : "bg-[#1D9E75] text-white hover:bg-[#187d5e]"
                      }`}
                    >
                      {activity.status === "completed"
                        ? playable
                          ? "Volver a jugar 🔄"
                          : "Completada ✓"
                        : activity.status === "in-progress"
                        ? "Continuar"
                        : "¡Empezar!"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl py-16 flex flex-col items-center text-center">
            <div className="text-5xl mb-3">🎉</div>
            <p className="text-sm font-semibold text-gray-700">¡No hay actividades en esta categoría!</p>
            <p className="text-xs text-gray-400 mt-1">Selecciona otro filtro para ver más actividades.</p>
          </div>
        )}
      </div>

      {/* ── Modal del juego ── */}
      {playing?.game && (
        <ActivityPlayer
          gameKey={playing.game}
          points={playing.points}
          onClose={() => setPlaying(null)}
          onComplete={(result) => handleComplete(playing, result)}
          onDownloadReport={(result) => downloadFromResult(playing, result)}
        />
      )}
    </div>
  )
}
