"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setTreatmentPlans, type TreatmentPlan } from "../../store/slices/treatmentPlanSlice"
import { initialTreatmentPlansData } from "../../utils/data/treatmentPlan"
import { CreateTreatmentPlanView } from "./TreatmentPlan/CreateTreatmentPlanView"
import { DeleteTreatmentPlanView } from "./TreatmentPlan/DeleteTreatmentPlanView"
import { EditTreatmentPlanView }   from "./TreatmentPlan/EditTreatmentPlanView"
import { ClipboardList, Search, Plus, Pencil, Trash2, User, Stethoscope, CalendarRange } from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────


const STATUS_MAP: Record<TreatmentPlan["status"], { label: string; bg: string; text: string; border: string; dot: string }> = {
  draft:     { label: "Borrador",   bg: "bg-gray-100",   text: "text-gray-700",   border: "border-gray-200",   dot: "bg-gray-400"   },
  active:    { label: "Activo",     bg: "bg-green-50",   text: "text-green-800",  border: "border-green-200",  dot: "bg-green-500"  },
  completed: { label: "Completado", bg: "bg-blue-50",    text: "text-blue-800",   border: "border-blue-200",   dot: "bg-blue-500"   },
  paused:    { label: "Pausado",    bg: "bg-amber-50",   text: "text-amber-800",  border: "border-amber-200",  dot: "bg-amber-400"  },
}

const StatusBadge = ({ status }: { status: TreatmentPlan["status"] }) => {
  const s = STATUS_MAP[status]
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border font-medium ${s.bg} ${s.text} ${s.border}`}>
      <span className={`w-1 h-1 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

// ── Componente ─────────────────────────────────────────────────────────────────

export const TreatmentPlansView = () => {
  const dispatch = useDispatch()
  const { plans } = useSelector((state: RootState) => state.treatmentPlans)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal,   setShowEditModal]   = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPlan,    setSelectedPlan]    = useState<TreatmentPlan | null>(null)
  const [searchTerm,      setSearchTerm]      = useState("")
  const [statusFilter,    setStatusFilter]    = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("treatmentPlans")
    if (saved) {
      dispatch(setTreatmentPlans(JSON.parse(saved)))
    } else {
      dispatch(setTreatmentPlans(initialTreatmentPlansData))
      localStorage.setItem("treatmentPlans", JSON.stringify(initialTreatmentPlansData))
    }
  }, [dispatch])

  const filtered = plans.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase())         ||
      p.childName.toLowerCase().includes(searchTerm.toLowerCase())     ||
      p.therapistName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = statusFilter === "" || p.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleEdit   = (plan: TreatmentPlan) => { setSelectedPlan(plan); setShowEditModal(true)   }
  const handleDelete = (plan: TreatmentPlan) => { setSelectedPlan(plan); setShowDeleteModal(true) }

  // Stats
  const total     = plans.length
  const active    = plans.filter((p) => p.status === "active").length
  const completed = plans.filter((p) => p.status === "completed").length
  const draft     = plans.filter((p) => p.status === "draft").length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <ClipboardList size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Planes de tratamiento</p>
            <p className="text-white/50 text-xs mt-0.5">Gestiona los planes personalizados para cada niño</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors"
        >
          <Plus size={15} /> Crear plan
        </button>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total",       value: total,     accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]" },
            { label: "Activos",     value: active,    accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]" },
            { label: "Completados", value: completed, accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]" },
            { label: "Borrador",    value: draft,     accent: "before:bg-[#888780]", iconBg: "bg-gray-100",  iconCl: "text-gray-500"  },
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
                placeholder="Buscar por título, niño o terapeuta..."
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
              <option value="draft">Borrador</option>
              <option value="active">Activo</option>
              <option value="completed">Completado</option>
              <option value="paused">Pausado</option>
            </select>
          </div>
        </div>

        {/* ── Grid de planes ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((plan) => {
              const pct = plan.sessions > 0 ? Math.round((plan.completedSessions / plan.sessions) * 100) : 0
              return (
                <div key={plan.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors flex flex-col">

                  {/* Cabecera */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 flex-1">{plan.title}</h3>
                    <StatusBadge status={plan.status} />
                  </div>

                  {/* Metadatos */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <User         size={11} className="text-gray-400 flex-shrink-0" />
                      {plan.childName} ({plan.childAge} años)
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Stethoscope  size={11} className="text-gray-400 flex-shrink-0" />
                      {plan.therapistName}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarRange size={11} className="text-gray-400 flex-shrink-0" />
                      {fmtDate(plan.startDate)} — {fmtDate(plan.endDate)}
                    </div>
                  </div>

                  {/* Progreso */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-400">Progreso</span>
                      <span className="font-medium text-gray-600">{plan.completedSessions}/{plan.sessions} sesiones</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B3D91] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Descripción */}
                  {plan.description && (
                    <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed flex-1">{plan.description}</p>
                  )}

                  {/* Acciones */}
                  <div className="flex items-center justify-end gap-1 pt-3 border-t border-gray-50 mt-auto">
                    <button
                      onClick={() => handleEdit(plan)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Pencil size={12} /> Editar
                    </button>
                    <button
                      onClick={() => handleDelete(plan)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={12} /> Eliminar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center">
            <ClipboardList size={36} className="text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">Sin resultados</p>
            <p className="text-xs text-gray-400 mt-1">
              {searchTerm || statusFilter
                ? "No hay planes que coincidan con los filtros."
                : "Crea tu primer plan de tratamiento."}
            </p>
          </div>
        )}
      </div>

      {/* Modales */}
      {showCreateModal && <CreateTreatmentPlanView onClose={() => setShowCreateModal(false)} />}
      {showEditModal   && selectedPlan && <EditTreatmentPlanView plan={selectedPlan} onClose={() => { setShowEditModal(false); setSelectedPlan(null) }} />}
      {showDeleteModal && selectedPlan && <DeleteTreatmentPlanView plan={selectedPlan} onClose={() => { setShowDeleteModal(false); setSelectedPlan(null) }} />}
    </div>
  )
}
