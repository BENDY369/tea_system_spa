"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../../store/store"
import { setPersonalizedTreatments, type PersonalizedTreatment } from "../../../store/slices/personalizedTreatmentSlice"
import { CreatePersonalizedTreatmentView } from "./CreatePersonalizedTreatmentView"
import { EditPersonalizedTreatmentView } from "./EditPersonalizedTreatmentView"
import { DeletePersonalizedTreatmentView } from "./DeletePersonalizedTreatmentView"
import {
  Stethoscope, Plus, Search, Pencil, Trash2, User, CalendarRange,
  ClipboardList, Ear, Sparkles,
} from "lucide-react"
import { fmtDate } from "../../../utils/dates"


const STATUS_MAP: Record<PersonalizedTreatment["status"], { label: string; bg: string; text: string; border: string; dot: string }> = {
  active:    { label: "Activo",     bg: "bg-green-50", text: "text-green-800", border: "border-green-200", dot: "bg-green-500" },
  paused:    { label: "Pausado",    bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", dot: "bg-amber-400" },
  completed: { label: "Completado", bg: "bg-blue-50",  text: "text-blue-800",  border: "border-blue-200",  dot: "bg-blue-500"  },
}

const StatusBadge = ({ status }: { status: PersonalizedTreatment["status"] }) => {
  const s = STATUS_MAP[status]
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border font-medium ${s.bg} ${s.text} ${s.border}`}>
      <span className={`w-1 h-1 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

export const PersonalizedTreatmentView = () => {
  const dispatch = useDispatch()
  const { treatments } = useSelector((state: RootState) => state.personalizedTreatments)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal,   setShowEditModal]   = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selected,         setSelected]        = useState<PersonalizedTreatment | null>(null)
  const [searchTerm,       setSearchTerm]      = useState("")
  const [statusFilter,     setStatusFilter]    = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("personalizedTreatments")
    if (saved) {
      dispatch(setPersonalizedTreatments(JSON.parse(saved)))
    }
  }, [dispatch])

  const filtered = treatments.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = statusFilter === "" || t.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleEdit   = (t: PersonalizedTreatment) => { setSelected(t); setShowEditModal(true) }
  const handleDelete = (t: PersonalizedTreatment) => { setSelected(t); setShowDeleteModal(true) }

  const total     = treatments.length
  const active    = treatments.filter((t) => t.status === "active").length
  const completed = treatments.filter((t) => t.status === "completed").length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Stethoscope size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Tratamiento personalizado</p>
            <p className="text-white/50 text-xs mt-0.5">Diagnóstico TEA y plan individual por paciente</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors"
        >
          <Plus size={15} /> Crear tratamiento personalizado
        </button>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Total",       value: total,     accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]" },
            { label: "Activos",     value: active,    accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]" },
            { label: "Completados", value: completed, accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]" },
          ].map((c) => (
            <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>
                <ClipboardList size={18} />
              </div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filtros ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por título o paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 bg-white"
            >
              <option value="">Todos los estados</option>
              <option value="active">Activo</option>
              <option value="paused">Pausado</option>
              <option value="completed">Completado</option>
            </select>
          </div>
        </div>

        {/* ── Grid de tratamientos ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((t) => (
              <div key={t.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors flex flex-col">

                {/* Cabecera */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 flex-1">{t.title}</h3>
                  <StatusBadge status={t.status} />
                </div>

                {/* Paciente */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <User size={11} className="text-gray-400 flex-shrink-0" />
                  {t.patientName} ({t.patientAge} años)
                </div>

                {/* Diagnóstico */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full font-medium">
                    <Sparkles size={10} /> Comunicación: Nivel {t.diagnosis.socialCommunicationLevel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-1 bg-orange-50 text-orange-700 border border-orange-100 rounded-full font-medium">
                    <Ear size={10} /> Conductas: Nivel {t.diagnosis.restrictedBehaviorsLevel}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
                    <CalendarRange size={11} className="text-gray-400 flex-shrink-0" />
                    Inicio: {fmtDate(t.startDate)} · {t.sessionFrequency}
                  </div>

                  {t.schedule?.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <ClipboardList size={11} className="text-gray-400 flex-shrink-0" />
                      {t.schedule.length} actividad{t.schedule.length === 1 ? "" : "es"} programada{t.schedule.length === 1 ? "" : "s"} · {t.durationWeeks} semanas
                    </div>
                  )}
                </div>

                {t.description && (
                  <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed flex-1">{t.description}</p>
                )}

                {/* Acciones */}
                <div className="flex items-center justify-end gap-1 pt-3 border-t border-gray-50 mt-auto">
                  <button
                    onClick={() => handleEdit(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Pencil size={12} /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={12} /> Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center">
            <Stethoscope size={36} className="text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">Sin tratamientos personalizados</p>
            <p className="text-xs text-gray-400 mt-1">
              {searchTerm || statusFilter
                ? "No hay tratamientos que coincidan con los filtros."
                : "Crea el primer tratamiento personalizado para un paciente."}
            </p>
          </div>
        )}
      </div>

      {/* Modales */}
      {showCreateModal && <CreatePersonalizedTreatmentView onClose={() => setShowCreateModal(false)} />}
      {showEditModal   && selected && <EditPersonalizedTreatmentView treatment={selected} onClose={() => { setShowEditModal(false); setSelected(null) }} />}
      {showDeleteModal && selected && <DeletePersonalizedTreatmentView treatment={selected} onClose={() => { setShowDeleteModal(false); setSelected(null) }} />}
    </div>
  )
}

export default PersonalizedTreatmentView
