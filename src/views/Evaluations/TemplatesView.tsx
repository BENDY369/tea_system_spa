"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "../../store/store"
import { setTemplates, deleteTemplate } from "../../store/slices/evaluationSlice"
import { initialTemplatesData } from "../../utils/data/evaluations"
import type { EvaluationTemplate } from "../../store/slices/evaluationSlice"
import { FileText, Search, Plus, Eye, Trash2, X, Clock, HelpCircle, Tag } from "lucide-react"

export const TemplatesView = () => {
  const dispatch      = useDispatch()
  const { templates } = useSelector((state: RootState) => state.evaluations)

  const [searchTerm,       setSearchTerm]       = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState<EvaluationTemplate | null>(null)
  const [showCreateModal,  setShowCreateModal]  = useState(false)
  console.log(showCreateModal)

  useEffect(() => {
    const saved = localStorage.getItem("evaluationTemplates")
    if (saved) {
      dispatch(setTemplates(JSON.parse(saved)))
    } else {
      dispatch(setTemplates(initialTemplatesData))
      localStorage.setItem("evaluationTemplates", JSON.stringify(initialTemplatesData))
    }
  }, [dispatch])

  const filtered = templates.filter((t) =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())        ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de que desea eliminar esta plantilla?")) {
      dispatch(deleteTemplate(id))
    }
  }

  const activeCount = templates.filter((t) => t.isActive).length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-[#0B3D91] px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <FileText size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-medium text-sm leading-none">Plantillas de evaluación</p>
            <p className="text-white/50 text-xs mt-0.5">Gestiona las plantillas disponibles para evaluaciones</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3D91] bg-white hover:bg-blue-50 rounded-lg px-4 py-2 transition-colors"
        >
          <Plus size={15} /> Nueva plantilla
        </button>
      </div>

      <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">

        {/* ── Resumen rápido ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "Total plantillas", value: templates.length, accent: "before:bg-[#0B3D91]", iconBg: "bg-blue-50",  iconCl: "text-[#0B3D91]", icon: <FileText size={18} /> },
            { label: "Activas",          value: activeCount,      accent: "before:bg-[#1D9E75]", iconBg: "bg-green-50", iconCl: "text-[#1D9E75]", icon: <FileText size={18} /> },
            { label: "Inactivas",        value: templates.length - activeCount, accent: "before:bg-[#D85A30]", iconBg: "bg-red-50", iconCl: "text-[#D85A30]", icon: <FileText size={18} /> },
          ].map((c) => (
            <div key={c.label} className={`bg-white border border-gray-100 rounded-xl p-5 relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-xl ${c.accent}`}>
              <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconCl} flex items-center justify-center mb-3`}>{c.icon}</div>
              <p className="text-2xl font-semibold text-gray-900 leading-none">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* ── Búsqueda ── */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar plantillas por nombre, descripción o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0B3D91] focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300"
            />
          </div>
        </div>

        {/* ── Grid de plantillas ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((template) => (
              <div key={template.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:border-gray-200 transition-colors flex flex-col">

                {/* Cabecera */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-800 leading-snug">{template.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{template.description}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => setSelectedTemplate(template)} className="p-1.5 text-gray-400 hover:text-[#0B3D91] hover:bg-blue-50 rounded-lg transition-colors" title="Ver detalles">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => handleDelete(template.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Metadatos */}
                <div className="space-y-2 mb-4 flex-1">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Tag       size={11} className="text-gray-400" /> {template.category}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <HelpCircle size={11} className="text-gray-400" /> {template.questions.length} preguntas
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock    size={11} className="text-gray-400" /> {template.estimatedDuration} min
                  </div>
                </div>

                {/* Estado + botón */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <span className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${
                    template.isActive
                      ? "bg-green-50 text-green-800 border-green-200"
                      : "bg-red-50 text-red-800 border-red-200"
                  }`}>
                    {template.isActive ? "Activa" : "Inactiva"}
                  </span>
                  <button
                    onClick={() => setSelectedTemplate(template)}
                    className="text-xs font-medium text-[#0B3D91] hover:underline"
                  >
                    Ver detalles →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl py-16 flex flex-col items-center text-center">
            <FileText size={36} className="text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">Sin resultados</p>
            <p className="text-xs text-gray-400 mt-1">
              {searchTerm ? "Intenta con otros términos." : "Comienza creando una nueva plantilla."}
            </p>
          </div>
        )}
      </div>

      {/* ── Modal detalle ── */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">

            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FileText size={15} className="text-[#0B3D91]" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">Detalles de la plantilla</h2>
              </div>
              <button onClick={() => setSelectedTemplate(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Info general + criterios */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Información general</p>
                  {[
                    { label: "Nombre",        value: selectedTemplate.name                          },
                    { label: "Categoría",     value: selectedTemplate.category                      },
                    { label: "Duración",      value: `${selectedTemplate.estimatedDuration} minutos`},
                    { label: "N° preguntas",  value: String(selectedTemplate.questions.length)       },
                  ].map((item) => (
                    <p key={item.label} className="text-xs text-gray-500">
                      {item.label}: <span className="font-medium text-gray-700">{item.value}</span>
                    </p>
                  ))}
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Criterios de puntuación</p>
                  <p className="text-xs text-gray-500 mb-2">Puntuación máxima: <span className="font-medium text-gray-700">{selectedTemplate.scoringCriteria.maxScore}</span></p>
                  <div className="space-y-1.5">
                    {selectedTemplate.scoringCriteria.ranges.map((range: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className={`w-2 h-2 rounded-full bg-${range.color}-500 flex-shrink-0`} />
                        {range.min}–{range.max}: {range.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Descripción */}
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">Descripción</p>
                <p className="text-xs text-gray-600 bg-gray-50 rounded-lg px-4 py-3 leading-relaxed">{selectedTemplate.description}</p>
              </div>

              {/* Preguntas */}
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-3">
                  Preguntas ({selectedTemplate.questions.length})
                </p>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selectedTemplate.questions.map((q: any, i: number) => (
                    <div key={q.id} className="border border-gray-100 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-xs font-medium text-gray-800">{i+1}. {q.text}</p>
                        {q.required && <span className="text-[10px] text-red-500 flex-shrink-0">Requerida</span>}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] text-gray-400">
                        <span>Tipo: <span className="font-medium text-gray-600">{q.type}</span></span>
                        <span>Categoría: <span className="font-medium text-gray-600">{q.category}</span></span>
                        {q.options && <span>Opciones: {q.options.join(", ")}</span>}
                        {q.scaleMin != null && <span>Escala: {q.scaleMin}–{q.scaleMax}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button onClick={() => setSelectedTemplate(null)} className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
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
