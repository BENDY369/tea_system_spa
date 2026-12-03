"use client"

import { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store"
import { initialActivitiesData } from "../../utils/data/other"
import { setActivities, updateActivityProgress } from "../../store/slices/activitiessSlice"
import { BookOpen, Search, Clock, User, CheckCircle2, Play, ChevronRight, X } from "lucide-react"

// ── Helpers ────────────────────────────────────────────────────────────────────

const CATEGORY_MAP: Record<string, { bg: string; text: string; border: string }> = {
  comunicacion: { bg: "bg-blue-50",   text: "text-blue-800",  border: "border-blue-200"  },
  sensorial:    { bg: "bg-green-50",  text: "text-green-800", border: "border-green-200" },
  social:       { bg: "bg-purple-50", text: "text-purple-800",border: "border-purple-200"},
  cognitiva:    { bg: "bg-amber-50",  text: "text-amber-800", border: "border-amber-200" },
  motora:       { bg: "bg-red-50",    text: "text-red-800",   border: "border-red-200"   },
}

const DIFFICULTY_MAP: Record<string, { bg: string; text: string; border: string }> = {
  basico:      { bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  intermedio:  { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  avanzado:    { bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200"   },
}

const Badge = ({ val, map }: { val: string; map: Record<string, { bg: string; text: string; border: string }> }) => {
  const s = map[val] ?? { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200" }
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium capitalize ${s.bg} ${s.text} ${s.border}`}>
      {val}
    </span>
  )
}

// ── Componente ─────────────────────────────────────────────────────────────────

export default function ActivitiesLibrary() {
  const dispatch = useDispatch()
  // Las actividades se guardan en el slice "activitiess" (mismo slice que usa setActivities)
  const { activities } = useSelector((state: RootState) => state.activitiess)

  const [selectedCategory,   setSelectedCategory]   = useState("all")
  const [selectedDifficulty, setSelectedDifficulty] = useState("all")
  const [searchTerm,         setSearchTerm]         = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("activities")
    if (saved) {
      dispatch(setActivities(JSON.parse(saved)))
    } else {
      dispatch(setActivities(initialActivitiesData))
      localStorage.setItem("activities", JSON.stringify(initialActivitiesData))
    }
  }, [dispatch])

  // Guardar cambios solo cuando ya hay actividades cargadas,
  // para no sobrescribir lo guardado con una lista vacía al abrir la pantalla.
  useEffect(() => {
    if (activities.length > 0) {
      localStorage.setItem("activities", JSON.stringify(activities))
    }
  }, [activities])

  const filtered = activities.filter((a) => {
    const matchCat   = selectedCategory   === "all" || a.category   === selectedCategory
    const matchDiff  = selectedDifficulty === "all" || a.difficulty === selectedDifficulty
    const matchSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchCat && matchDiff && matchSearch
  })

  const handleStart = (id: string) =>
    dispatch(updateActivityProgress({ id, progress: { completed: false, score: 0, notes: "Actividad iniciada", completedAt: undefined } }))

  const handleComplete = (id: string) =>
    dispatch(updateActivityProgress({ id, progress: {
      completed:   true,
      score:       Math.floor(Math.random() * 40) + 60,
      notes:       "Actividad completada",
      completedAt: new Date().toISOString(),
    }}))

  const clearFilters = () => { setSelectedCategory("all"); setSelectedDifficulty("all"); setSearchTerm("") }
  const hasFilters   = searchTerm || selectedCategory !== "all" || selectedDifficulty !== "all"

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Biblioteca de actividades</p>
          <p className="text-white/50 text-xs mt-0.5">Explora y gestiona las actividades terapéuticas</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Búsqueda */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar actividades..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>

            {/* Categoría */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="all">Todas las categorías</option>
              <option value="comunicacion">Comunicación</option>
              <option value="sensorial">Sensorial</option>
              <option value="social">Social</option>
              <option value="cognitiva">Cognitiva</option>
              <option value="motora">Motora</option>
            </select>

            {/* Dificultad */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="all">Todas las dificultades</option>
              <option value="basico">Básico</option>
              <option value="intermedio">Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>

            {/* Limpiar */}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <X size={13} /> Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Contador */}
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            {filtered.length} actividades encontradas
          </p>
        </div>

        {/* ── Grid ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((activity) => (
              <div key={activity.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors flex flex-col">

                {/* Cabecera */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-gray-800 leading-snug">{activity.title}</h3>
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    <Badge val={activity.category}   map={CATEGORY_MAP}   />
                    <Badge val={activity.difficulty} map={DIFFICULTY_MAP} />
                  </div>
                </div>

                {/* Descripción */}
                <p className="text-xs text-gray-500 leading-relaxed mb-3 flex-1">{activity.description}</p>

                {/* Metadatos */}
                <div className="flex gap-4 mb-3">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={11} /> {activity.duration} min
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <User size={11} /> {activity.ageRange.min}–{activity.ageRange.max} años
                  </div>
                </div>

                {/* Progreso */}
                {activity.progress && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-gray-600">Progreso</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${
                        activity.progress.completed
                          ? "bg-green-50 text-green-800 border-green-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}>
                        {activity.progress.completed ? "Completada" : "En progreso"}
                      </span>
                    </div>
                    {(activity.progress.score ?? 0) > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#0B3D91] rounded-full" style={{ width: `${activity.progress.score}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">{activity.progress.score}%</span>
                      </div>
                    )}
                    {activity.progress.notes && (
                      <p className="text-[11px] text-gray-400 mt-1.5">{activity.progress.notes}</p>
                    )}
                  </div>
                )}

                {/* Acciones */}
                <div className="flex gap-2 mt-auto">
                  {!activity.progress?.completed && (
                    <button
                      onClick={() => handleStart(activity.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-[#0B3D91] hover:bg-[#0a3480] rounded-lg transition-colors"
                    >
                      <Play size={12} />
                      {activity.progress ? "Continuar" : "Iniciar"}
                    </button>
                  )}
                  {activity.progress && !activity.progress.completed && (
                    <button
                      onClick={() => handleComplete(activity.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-[#1D9E75] hover:bg-[#187d5e] rounded-lg transition-colors"
                    >
                      <CheckCircle2 size={12} /> Completar
                    </button>
                  )}
                  <button className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center">
            <BookOpen size={36} className="text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">No se encontraron actividades</p>
            <p className="text-xs text-gray-400 mt-1">Intenta ajustar los filtros de búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  )
}
