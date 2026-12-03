"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setEvaluations, deleteEvaluation } from "../../store/slices/evaluationSlice"
import { initialEvaluationsData } from "../../utils/data/evaluations"
import {
  ClipboardList, Search, Eye, Trash2, CheckCircle2, Clock, Hourglass, X,
  User, FileText, CalendarDays, Star,
} from "lucide-react"
import { fmtDate } from "../../utils/dates"

// ── Helpers ────────────────────────────────────────────────────────────────────


const STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
  pending:     { label: "Pendiente",   bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", dot: "bg-amber-400"  },
  in_progress: { label: "En progreso", bg: "bg-blue-50",  text: "text-blue-800",  border: "border-blue-200",  dot: "bg-blue-500"   },
  completed:   { label: "Completada",  bg: "bg-green-50", text: "text-green-800", border: "border-green-200", dot: "bg-green-500"  },
  reviewed:    { label: "Revisada",    bg: "bg-purple-50",text: "text-purple-800",border: "border-purple-200",dot: "bg-purple-500" },
}

const StatusBadge = ({ status }: { status: string }) => {
  const s = STATUS_MAP[status] ?? STATUS_MAP["pending"]
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border font-medium ${s.bg} ${s.text} ${s.border}`}>
      <span className={`w-1 h-1 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

// ── Componente ─────────────────────────────────────────────────────────────────

export const EvaluationsListView = () => {
  const dispatch = useDispatch()
  const { evaluations } = useSelector((state: RootState) => state.evaluations)
  const [searchTerm,         setSearchTerm]         = useState("")
  const [statusFilter,       setStatusFilter]       = useState("")
  const [selectedEvaluation, setSelectedEvaluation] = useState<any>(null)

  useEffect(() => {
    const saved = localStorage.getItem("evaluations")
    if (saved) {
      dispatch(setEvaluations(JSON.parse(saved)))
    } else {
      dispatch(setEvaluations(initialEvaluationsData))
      localStorage.setItem("evaluations", JSON.stringify(initialEvaluationsData))
    }
  }, [dispatch])

  const filtered = evaluations.filter((e) => {
    const matchSearch =
      e.clientName.toLowerCase().includes(searchTerm.toLowerCase())    ||
      e.templateName.toLowerCase().includes(searchTerm.toLowerCase())  ||
      e.evaluatorName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = statusFilter === "" || e.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de que desea eliminar esta evaluación?")) {
      dispatch(deleteEvaluation(id))
    }
  }

  const total      = evaluations.length
  const completed  = evaluations.filter((e) => e.status === "completed").length
  const inProgress = evaluations.filter((e) => e.status === "in_progress").length
  const pending    = evaluations.filter((e) => e.status === "pending").length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <ClipboardList size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm leading-none">Evaluaciones realizadas</p>
          <p className="text-white/50 text-xs mt-0.5">Historial completo de evaluaciones del sistema</p>
        </div>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Estadísticas ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total",       value: total,      accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",   iconCl: "text-[#0B3D91]",  icon: <ClipboardList size={18} /> },
            { label: "Completadas", value: completed,  accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50",  iconCl: "text-[#1D9E75]",  icon: <CheckCircle2  size={18} /> },
            { label: "En progreso", value: inProgress, accent: "before:bg-[#534AB7]", iconBg: "bg-purple-50", iconCl: "text-[#534AB7]",  icon: <Clock         size={18} /> },
            { label: "Pendientes",  value: pending,    accent: "before:bg-[#BA7517]", iconBg: "bg-amber-50",  iconCl: "text-[#BA7517]",  icon: <Hourglass     size={18} /> },
          ].map((c) => (
            <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>{c.icon}</div>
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
                placeholder="Buscar por cliente, plantilla o evaluador..."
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
              <option value="pending">Pendiente</option>
              <option value="in_progress">En Progreso</option>
              <option value="completed">Completada</option>
              <option value="reviewed">Revisada</option>
            </select>
          </div>
        </div>

        {/* ── Tabla ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-800">Evaluaciones</h2>
            <span className="text-xs text-gray-400">{filtered.length} {filtered.length === 1 ? "resultado" : "resultados"}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Cliente","Plantilla","Evaluador","Fecha","Estado","Puntaje",""].map((h) => (
                    <th key={h} className={`px-5 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider ${h === "" ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{ev.clientName}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{ev.templateName}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{ev.evaluatorName}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">{fmtDate(ev.date)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={ev.status} /></td>
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-700">
                      {ev.status === "completed" || ev.status === "reviewed" ? `${ev.score}/100` : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setSelectedEvaluation(ev)} className="p-1.5 text-gray-400 hover:text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors" title="Ver detalles">
                          <Eye size={14} />
                        </button>
                        <button onClick={() => handleDelete(ev.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <ClipboardList size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-500">Sin resultados</p>
              <p className="text-xs text-gray-400 mt-1">
                {searchTerm || statusFilter ? "Intenta con otros filtros." : "Aún no hay evaluaciones creadas."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal detalle ── */}
      {selectedEvaluation && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <ClipboardList size={15} className="text-[#0B3D91]" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">Detalles de evaluación</h2>
              </div>
              <button onClick={() => setSelectedEvaluation(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Info general */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Información general</p>
                  {[
                    { icon: <User size={12} />,        label: "Cliente",   value: selectedEvaluation.clientName    },
                    { icon: <FileText size={12} />,    label: "Plantilla", value: selectedEvaluation.templateName  },
                    { icon: <User size={12} />,        label: "Evaluador", value: selectedEvaluation.evaluatorName },
                    { icon: <CalendarDays size={12} />,label: "Fecha",     value: fmtDate(selectedEvaluation.date) },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-2">
                      <span className="text-gray-400 mt-0.5">{item.icon}</span>
                      <div>
                        <p className="text-[10px] text-gray-400">{item.label}</p>
                        <p className="text-xs font-medium text-gray-700">{item.value}</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 pt-1">
                    <StatusBadge status={selectedEvaluation.status} />
                  </div>
                </div>

                {/* Resultados */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Resultados</p>
                  <div className="flex items-center gap-2">
                    <Star size={14} className="text-amber-500" />
                    <span className="text-xs text-gray-500">Puntaje:</span>
                    <span className="text-sm font-semibold text-gray-800">
                      {selectedEvaluation.status === "completed" || selectedEvaluation.status === "reviewed"
                        ? `${selectedEvaluation.score}/100`
                        : "Pendiente"}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Recomendaciones: <span className="font-medium text-gray-700">{selectedEvaluation.recommendations.length}</span></p>
                  </div>
                </div>
              </div>

              {selectedEvaluation.notes && (
                <div>
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Notas</p>
                  <p className="text-xs text-gray-600 bg-gray-50 rounded-lg px-4 py-3 leading-relaxed">{selectedEvaluation.notes}</p>
                </div>
              )}

              {selectedEvaluation.recommendations.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Recomendaciones</p>
                  <ul className="space-y-1.5">
                    {selectedEvaluation.recommendations.map((rec: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <span className="w-1 h-1 rounded-full bg-[#0B3D91] mt-1.5 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedEvaluation(null)} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
