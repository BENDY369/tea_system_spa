"use client"

import { useState } from "react"
import { BookOpen, User, Clock, Tag, CheckCircle2, Circle } from "lucide-react"

const DIFFICULTY_MAP: Record<string, { bg: string; text: string; border: string }> = {
  "Fácil":   { bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  "Media":   { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  "Difícil": { bg: "bg-red-50",   text: "text-red-800",   border: "border-red-200"   },
}

const STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string }> = {
  "completed":   { label: "Completada",  bg: "bg-green-50", text: "text-green-800", border: "border-green-200" },
  "in-progress": { label: "En progreso", bg: "bg-blue-50",  text: "text-blue-800",  border: "border-blue-200"  },
  "pending":     { label: "Pendiente",   bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
}

export default function DoctorActivitiesAssign() {
  const [selectedPatient,  setSelectedPatient]  = useState("")
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null)

  const patients = [
    { id: "1", name: "Juan Pérez"       },
    { id: "2", name: "Miguel Rodríguez" },
    { id: "3", name: "Ana Torres"       },
    { id: "4", name: "Laura Fernández"  },
  ]

  const activities = [
    { id: "1", title: "Reconocimiento de Emociones", category: "Habilidades Sociales",  description: "Actividad para identificar y nombrar emociones básicas usando tarjetas visuales", difficulty: "Fácil",   duration: "20-30 min", materials: "Tarjetas con emociones, espejo"          },
    { id: "2", title: "Juego de Turnos",              category: "Comunicación",           description: "Práctica de esperar turnos en juegos grupales simples",                            difficulty: "Media",   duration: "30-40 min", materials: "Juego de mesa, temporizador"             },
    { id: "3", title: "Integración Sensorial",        category: "Proc. Sensorial",        description: "Ejercicios de estimulación sensorial controlada con diferentes texturas",           difficulty: "Media",   duration: "25-35 min", materials: "Objetos con texturas, piscina de pelotas" },
    { id: "4", title: "Comunicación Visual",          category: "Comunicación",           description: "Uso de pictogramas para expresar necesidades y deseos",                            difficulty: "Fácil",   duration: "15-25 min", materials: "Tablero de pictogramas, velcro"          },
    { id: "5", title: "Historias Sociales",           category: "Habilidades Sociales",  description: "Lectura y comprensión de historias sociales sobre situaciones cotidianas",         difficulty: "Media",   duration: "20-30 min", materials: "Libro de historias sociales"             },
    { id: "6", title: "Ejercicios de Atención",       category: "Autonomía Personal",    description: "Actividades para mejorar la concentración y atención sostenida",                  difficulty: "Difícil", duration: "30-40 min", materials: "Puzzles, juegos de atención"             },
  ]

  const assignedActivities = [
    { patientId: "1", activityId: "1", assignedDate: "2024-12-14", status: "completed"   },
    { patientId: "1", activityId: "2", assignedDate: "2024-12-15", status: "in-progress" },
    { patientId: "2", activityId: "3", assignedDate: "2024-12-13", status: "pending"     },
  ]

  const patientAssigned = assignedActivities.filter((a) => a.patientId === selectedPatient)

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Asignar actividades</p>
          <p className="text-white/50 text-xs mt-0.5">Selecciona y asigna actividades terapéuticas a tus pacientes</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Selector de paciente ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <User size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Seleccionar paciente</h3>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPatient(p.id)}
                className={`px-4 py-2 text-sm rounded-lg border transition-colors font-medium ${
                  selectedPatient === p.id
                    ? "bg-[#0B3D91] text-white border-[#0B3D91]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* Actividades ya asignadas */}
          {selectedPatient && patientAssigned.length > 0 && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
              <p className="text-xs font-medium text-blue-800 mb-2">Actividades asignadas:</p>
              <div className="space-y-2">
                {patientAssigned.map((assigned, i) => {
                  const act = activities.find((a) => a.id === assigned.activityId)
                  const st  = STATUS_MAP[assigned.status] ?? STATUS_MAP["pending"]
                  return (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {assigned.status === "completed"
                          ? <CheckCircle2 size={13} className="text-green-500" />
                          : <Circle       size={13} className="text-gray-300"  />
                        }
                        <span className="text-xs text-gray-700">{act?.title}</span>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${st.bg} ${st.text} ${st.border}`}>
                        {st.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {selectedPatient && patientAssigned.length === 0 && (
            <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-4 py-3">
              No hay actividades asignadas aún para este paciente.
            </p>
          )}
        </div>

        {/* ── Biblioteca de actividades ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <BookOpen size={15} className="text-gray-400" />
            <h3 className="text-sm font-medium text-gray-800">Biblioteca de actividades</h3>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activities.map((activity) => {
              const diff = DIFFICULTY_MAP[activity.difficulty] ?? DIFFICULTY_MAP["Media"]
              const sel  = selectedActivity === activity.id
              return (
                <div
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity.id)}
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    sel ? "border-[#0B3D91] bg-blue-50/50" : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  {/* Título y dificultad */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-medium text-gray-800 leading-snug">{activity.title}</p>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${diff.bg} ${diff.text} ${diff.border}`}>
                      {activity.difficulty}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mb-3 leading-relaxed line-clamp-2">{activity.description}</p>

                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <Tag  size={11} /> {activity.category}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <Clock size={11} /> {activity.duration}
                    </div>
                  </div>

                  <button
                    disabled={!selectedPatient}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (selectedPatient) {
                        alert(`Actividad "${activity.title}" asignada a ${patients.find((p) => p.id === selectedPatient)?.name}`)
                      }
                    }}
                    className={`w-full py-2 text-sm font-medium rounded-lg transition-colors ${
                      selectedPatient
                        ? "bg-[#0B3D91] text-white hover:bg-[#0a3480]"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {selectedPatient ? "Asignar actividad" : "Selecciona un paciente"}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
